# one picture of every step, taken from the films on the site: python3 stills.py
import os, subprocess
from PIL import Image
AT = {'ic-invoice-desk': [4.3, 7.2, 13.5, 23.9, 27.6, 32.7], 'sap-journal-poster': [7.5, 12.5, 25.3, 35.6], 'bank-statement-standardiser': [11.8, 16.7, 20.6, 27.9, 33], 'close-suite': [6.8, 16.4, 22.6, 27.2, 33.5]}
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/films/v5/')
for i, times in AT.items():
    for n, t in enumerate(times, 1):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', DIR + i + '.mp4', '-frames:v', '1', '-vf', 'scale=720:-2:flags=lanczos', DIR + '_step.png'], check=True); im = Image.open(DIR + '_step.png').convert('RGB')
        im.save(f'{DIR}{i}-{n}.webp', quality=80, method=6); im.save(f'{DIR}{i}-{n}.avif', quality=58, speed=4)
    print(i, len(times))
os.remove(DIR + '_step.png')
