"""Track her face per frame (OpenCV Haar, smoothed) -> PROJECT/work/face.json. Used to keep the split-screen
window and the punch-in zoom centred on her face.  usage: python3 -I face_track.py PROJECT
needs: pip install "opencv-python-headless<5" (OpenCV 5 dropped the Haar cascades)"""
import cv2, json, os, sys
P = sys.argv[1]
cap = cv2.VideoCapture(os.path.join(P, "public/source.mp4"))
casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
ts, boxes, last = [], [], None
while True:
    ok, fr = cap.read()
    if not ok: break
    g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY); H, W = g.shape
    f = casc.detectMultiScale(g, 1.15, 5, minSize=(W // 6, W // 6))
    if len(f):
        b = max(f, key=lambda r: r[2] * r[3])
        last = b if last is None else [0.6 * a + 0.4 * c for a, c in zip(last, b)]
    x, y, w, h = [float(v) for v in (last if last is not None else (W * .25, H * .2, W * .5, W * .5))]
    ts.append(round(cap.get(cv2.CAP_PROP_POS_MSEC) / 1000, 3)); boxes.append([round(x / W, 4), round(y / H, 4), round(w / W, 4), round(h / H, 4)])
os.makedirs(os.path.join(P, "work"), exist_ok=True)
json.dump(dict(t=ts, box=boxes), open(os.path.join(P, "work/face.json"), "w"))
print(len(ts), "frames tracked")
