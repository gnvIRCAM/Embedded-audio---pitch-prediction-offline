# Embedded-audio---pitch-prediction-offline
A simple example of offline embedded inference of an audio neural network. The user starts by recording a sound with his phone, which is then sent to a RPi 5. The pitch and envelope of the sound are extracted using [PESTO](https://github.com/SonyCSLParis/pesto) and a simple envelope follower. Finally, these values serve as input to a sine engine which "resynthesizes the sound".

# Installation 
Start by making sure you have torch and torchaudio installed (cpu version). Then, install the requirements with ``` pip install -r requirements.txt```, then run the following command to start the server:

```
fastapi run main.py
```