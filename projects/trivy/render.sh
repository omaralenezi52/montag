set -e
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
mkdir -p "$1"; O="$(cygpath -m "$(realpath "$1")" 2>/dev/null || realpath "$1")"  # Blender يحتاج مسار كامل
for s in containers lattice trivy; do
  "$B" -b --factory-startup --python-exit-code 1 -P projects/trivy/scenes.py -- $s "$O" all 100 > "$O/$s.log" 2>&1
  ffmpeg -v error -y -framerate 30 -start_number 1 -i "$O/$s-%04d.png" -filter_complex "[0]format=gbrp,split[a][b];[b]curves=all=0/0 0.45/0 1/0.6,gblur=sigma=30[c];[a][c]blend=all_mode=screen,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 13 -colorspace bt709 -color_primaries bt709 -color_trc bt709 "public/trivy/$s.mp4"
  echo "$s done $(date +%T)"
done
ffmpeg -v error -y -i public/trivy/lattice.mp4 -vf reverse -c:v libx264 -crf 13 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/trivy/heal.mp4
