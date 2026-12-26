# لقطات الكاميرا (الأرقام = بداية قطعة الصوت + 0.415) مقصوصة بنفس قص الصوت. الكاميرا = الصوت + 0.443 ثانية (cross-correlation)، ثم تصحيح 28ms مقاس بعد القص
set -e
ffmpeg -v error -y -i input/wire-cam.mp4 -filter_complex "[0:v]trim=1.355:2.755,setpts=PTS-STARTPTS[a];[0:v]trim=3.475:4.675,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1,fps=30[v]" -map "[v]" -an -c:v libx264 -crf 10 -pix_fmt yuv420p projects/wire/work/cam-in.mp4
ffmpeg -v error -y -ss 112.717 -i input/wire-cam.mp4 -t 2.1 -an -vf fps=30 -c:v libx264 -crf 10 -pix_fmt yuv420p projects/wire/work/cam-out.mp4
rm -rf projects/wire/work/in projects/wire/work/out
python projects/wire/matte.py projects/wire/work/cam-in.mp4 0 72 projects/wire/work/in
python projects/wire/matte.py projects/wire/work/cam-out.mp4 0 63 projects/wire/work/out
python projects/wire/grade.py projects/wire/work/in cam-in
python projects/wire/grade.py projects/wire/work/out cam-out
