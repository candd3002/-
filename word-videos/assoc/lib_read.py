# Arabic (with full diacritics) -> Uyghur-script reading aid, word by word.
import re
FATHA,KASRA,DAMMA,SUKUN,SHADDA='\u064e','\u0650','\u064f','\u0652','\u0651'
TF,TK,TD='\u064b','\u064d','\u064c'
C={'ب':'ب','ت':'ت','ث':'س','ج':'ج','ح':'ھ','خ':'خ','د':'د','ذ':'ز','ر':'ر','ز':'ز','س':'س','ش':'ش','ص':'س','ض':'ز','ط':'ت',
   'ظ':'ز','ع':'ئ','غ':'غ','ف':'ف','ق':'ق','ك':'ك','ل':'ل','م':'م','ن':'ن','ه':'ھ','و':'ۋ','ي':'ي','ء':'ئ','أ':'ئ','إ':'ئ','ؤ':'ئ','ئ':'ئ','ة':'ت'}
FIX={'رَّحْمَن':'رَّحْمَان','رَحْمَن':'رَحْمَان','إِلَه':'إِلَاه','هَذَا':'هَاذَا','ذَلِكَ':'ذَالِكَ','لَكِنْ':'لَاكِنْ','لَكِنَّ':'لَاكِنَّ'}
SUN=set('تثدذرزسشصضطظلن')
V={FATHA:'ە',KASRA:'ى',DAMMA:'ۇ'}
def clean(w):
  w=w.replace('ٱ','ا').replace('\u0670','ا').replace('ـ','').replace('آ','أَا')
  w=re.sub(r'[^\u0621-\u0652 ]','',w)
  return re.sub(r'([\u064b-\u0650])\u0651',lambda m:'\u0651'+m.group(1),w)
def word(w,last=False):
  w=clean(w)
  if not w:return ''
  bare=re.sub(r'[\u064b-\u0652]','',w)
  AL={'الله':'ئاللاھ','لله':'لىللاھ','بالله':'بىللاھ','والله':'ۋەللاھ','تالله':'تاللاھ','فالله':'فەللاھ'}
  if bare in AL:return AL[bare]
  for a,b in FIX.items():
    a,b=clean(a),clean(b)
    if a in w:w=w.replace(a,b)
  pre=''
  m0=re.match(r'^([وفبك])([\u064e\u0650]?)ال',w)
  if m0 and len(bare)>4:
    pre=C[m0.group(1)]+(V.get(m0.group(2),'ە'));w=w[m0.end():]
    w=w.lstrip('\u0652')
    if w and w[0] in SUN:pre=pre;w=w[0]+'\u0651'+w[1:].lstrip('\u0651') if '\u0651' not in w[:3] else w
    else:pre+='ل'
  elif w.startswith('ال') and len(w)>2 and '\u064b'<=w[2]<='\u0651':
    pre='ئە';w='ل'+w[2:]
  elif w.startswith('ال') and len(w)>2:
    w=w[2:].lstrip('\u0652')
    if w[0] in SUN:pre='ئە'
    else:pre='ئەل'
  # segment into (letter, marks)
  seg=[];i=0
  while i<len(w):
    ch=w[i];m='';i+=1
    while i<len(w) and '\u064b'<=w[i]<='\u0652':m+=w[i];i+=1
    seg.append([ch,m])
  out=''
  for k,(ch,m) in enumerate(seg):
    nx=seg[k+1] if k+1<len(seg) else None
    vow=[x for x in m if x in (FATHA,KASRA,DAMMA,TF,TK,TD)]
    v=vow[0] if vow else ''
    if ch=='ى' and m:ch='ي'
    if ch=='ا' or ch=='ى':
      if k==0 and not pre:
        if not v and nx and (SUKUN in nx[1] or SHADDA in nx[1]):out+='ئى';continue
        out+='ئ'+(V.get(v,'ە') if v else 'ا');continue
      if k and TF in seg[k-1][1]:continue
      if SHADDA in m and out and out[-1] not in 'ەىۇا':out+=out[-1]
      if out.endswith('ە'):out=out[:-1]+'ا'
      elif not out:out=('ئا' if not pre else 'ا')
      elif out[-1] not in 'ىۇا':out+='ا'
      continue
    if ch in 'وي' and not v and SHADDA not in m:
      prev=seg[k-1][1] if k else ''
      if DAMMA in prev and ch=='و':continue
      if KASRA in prev and ch=='ي':continue
      if ch=='و' and k==len(seg)-1 and k and seg[k-1][0]=='و':continue
      out+=C[ch];continue
    if ch=='ا' and k==len(seg)-1:continue
    c=C.get(ch,ch)
    if ch=='ة':c='' if last else 'ت'
    if SHADDA in m:
      if pre=='ئە' and k==0:pass
      c=c+c
    if pre and pre[-1]=='ە' and k==0 and ch in SUN:c=c+c if SHADDA not in m else c
    end=k==len(seg)-1
    if v in (TF,TK,TD):
      vv={TF:'ە',TK:'ى',TD:'ۇ'}[v]
      out+=c+(('ا' if v==TF and ch!='ة' else '') if last else vv+'ن');continue
    if v:
      if end and last:out+=c;continue
      vv=V[v]
      if not out and not pre and c=='ئ':out+='ئ'+vv;continue
      out+=c+vv
    else:out+=c
  if last and out.endswith('ائ'):out=out[:-1]
  r=pre+out
  if r and r[0] in 'ەىۇا':r='ئ'+r
  r=r.replace('ئئ','ئ')
  return r
def read(s):
  ws=[w for w in re.split(r'[\s،,.؟?:«»"]+',s) if clean(w)]
  return ' '.join(word(w,i==len(ws)-1) for i,w in enumerate(ws))
if __name__=='__main__':
  for t in['الرَّحْمَنُ','الْمَلِكُ','بِسْمِ اللَّهِ','الْحَمْدُ لِلَّهِ','السَّلَامُ عَلَيْكُمْ','إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ','رَبِّ زِدْنِي عِلْمًا','الطُّهُورُ شَطْرُ الإِيمَانِ','لاَ تَغْضَبْ','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','الْمُؤْمِنُ','الْقُدُّوسُ','ذُو الْجَلاَلِ وَالإِكْرَامِ','الرَّءُوفُ','الْبَارِئُ','الْحَىُّ','تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ']:
    print(t,'→',read(t))
