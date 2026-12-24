"""Deterministic original fabric swatch; no downloaded image pixels are used."""
from pathlib import Path
import struct,zlib
colors=[(0,'25292b'),(.30,'be722f'),(.45,'322a24'),(.52,'e4d4b9'),(.59,'22282d'),(.78,'f2e5d2'),(.83,'a75c29'),(.94,'352c25')]
raw=bytearray()
for y in range(512):
    color=next(c for t,c in reversed(colors) if y/512>=t)
    raw+=b'\0'+bytes.fromhex(color)*32

def chunk(kind,payload):
    return struct.pack('>I',len(payload))+kind+payload+struct.pack('>I',zlib.crc32(kind+payload))
root=Path(__file__).resolve().parents[3]
(root/'src/ui/characterStudio/assets/generated/reporter-stripes.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',32,512,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
