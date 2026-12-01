"""Undo UTF-8 text that was read as Windows-1252 and written back as UTF-8 (with a BOM).

Usage: py qa\\fix_mojibake.py file1 file2 ...
"""
import sys

for path in sys.argv[1:]:
    text = open(path, encoding="utf-8-sig").read()
    raw = bytearray()
    for ch in text:
        try:
            raw += ch.encode("cp1252")
        except UnicodeEncodeError:
            if ord(ch) < 256:
                raw.append(ord(ch))
            else:
                raw += ch.encode("utf-8")
    fixed = raw.decode("utf-8")
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(fixed)
    print(path, "ok", sum(1 for c in fixed if ord(c) > 127), "non-ascii chars")
