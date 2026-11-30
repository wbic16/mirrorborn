import sys
order=[0x01,0x1F,0x1E,0x1D,0x1C,0x1A,0x19,0x18,0x17]
def parse(b):
    c=[1]*9; cur=bytearray(); out={}
    for x in b:
        if x in order:
            if cur: out['%d.%d.%d/%d.%d.%d/%d.%d.%d'%tuple(c)]=bytes(cur)
            cur=bytearray(); i=order.index(x); c[i]+=1
            for j in range(i+1,9): c[j]=1
        else: cur.append(x)
    if cur: out['%d.%d.%d/%d.%d.%d/%d.%d.%d'%tuple(c)]=bytes(cur)
    return out
d=parse(open(sys.argv[1],'rb').read())
for k in sys.argv[2:]:
    print('=== '+k); print(d.get(k,b'(empty)').decode('utf-8','replace')[:3500])
