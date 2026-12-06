#!/usr/bin/env bash
# usage: new_project.sh VIDEO PROJECT_DIR
# Creates the Remotion project from the template, prepares the footage (constant 30 fps -> no lip-sync drift,
# voice normalised to -14 LUFS), generates the sound kit, and transcribes (Romanian, word timestamps).
set -euo pipefail
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
VIDEO="$1"; P="$2"
mkdir -p "$P"
cp -r "$SKILL/template/." "$P/"
mkdir -p "$P/public/elements" "$P/public/sfx" "$P/work" "$P/out"
cp "$SKILL"/assets/elements/* "$P/public/elements/"
python3 -I "$SKILL/scripts/make_sfx.py" "$P/public/sfx"
# WhatsApp files have variable frame rate + dropped frames (lip-sync "jumps"): SMOOTH=1 interpolates them (slow, ~8 min/min).
FPSF="fps=30"; [ "${SMOOTH:-0}" = "1" ] && FPSF="minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
ffmpeg -y -v error -i "$VIDEO" -vf "$FPSF,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p" \
  -c:v libx264 -crf 16 -preset medium \
  -af "highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=9" \
  -ar 48000 -c:a aac -b:a 192k "$P/public/source.mp4"
ffmpeg -y -v error -i "$P/public/source.mp4" -ac 1 -ar 16000 "$P/work/voice16k.wav"
(cd "$P" && npm install --silent >/dev/null 2>&1 || npm install)
python3 -I "$SKILL/scripts/face_track.py" "$P"
python3 -I "$SKILL/scripts/transcribe.py" "$P/work/voice16k.wav" "$P/work/transcript.raw.json" > "$P/work/whisper.log" 2>&1
python3 -I "$SKILL/scripts/build_edit.py" "$P" --words
