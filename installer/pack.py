import os,sys,struct,shutil
root=sys.argv[1]; fs=[]
for d,_,n in os.walk(root):
    for f in n:
        p=os.path.join(d,f); r=os.path.relpath(p,root)
        if r!='uninstall.exe': fs.append((r.replace('/','\\'),p))
fs.sort(key=lambda x:(os.path.splitext(x[0])[1],x[0])); o=sys.stdout.buffer
o.write(struct.pack('<I',len(fs)))
for r,p in fs: b=r.encode(); o.write(struct.pack('<H',len(b))+b+struct.pack('<Q',os.path.getsize(p)))
for r,p in fs: shutil.copyfileobj(open(p,'rb'),o)
