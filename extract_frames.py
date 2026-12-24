import cv2, os

video = r"d:/wedding faaiza/muslim-wedding-invite/public/Opening_animation_invitation_386b80b6.mp4"
out = r"d:/wedding faaiza/frames"
os.makedirs(out, exist_ok=True)

cap = cv2.VideoCapture(video)
fps = cap.get(cv2.CAP_PROP_FPS)
total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
dur = total / fps if fps else 0
print(f"fps={fps} total={total} size={w}x{h} duration={dur:.2f}s")

# sample 24 frames evenly across duration
n = 24
for i in range(n):
    idx = int(i * (total - 1) / (n - 1))
    cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
    ok, frame = cap.read()
    if ok:
        t = idx / fps
        path = os.path.join(out, f"frame_{i:02d}_t{t:05.2f}s.jpg")
        cv2.imwrite(path, frame, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
        print(path)
cap.release()
