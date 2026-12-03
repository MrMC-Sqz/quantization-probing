// Native MXFP4 -> 32 bytes of signed HiF4 codes and one scale word per 64 values.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <limits>
#include <mutex>

namespace {
float bf16(float x) {
    uint32_t bits;
    std::memcpy(&bits, &x, sizeof(bits));
    bits = (bits + 0x7fff + ((bits >> 16) & 1)) & 0xffff0000u;
    std::memcpy(&x, &bits, sizeof(x));
    return x;
}
struct Quant {
    uint8_t flag8[8], flag4[2][8], bytes[3][256];
};
static Quant table[255][256];
static uint8_t base_code[255][8], byte_max[256];
static std::once_flag initialized;

void init() {
    const float mx[] = {0, .5f, 1, 1.5f, 2, 3, 4, 6};
    for (int b=0; b<256; ++b) byte_max[b]=std::max(b & 7, (b >> 4) & 7);
    for (int e=0; e<255; ++e) {
        float mag[8];
        for (int m=0; m<8; ++m) {
            mag[m]=bf16(std::ldexp(mx[m], e-127));
            float s=std::clamp(bf16(mag[m]*0.142578125f),std::ldexp(1.f,-48),49152.f);
            uint32_t bits;
            std::memcpy(&bits, &s, 4);
            bits=(bits+0xfffffu+((bits>>21)&1))&0xffe00000u;
            base_code[e][m]=(((bits>>23)-79)<<2)|((bits>>21)&3);
        }
        for (int sc=0; sc<256; ++sc) {
            float inv=bf16(1.f/std::ldexp(1.f+(sc%4)*.25f,sc/4-48));
            Quant& q=table[e][sc];
            for (int m=0; m<8; ++m) {
                float unit=mag[m]*inv;
                q.flag8[m]=(unit>=4);
                for (int f=0; f<2; ++f) q.flag4[f][m]=(unit>=float(2<<f));
            }
            for (int shift=0; shift<=2; ++shift) {
                uint8_t level[8];
                for(int m=0;m<8;++m)
                    level[m]=static_cast<uint8_t>(std::min(7.f,std::floor(std::ldexp(mag[m]*inv,2-shift)+.5f)));
                for(int b=0;b<256;++b)
                    q.bytes[shift][b]=(b&0x88)|level[b&7]|(level[(b>>4)&7]<<4);
            }
        }
    }
}
}

extern "C" int pack_hif4(const uint8_t* raw,const uint8_t* scales,uint8_t* codes,
                         uint32_t* meta, size_t blocks) {
    std::call_once(initialized,init);
    for (size_t b=0;b<blocks;++b,raw+=32,codes+=32,scales+=2) {
        if (scales[0]==255 || scales[1]==255) return 1;
        uint8_t max4[16],max32[2]={};
        for (int j=0;j<16;++j) {
            max4[j]=std::max(byte_max[raw[2*j]],byte_max[raw[2*j+1]]);
            max32[j/8]=std::max(max32[j/8],max4[j]);
        }
        // Reject any non-finite source weight (the serving kernel assumes finite inputs).
        for (int h=0;h<2;++h)
            if ((scales[h]==254 && max32[h]>=4) || (scales[h]==253 && max32[h]>=6)) return 2;
        uint32_t base=std::max(base_code[scales[0]][max32[0]],base_code[scales[1]][max32[1]]);
        uint32_t word=base;
        for (int j=0;j<8;++j) {
            const Quant& q=table[scales[j/4]][base];
            unsigned f8=q.flag8[std::max(max4[2*j],max4[2*j+1])];
            word|=uint32_t(f8)<<(8+j);
            for (int k=2*j;k<=2*j+1;++k) {
                unsigned f4=q.flag4[f8][max4[k]];
                word|=uint32_t(f4)<<(16+k);
                const uint8_t* lut=q.bytes[f8+f4];
                codes[k*2]=lut[raw[k*2]];
                codes[k*2+1]=lut[raw[k*2+1]];
            }
        }
        meta[b]=word;
    }
    return 0;
}
