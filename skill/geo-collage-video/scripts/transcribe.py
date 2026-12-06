"""Romanian transcription with word timestamps (faster-whisper large-v3, CPU int8).
usage: python3 -I transcribe.py VOICE_16K.wav OUT.json [SCRIPT.txt]
If Geo sent her script, pass it: it is used as a spelling hint (names like Claude, TikTok, diacritics).
Needs: pip install faster-whisper. Audio is passed as a numpy array (the installed PyAV rejects paths)."""
import json, sys, wave
import numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
hint = "Claude, Anthropic, TikTok, Instagram, Facebook, Canva, AI, Academia Digitală, Deșteaptă-te, Române."
if len(sys.argv) > 3:
    hint = open(sys.argv[3], encoding="utf-8").read()[:600]
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
w = wave.open(src)
audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
segs, _ = m.transcribe(audio, language="ro", word_timestamps=True, vad_filter=False, initial_prompt=hint, beam_size=5)
words = [{"text": x.word.strip(), "start": round(float(x.start), 3), "end": round(float(x.end), 3), "prob": round(float(x.probability), 3)}
         for s in segs for x in s.words]
json.dump({"language": "ro", "words": words}, open(out, "w"), ensure_ascii=False, indent=1)
print(len(words), "words")
