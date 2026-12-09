#!/bin/bash
# Z originálních videí (i 4K) vyrobí webové verze (počítač 1440p, telefon 1080p na výšku) + postery do media/.
# Použití: tools/video.sh <na-sirku.mp4> <na-vysku.mp4> [sekunda-posteru-sirka=8] [sekunda-posteru-vyska=30]
# Výstup: media/prohlidka-siroka.mp4, media/prohlidka-mobil.mp4, media/poster-siroka.webp, media/poster-mobil.webp
set -euo pipefail
cd "$(dirname "$0")/.."
W="${1:?chybí video na šířku}"; M="${2:?chybí video na výšku}"
PW="${3:-8}"; PM="${4:-30}"
mkdir -p media
# $3 = výsledné rozlišení (šířka:výška), $4 = max. bitrate; 4K zdroj se zmenší lanczosem, což je ostřejší než 1080p zdroj
enc(){ ffmpeg -y -v error -i "$1" -vf "scale=${3}:flags=lanczos" -c:v libx264 -preset slow -crf 20 -maxrate "$4" -bufsize "$(( ${4%M} * 2 ))M" \
  -profile:v high -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k "$2"; }
enc "$W" media/prohlidka-siroka.mp4 2560:1440 14M &
enc "$M" media/prohlidka-mobil.mp4 1080:1920 10M &
wait
T="$(mktemp -d)"
ffmpeg -y -v error -ss "$PW" -i "$W" -frames:v 1 -vf scale=1600:-2 "$T/w.png"
ffmpeg -y -v error -ss "$PM" -i "$M" -frames:v 1 -vf scale=900:-2  "$T/m.png"
cwebp -quiet -q 85 "$T/w.png" -o media/poster-siroka.webp
cwebp -quiet -q 85 "$T/m.png" -o media/poster-mobil.webp
rm -rf "$T"
ls -lh media
for f in media/*.mp4; do s=$(stat -f%z "$f"); [ "$s" -lt 100000000 ] || { echo "POZOR: $f nad 100 MB (limit GitHub Pages)"; exit 1; }; done
