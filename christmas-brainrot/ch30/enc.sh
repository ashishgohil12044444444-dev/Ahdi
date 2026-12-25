ffmpeg -v error -y -framerate 30 -i fr30/%04d.jpg -i ch30/mixn.wav -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ch30/christmas-brainrot-30s.mp4
