"""Deterministic original 120 BPM electronic score. Requires numpy and ffmpeg.
Run from the repository root: python3 video/viral/composition/scripts/score.py
"""
import math
import subprocess
import tempfile
import wave
from pathlib import Path
import numpy as np

SR, LENGTH, BPM = 44100, 60, 120
rng = np.random.default_rng(19087)
score = np.zeros(SR * LENGTH, dtype=np.float64)

def add(start, sound, gain=1):
    i = int(start * SR)
    count = min(len(sound), len(score) - i)
    if count > 0:
        score[i:i+count] += sound[:count] * gain

def kick():
    t = np.arange(int(.32 * SR)) / SR
    phase = 2 * np.pi * (45 * t + 83 * (1 - np.exp(-24 * t)) / 24)
    return np.sin(phase) * np.exp(-13 * t)

def hat():
    t = np.arange(int(.065 * SR)) / SR
    n = rng.standard_normal(len(t))
    return np.r_[0, np.diff(n)] * np.exp(-65 * t) * .12

def snare():
    t = np.arange(int(.18 * SR)) / SR
    n = rng.standard_normal(len(t))
    return (n * .32 + np.sin(2*np.pi*170*t)*.35) * np.exp(-23*t)

def note(freq, dur, kind='bass'):
    t = np.arange(int(dur * SR)) / SR
    if kind == 'bass':
        envelope = np.minimum(t * 30, 1) * np.exp(-3.6*t)
        return (np.sin(2*np.pi*freq*t) + .20*np.sin(2*np.pi*2*freq*t)) * envelope
    envelope = np.minimum(t * 45, 1) * np.exp(-3.3*t)
    return (np.sin(2*np.pi*freq*t) + .25*np.sin(2*np.pi*2.01*freq*t)) * envelope

K=kick()
for beat in range(120):
    t = beat * .5
    # Intro breathes; the approval question gets a momentary break.
    intensity = .55 if t < 4 else (.36 if 17 <= t < 22 else .82)
    if t >= 58: intensity *= max(0, (60-t)/2)
    add(t, K, intensity * .6)
    if beat % 2: add(t, snare(), intensity * .20)
    if t > 3 and not (17 <= t < 22):
        add(t+.25, hat(), intensity*.55)
        add(t, hat(), intensity*.28)
    root = [55.0, 65.406, 73.416, 49.0][(beat//8)%4]
    if t >= 4 and t < 57:
        add(t, note(root, .42), intensity * .18)
        if beat % 2 == 0: add(t+.25, note(root*1.5, .22), intensity*.08)
    if t >= 10 and not (17 <= t < 22) and beat%2 == 0:
        melody=[440, 523.25, 587.33, 659.25, 523.25, 440, 392, 440][(beat//2)%8]
        add(t+.25, note(melody, .48, 'pluck'), intensity*.075)
# Moving low drone under the setup and quiet bridge.
t=np.arange(len(score))/SR
pad=(np.sin(2*np.pi*110*t)+.4*np.sin(2*np.pi*164.81*t)+.25*np.sin(2*np.pi*220*t))
score += pad * .025 * (0.6 + .4*np.sin(2*np.pi*.10*t))
env=np.minimum(t/0.45,1)*np.minimum((LENGTH-t)/2.5,1)
score=np.tanh(score*1.1)*env
pcm=np.asarray(np.clip(score,-1,1)*32767,dtype='<i2')
output=Path(__file__).resolve().parents[1]/'assets/audio/score.mp3'
with tempfile.TemporaryDirectory() as d:
    wav=Path(d)/'score.wav'
    with wave.open(str(wav),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-codec:a','libmp3lame','-b:a','192k',str(output)],check=True)
print(output)
