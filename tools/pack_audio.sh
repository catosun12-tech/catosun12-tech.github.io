mkdir -p game/audio; rm -f out/sfx/music_full.wav
ls out/sfx >/dev/null; for f in out/sfx/*.wav; do b=$(basename $f .wav); r=80k; c="-ac 1"; case $b in music) r=112k;c="-ac 2";; crowd) r=72k;c="-ac 2";; esac; echo "ffmpeg -v error -y -i $f $c -b:a $r game/audio/$b.mp3"; done > j.txt
for f in out/voice/*.wav; do echo "ffmpeg -v error -y -i $f -ac 1 -b:a 48k game/audio/v_$(basename $f .wav).mp3"; done >> j.txt
xargs -P 2 -I{} sh -c '{}' < j.txt; du -sh game/audio; ls game/audio | wc -l
