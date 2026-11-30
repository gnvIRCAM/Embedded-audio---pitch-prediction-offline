import torch
import torch.nn.functional as F
import pesto


def synthesize(audio, sr, engine= "sine"):
    x = torch.from_numpy(audio)
    if x.dim()==2:
        x = x.mean(0)
    _, pitch,_ , _ = pesto.predict(x, sr)
    env = F.avg_pool1d(x[None, None]**2, 2048, 512, 1024, count_include_pad=False)
    env = torch.sqrt(2 * env)
    pitch = F.interpolate(pitch[None, None], len(x), mode="linear", align_corners=True)[0, 0]
    env = F.interpolate(env, len(x), mode="linear", align_corners=True)[0, 0]
    phase = 2 * torch.pi * torch.cumsum(pitch.double(), 0) / sr
    if engine=="sine":
        carrier = torch.sin(phase)
    else:
        carrier = 2 / torch.pi * torch.asin(torch.sin(phase))
    return (env * carrier).numpy()