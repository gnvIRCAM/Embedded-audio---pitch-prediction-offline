import io
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from fastapi import FastAPI, File, HTTPException, Response, UploadFile

from src import synthesize_sine

SAMPLE_RATE = 44100

app = FastAPI()

def decode_audio(data: bytes) -> np.ndarray:
    with tempfile.NamedTemporaryFile() as tmp:
        tmp.write(data)
        tmp.flush()
        result = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", tmp.name,
             "-f", "f32le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"],
            capture_output=True,
        )
    if result.returncode != 0 or not result.stdout:
        raise HTTPException(status_code=400, detail="Could not decode audio file")
    return np.frombuffer(result.stdout, dtype=np.float32)


def encode_wav(audio: np.ndarray) -> bytes:
    buffer = io.BytesIO()
    sf.write(buffer, audio, SAMPLE_RATE, format="WAV", subtype="PCM_16")
    return buffer.getvalue()


# Plain `def` (not async): FastAPI runs it in a thread pool, so the DSP
# doesn't block other requests.
@app.post("/process")
def process(file: UploadFile = File(...)):
    audio = decode_audio(file.file.read())
    sine = synthesize(audio, SAMPLE_RATE, engine="triangle")

    return Response(content=encode_wav(sine), media_type="audio/wav")
