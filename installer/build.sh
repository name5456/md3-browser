#!/bin/bash
# Сборка: ./build.sh <папка браузера> <куда положить exe>. Нужны mingw-w64, xz, python3+fonttools и liblzma в $XZW.
set -e; cd "$(dirname "$0")"; SRC=$1 OUT=$2 XZW=${XZW:?укажи папку с liblzma для mingw}; T=/usr/share/fonts/truetype/roboto/unhinted/RobotoTTF
[ -f r.ttf ] || { for p in "Regular r" "Medium m"; do set -- $p; uv run -q --with fonttools pyftsubset $T/Roboto-$1.ttf --unicodes=U+20-7E,U+A0-FF,U+400-45F,U+2013,U+2014,U+2026,U+2116 --output-file=$2.ttf --name-IDs='*' --layout-features=kern; done; }
x86_64-w64-mingw32-windres -c 65001 app.rc -O coff -o app.o
x86_64-w64-mingw32-g++ -std=c++20 -O2 -s -municode -mwindows -static -DUNICODE -D_UNICODE -D_WIN32_WINNT=0x0A00 -DLZMA_API_STATIC -D_USE_MATH_DEFINES -I$XZW/include main.cpp engine.cpp app.o -o stub.exe -L$XZW/lib -llzma -lgdiplus -ldwmapi -lole32 -luuid -lshlwapi -lshell32 -ladvapi32
[ -f payload.xz ] && [ -z "$REPACK" ] || python3 pack.py "$SRC" | xz -9e -T1 -c --format=xz --check=crc64 --x86 --lzma2=preset=9e,dict=192MiB > payload.xz
python3 - "$OUT" <<'P'
import sys,struct
s=open('stub.exe','rb').read(); p=open('payload.xz','rb').read()
open(sys.argv[1],'wb').write(s+p+struct.pack('<QQ',len(s),len(p))+b'MD3PAY1!'); print(len(s),len(p))
P
