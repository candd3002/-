import json,re,sys
TASH=re.compile(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]')
def norm(s):
  s=TASH.sub('',s);s=re.sub('[إأآٱ]','ا',s);s=s.replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي')
  s=re.sub(r'[^\u0621-\u064A ]',' ',s);return re.sub(r'\s+',' ',s).strip()
def nmap(s):
  # normalized string + index map to original
  out=[];idx=[];prev_space=True
  for i,ch in enumerate(s):
    if TASH.match(ch): continue
    c=ch
    if c in 'إأآٱ':c='ا'
    c={'ى':'ي','ة':'ه','ؤ':'و','ئ':'ي'}.get(c,c)
    if not re.match(r'[\u0621-\u064A]',c): c=' '
    if c==' ':
      if prev_space: continue
      prev_space=True
    else: prev_space=False
    out.append(c);idx.append(i)
  return ''.join(out),idx
cache={}
def load(c):
  if c not in cache: cache[c]=json.load(open(f'ara-{c}.json'))['hadiths']
  return cache[c]
def find(matn,coll):
  m=norm(matn)
  for h in load(coll):
    t=h['text'];n,idx=nmap(t)
    k=n.find(m)
    if k>=0:
      a=idx[k];b=idx[k+len(m)-1]+1
      while b<len(t) and TASH.match(t[b]): b+=1
      return h['hadithnumber'],t[a:b]
  return None
if __name__=="__main__":
  H=json.load(open(sys.argv[1]))
  for h in H:
    r=find(h['m'],h['c'])
    print(('OK ' if r else 'NO ')+h['c'],r[0] if r else '',(r[1] if r else h['m'])[:90])
    if r: h['n']=r[0];h['ar']=r[1]
  json.dump(H,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
