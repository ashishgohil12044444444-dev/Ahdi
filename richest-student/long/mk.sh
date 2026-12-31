# mk.sh n : makes the project folder of scene n
cd /tmp/claude-0/s/918851586084/scratchpad/skill/big; d=s$1; mkdir -p $d/data $d/stl; for f in base people world rooms fk ride; do ln -sfn ../c/$f.js $d/$f.js; done; ln -sfn ../../gma/packs $d/packs; ln -sfn ../../../ty $d/ty; ln -sfn ../../tyc/snd $d/snd; ln -sfn ../c/m $d/m; ln -sfn ../c/score.py $d/score.py
