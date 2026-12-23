#!/bin/bash
# ./vidgroup.sh 6 7 ...  : for each lesson wait until its Uyghur narration exists, then build, render, copy into the app, refresh data.js
cd "$(dirname "$0")"
need(){ rm -f build/_n.txt; UGCOLLECT=build/_n.txt python3 build_ug.py intro $1 >/dev/null; UGCOLLECT=build/_n.txt python3 build_ug.py test $1 >/dev/null
  for i in $(ids $1); do UGCOLLECT=build/_n.txt python3 build_ug.py word $i >/dev/null; done
  python3 -c "
import hashlib,os;t={l.strip() for l in open('build/_n.txt') if l.strip()}
print(sum(not os.path.exists('build/ugc/'+hashlib.md5(x.encode()).hexdigest()+'.wav') for x in t))"; }
ids(){ python3 -c "import json;print(' '.join(w['id'] for w in json.load(open('ug.json')) if w['group']==$1))"; }
for g in "$@"; do
  while [ "$(need $g)" != "0" ]; do sleep 300; done
  while ! python3 -c "import json,sys;d=json.load(open('build/arnew.json'));sys.exit(0 if all(i in d for i in sys.argv[1:]) else 1)" $(ids $g); do sleep 120; done
  python3 build_ug.py intro $g; python3 build_ug.py test $g
  names="ug_intro_$g ug_test_$g"; for i in $(ids $g); do python3 build_ug.py word $i; names="$names ug_w_$i"; done
  printf '%s\n' $names | xargs -P 2 -I{} sh -c 'rm -f out/{}.mp4; ./encode.sh {}'
  cp out/ug_intro_$g.mp4 ../app_ug/videos/intro_$g.mp4; cp out/ug_test_$g.mp4 ../app_ug/videos/test_$g.mp4
  for i in $(ids $g); do cp out/ug_w_$i.mp4 ../app_ug/videos/w_$i.mp4; done
  node thumbs_ug.js $(ids $g); python3 make_data.py
  echo "lesson $g done $(date -u)"
done
