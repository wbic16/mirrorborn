import zlib, struct, sys
def load(fn):
    d = open(fn,'rb').read(); p = 8; idat = b''
    while p < len(d):
        n, t = struct.unpack('>I4s', d[p:p+8]); body = d[p+8:p+8+n]
        if t == b'IHDR': w,h,bd,ct = struct.unpack('>IIBB', body[:10])
        if t == b'IDAT': idat += body
        p += 12 + n
    assert bd == 8 and ct in (2,6), (bd, ct)
    bpp = 3 if ct == 2 else 4; raw = zlib.decompress(idat); stride = w*bpp
    rows = []; prev = bytearray(stride); i = 0
    for y in range(h):
        f = raw[i]; i += 1; cur = bytearray(raw[i:i+stride]); i += stride
        for x in range(stride):
            a = cur[x-bpp] if x >= bpp else 0; b = prev[x]; c = prev[x-bpp] if x >= bpp else 0
            if f == 1: cur[x] = (cur[x] + a) & 255
            elif f == 2: cur[x] = (cur[x] + b) & 255
            elif f == 3: cur[x] = (cur[x] + (a + b)//2) & 255
            elif f == 4:
                pa, pb, pc = abs(b-c), abs(a-c), abs(a+b-2*c); pr = a if pa <= pb and pa <= pc else (b if pb <= pc else c)
                cur[x] = (cur[x] + pr) & 255
        rows.append(cur); prev = cur
    return w, h, bpp, rows
w, h, bpp, rows = load(sys.argv[1])
px = lambda x, y: tuple(rows[y][x*bpp:x*bpp+3])
print("size", w, h)
print("row y=300 x 420..432:", [px(x,300) for x in range(420,432)])
print("row y=300 x 848..860:", [px(x,300) for x in range(848,860)])
print("col x=640 y 122..134:", [px(640,y) for y in range(122,134)])
print("col x=640 y 466..478:", [px(640,y) for y in range(466,478)])
