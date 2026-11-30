import sys
D={0x01:0,0x1F:1,0x1E:2,0x1D:3,0x1C:4,0x1A:5,0x19:6,0x18:7,0x17:8}
def scrolls(b):
    c=[1]*9;buf=bytearray()
    for x in b:
        if x in D:
            yield tuple(c),bytes(buf);buf=bytearray();i=D[x];c[i]+=1
            for j in range(i+1,9):c[j]=1
        else: buf.append(x)
    yield tuple(c),bytes(buf)
def fmt(c):return "%d.%d.%d/%d.%d.%d/%d.%d.%d"%c
data=open(sys.argv[1],'rb').read()
want=sys.argv[2:]
for c,t in scrolls(data):
    if not want and t.strip(): print(fmt(c), len(t), t.decode('utf8','replace').split('\n')[0][:70])
    if fmt(c) in want: print("=====",fmt(c));print(t.decode('utf8','replace')[:3000])
