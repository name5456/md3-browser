export WINEPREFIX=${WINEPREFIX:-$HOME/.wine-md3} WINEDEBUG=-all WINEARCH=win64 DISPLAY=:77
pgrep Xvfb >/dev/null || { Xvfb :77 -screen 0 1000x640x24 >/dev/null 2>&1 & sleep 1; }
cd "$(dirname "$0")"; mkdir -p shots; SETUP=${SETUP:?путь к установщику}
shot(){ import -window root -crop 800x520+100+60 +repage shots/$1.png; }
win(){ xdotool search --onlyvisible --name "MD3 Брау" 2>/dev/null | tail -1; }
U=$WINEPREFIX/drive_c/users/$(whoami)
