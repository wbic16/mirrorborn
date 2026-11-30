import sys
# levels: scroll 17, section 18, chapter 19, book 1A, volume 1C, collection 1D, series 1E, shelf 1F, library 01
order=[0x01,0x1F,0x1E,0x1D,0x1C,0x1A,0x19,0x18,0x17]  # library..scroll
data=open(sys.argv[1],'rb').read(); want=sys.argv[2]
c=[1]*9; buf=bytearray()
def coord(c): return f"{c[0]}.{c[1]}.{c[2]}/{c[3]}.{c[4]}.{c[5]}/{c[6]}.{c[7]}.{c[8]}"
out=None
for b in data:
    if b in order:
        if coord(c)==want: out=bytes(buf); break
        i=order.index(b); c[i]+=1
        for j in range(i+1,9): c[j]=1
        buf=bytearray()
    else: buf.append(b)
else:
    if coord(c)==want: out=bytes(buf)
print(out.decode('utf-8','replace')[:3000] if out is not None else "EMPTY")
