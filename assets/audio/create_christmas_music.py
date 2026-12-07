"""Render an original, sample-free 72-second instrumental loop (Python stdlib)."""
from array import array
from pathlib import Path
import math, wave
RATE=22050
BEAT=.75
BARS=32
DURATION=BARS*3*BEAT
N=round(DURATION*RATE)
audio=array('f',[0])*N

def note(midi,start,duration,volume,bell=False):
    frequency=440*2**((midi-69)/12)
    for j in range(round(duration*RATE)):
        t=j/RATE
        attack=min(1,t/.025)
        release=min(1,max(0,(duration-t)/.45))
        envelope=attack*release*math.exp(-t/(1.1 if bell else 2.5))
        tone=math.sin(2*math.pi*frequency*t)
        if bell: tone+=.28*math.sin(2*math.pi*frequency*2*t)*math.exp(-t*2)
        else: tone+=.12*math.sin(2*math.pi*frequency*2*t)
        index=(round(start*RATE)+j)%N
        audio[index]+=tone*envelope*volume
        # Quiet circular echo preserves a continuous loop boundary.
        audio[(index+round(.375*RATE))%N]+=tone*envelope*volume*.12

chords=[(48,52,55),(45,48,52),(53,57,60),(43,47,50),
        (48,52,55),(52,55,59),(53,57,60),(55,59,62)]
# Newly arranged bell motifs, rather than a recording of a known carol.
motifs=[(76,79,74),(72,76,71),(77,81,76),(74,79,71),
        (79,76,72),(83,79,76),(81,77,72),(79,74,71)]
for bar in range(BARS):
    chord=chords[bar%8];start=bar*3*BEAT
    note(chord[0]-12,start,2.8,.11)
    for beat in range(3):
        note(chord[beat],start+beat*BEAT,2.6,.055)
        note(chord[(beat+1)%3]+12,start+(beat+.5)*BEAT,1.8,.034,True)
    for beat,pitch in enumerate(motifs[bar%8]):
        if (bar+beat)%4!=3: note(pitch,start+(beat+.15)*BEAT,2.1,.042,True)
peak=max(abs(v) for v in audio)
output=Path(__file__).with_name('christmas-peace-original.wav')
with wave.open(str(output),'wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE)
    f.writeframes(array('h',(round(v/peak*18000) for v in audio)).tobytes())
print(output, DURATION, 'seconds')
