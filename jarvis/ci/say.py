"""Acts as the emulator's microphone: streams silence, and any PCM clip whose path is written to the FIFO.

Usage: say.py fifo   (clips are 16 kHz mono, 16 bit)
"""
import os
import sys
import time

import grpc
import emulator_controller_pb2 as pb
import emulator_controller_pb2_grpc as rpc

CHUNK = 640  # 20 ms
FORMAT = pb.AudioFormat(
    samplingRate=16000,
    channels=pb.AudioFormat.Mono,
    format=pb.AudioFormat.AUD_FMT_S16,
    mode=pb.AudioFormat.MODE_REAL_TIME,
)


def packets(fifo):
    pending = b""
    due = time.monotonic()
    while True:
        try:
            for path in os.read(fifo, 4096).decode().split():
                with open(path, "rb") as f:
                    pending += f.read()
        except BlockingIOError:
            pass
        chunk, pending = pending[:CHUNK].ljust(CHUNK, b"\0"), pending[CHUNK:]
        yield pb.AudioPacket(format=FORMAT, audio=chunk)
        due += 0.02
        time.sleep(max(0, due - time.monotonic()))


fifo = os.open(sys.argv[1], os.O_RDWR | os.O_NONBLOCK)
with grpc.insecure_channel("localhost:8554") as channel:
    while True:
        try:
            rpc.EmulatorControllerStub(channel).injectAudio(packets(fifo))
        except grpc.RpcError as e:
            print("microphone stream ended, reopening:", e.code(), e.details(), flush=True)
            time.sleep(0.2)
