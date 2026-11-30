# Embedded-audio---pitch-prediction-offline
A simple example of offline embedded inference of an audio neural network. The user starts by recording a sound with his phone, which is then sent to a RPi 5. The pitch and envelope of the sound are extracted using [PESTO](https://github.com/SonyCSLParis/pesto) and a simple envelope follower. Finally, these values serve as input to a sine engine which "resynthesizes the sound".

# Installation 
## Server (RPi 5)
Start by installing ffmpeg, then torch and torchaudio (cpu version). These must be installed before the other requirements, otherwise pip may install the CUDA version of torch:

```
sudo apt install ffmpeg
python3 -m venv ~/venvs/pitch
source ~/venvs/pitch/bin/activate
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
```

Then, from the root of this repository, install the requirements with ``` pip install -r requirements.txt```, then run the following command to start the server:

```
fastapi run main.py
```

## Client (laptop)
The client is a React app (requires Node.js), located in the `pitch-client` folder. In `pitch-client/vite.config.js`, replace the IP address in `proxy` with the one of the RPi (run `hostname -I` on the RPi to find it). Then, run the following commands to start the app:

```
cd pitch-client
npm install
npm run dev
```

## Phone
Connect the phone, the laptop and the RPi to the same network. Then, open the `Network` address displayed by `npm run dev` (with `https://`, needed to access the microphone) in the phone's browser, accept the certificate warning and allow access to the microphone.