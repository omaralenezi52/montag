set -e
# bash projects/lab/seal.sh "آمن" public/lab/seal.mp4 [فريمات مثل 40,80 للمعاينة]
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
W=projects/lab/work/seal; mkdir -p "$W" "$(dirname "$2")"; O="$(cygpath -m "$(realpath "$W")" 2>/dev/null || realpath "$W")"
printf '{"word":"%s"}' "$1" > "$W/props.json"
npx remotion still src/index.ts LabHeight "$W/height.png" --props="$W/props.json" --log=error
"$B" -b --factory-startup --python-exit-code 1 -P projects/lab/seal.py -- "$O" "${3:-all}" > "$W/seal.log" 2>&1
[ -n "$3" ] || ffmpeg -v error -y -framerate 30 -start_number 1 -i "$W/seal-%04d.png" -filter_complex "[0]format=gbrp,curves=all=0/0 0.13/0.05 0.5/0.53 1/1,split[a][b];[b]curves=all=0/0 0.45/0 1/0.6,gblur=sigma=30[c];[a][c]blend=all_mode=screen,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 13 -colorspace bt709 -color_primaries bt709 -color_trc bt709 "$2"
