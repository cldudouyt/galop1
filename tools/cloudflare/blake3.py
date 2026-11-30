# Pure-Python BLAKE3 (hash mode, 32-byte output) following the reference implementation.
import struct
IV = [0x6A09E667, 0xBB67AE85, 0x3C6EF372, 0xA54FF53A, 0x510E527F, 0x9B05688C, 0x1F83D9AB, 0x5BE0CD19]
PERM = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8]
CHUNK_START, CHUNK_END, PARENT, ROOT = 1, 2, 4, 8
M32 = 0xFFFFFFFF

def _g(s, a, b, c, d, x, y):
    s[a] = (s[a] + s[b] + x) & M32; v = s[d] ^ s[a]; s[d] = ((v >> 16) | (v << 16)) & M32
    s[c] = (s[c] + s[d]) & M32; v = s[b] ^ s[c]; s[b] = ((v >> 12) | (v << 20)) & M32
    s[a] = (s[a] + s[b] + y) & M32; v = s[d] ^ s[a]; s[d] = ((v >> 8) | (v << 24)) & M32
    s[c] = (s[c] + s[d]) & M32; v = s[b] ^ s[c]; s[b] = ((v >> 7) | (v << 25)) & M32

def compress(cv, block, counter, blen, flags):
    m = list(struct.unpack("<16I", block))
    s = cv[:] + IV[:4] + [counter & M32, (counter >> 32) & M32, blen, flags]
    for r in range(7):
        _g(s, 0, 4, 8, 12, m[0], m[1]); _g(s, 1, 5, 9, 13, m[2], m[3])
        _g(s, 2, 6, 10, 14, m[4], m[5]); _g(s, 3, 7, 11, 15, m[6], m[7])
        _g(s, 0, 5, 10, 15, m[8], m[9]); _g(s, 1, 6, 11, 12, m[10], m[11])
        _g(s, 2, 7, 8, 13, m[12], m[13]); _g(s, 3, 4, 9, 14, m[14], m[15])
        if r < 6: m = [m[i] for i in PERM]
    return [s[i] ^ s[i + 8] for i in range(8)]

def _chunk_output(data, counter):
    cv = IV[:]
    blocks = [data[i:i + 64] for i in range(0, max(len(data), 1), 64)]
    for i, b in enumerate(blocks):
        flags = (CHUNK_START if i == 0 else 0) | (CHUNK_END if i == len(blocks) - 1 else 0)
        if i == len(blocks) - 1:
            return (cv, b.ljust(64, b"\0"), counter, len(b), flags)
        cv = compress(cv, b, counter, 64, flags)

def _cv(out): return compress(out[0], out[1], out[2], out[3], out[4])[:8]

def _parent(l, r): return (IV[:], struct.pack("<8I", *l) + struct.pack("<8I", *r), 0, 64, PARENT)

def blake3(data):
    chunks = [data[i:i + 1024] for i in range(0, max(len(data), 1), 1024)]
    stack = []
    for n, ch in enumerate(chunks):
        out = _chunk_output(ch, n)
        if n == len(chunks) - 1:
            while stack: out = _parent(stack.pop(), _cv(out))
            o = out
            return struct.pack("<8I", *compress(o[0], o[1], o[2], o[3], o[4] | ROOT)).hex()
        cv = _cv(out); total = n + 1
        while total & 1 == 0:
            cv = _cv(_parent(stack.pop(), cv)); total >>= 1
        stack.append(cv)

if __name__ == "__main__":
    # Official test vector: input of length 1 = [0]
    assert blake3(b"") == "af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262", blake3(b"")
    v = bytes(i % 251 for i in range(3073))
    print(blake3(v))
