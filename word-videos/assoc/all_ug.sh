#!/bin/bash
# build + render all Uyghur clips (3 in parallel) -> out/ug_*.mp4
cd "$(dirname "$0")"
ids=$(python3 -c "import json;print(' '.join(w['id'] for w in json.load(open('ug.json'))))")
for g in 1 2 3 4 5; do python3 build_ug.py intro $g; python3 build_ug.py test $g; done
for i in $ids; do python3 build_ug.py word $i; done
names="$(for g in 1 2 3 4 5; do echo ug_intro_$g ug_test_$g; done) $(for i in $ids; do echo ug_w_$i; done)"
printf '%s\n' $names | xargs -P 3 -I{} sh -c '[ -f out/{}.mp4 ] || ./encode.sh {}'
echo ALLDONE
