"""Plays a 16 kHz mono PCM clip into the emulator's microphone. Usage: say.py clip.pcm"""
import sys

import grpc
import emulator_controller_pb2 as pb
import emulator_controller_pb2_grpc as rpc

CHUNK = 640  # 20 ms


def packets(audio):
    fmt = pb.AudioFormat(
        samplingRate=16000,
        channels=pb.AudioFormat.Mono,
        format=pb.AudioFormat.AUD_FMT_S16,
        mode=pb.AudioFormat.MODE_UNSPECIFIED,  # wait for the guest instead of dropping audio
    )
    for i in range(0, len(audio), CHUNK):
        yield pb.AudioPacket(format=fmt, audio=audio[i:i + CHUNK])


with open(sys.argv[1], "rb") as f, grpc.insecure_channel("localhost:8554") as channel:
    rpc.EmulatorControllerStub(channel).injectAudio(packets(f.read()), timeout=40)
