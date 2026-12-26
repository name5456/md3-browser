export WINEDLLOVERRIDES=gdiplus=n
D="$U/AppData/Local/Programs/MD3Browser"
c(){ xdotool mousemove $((X0+$1)) $((Y0+$2)); sleep .3; xdotool click 1; }
open(){ (wine "$@" >/tmp/w.log 2>&1 &); for i in $(seq 40); do sleep .3; [ -n "$(win)" ] && break; done; sleep 1.3; eval $(xdotool getwindowgeometry --shell $(win)); X0=$X; Y0=$Y; xdotool mousemove 5 5; sleep .3; }
gone(){ for i in $(seq 60); do sleep .3; [ -z "$(win)" ] && return; done; echo STILL OPEN; }
ok(){ if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fi; }
reg(){ wine reg query "$1" 2>/dev/null | tr -d '\r'; }
UN='HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\MD3Browser'
# 1. удаление через окно, данные остаются
mkdir -p $U/AppData/Roaming/MD3Browser; echo keep > $U/AppData/Roaming/MD3Browser/browser.json
open "$D/uninstall.exe"; shot u1; c 440 412; sleep 6; shot u2; ok "удалено" '[ ! -e "$D" ]'; ok "данные целы" '[ -f $U/AppData/Roaming/MD3Browser/browser.json ]'; ok "ярлыки убраны" '! ls $U/Desktop/*.lnk "$U/AppData/Roaming/Microsoft/Windows/Start Menu/Programs/"MD3* 2>/dev/null'; ok "реестр чист" '[ -z "$(reg "$UN")$(reg "HKCU\Software\Clients\StartMenuInternet\MD3Browser")$(reg "HKCU\Software\Classes\MD3Browser.Url")" ]'
c 400 412; gone; sleep 4; ok "временная копия удалена" '! ls $U/AppData/Local/Temp/MD3Uninstall-* $U/Temp/MD3Uninstall-* 2>/dev/null'
# 2. обновление поверх старой NSIS-установки в своей папке
O="$WINEPREFIX/drive_c/Мои программы/Браузер"; mkdir -p "$O"; cp -r ex/MD3Browser/. "$O/"; echo mine > "$O/resources/мой файл.txt"
OW='C:\Мои программы\Браузер'; wine reg add "$UN" /v UninstallString /d "\"$OW\\uninstall.exe\"" /f >/dev/null 2>&1; wine reg add "$UN" /v DisplayVersion /d 1.0.0 /f >/dev/null 2>&1
cp $WINEPREFIX/drive_c/windows/system32/notepad.exe /tmp/np.exe
open $SETUP; shot v1; c 520 412; sleep .9; shot v2; c 520 412; sleep .8
cp /tmp/np.exe "$O/MD3Browser.exe"; (cd "$O"; wine MD3Browser.exe >/dev/null 2>&1 &); sleep 2; xdotool windowactivate $(win) 2>/dev/null; xdotool windowraise $(win); sleep .5
c 400 412; sleep 1; shot v3; c 420 412; sleep .6; shot v3b; sleep 9; shot v4
ok "обновлено на месте" 'cmp -s app/resources/app.asar "$O/resources/app.asar" && cmp -s app/MD3Browser.exe "$O/MD3Browser.exe"'; ok "чужой файл цел" '[ -f "$O/resources/мой файл.txt" ]'; ok "версия 1.1.0" 'reg "$UN" | grep -q 1.1.0'; ok "временных папок нет" '! ls -d "$O"/.md3* 2>/dev/null'; ok "ярлык не навязан" '! ls $U/Desktop/MD3*.lnk 2>/dev/null'; ok "браузер закрыт" '! pgrep -f MD3Browser.exe >/dev/null'
xdotool key Escape; gone
# 3. тихое удаление с данными; чужой файл не трогаем
wine "$O/uninstall.exe" /S /purge; sleep 5; ok "тихое удаление" '[ ! -f "$O/MD3Browser.exe" ] && [ -f "$O/resources/мой файл.txt" ]'; ok "данные стёрты" '[ ! -e $U/AppData/Roaming/MD3Browser ]'; rm -rf "$O"
# 4. отмена
open $SETUP; c 400 412; sleep 1.6; xdotool key Escape; sleep 1.5; shot x1; ok "отмена убирает всё" '[ ! -e "$D" ]'; xdotool key Escape; gone
# 5. тихая установка в другую папку, занятый файл -> откат
wine $SETUP /S '/D=C:\t e s t\b'; T="$WINEPREFIX/drive_c/t e s t/b"; ok "тихая установка" 'diff -rq app "$T" | grep -v uninstall | wc -l | grep -qx 0'
echo old > "$T/LICENSE"; echo old > "$T/version"; python3 - <<'P'
P
cat > /tmp/lock.c <<'C'
#include <windows.h>
int wmain(int c,wchar_t**v){ HANDLE h=CreateFileW(v[1],GENERIC_READ,FILE_SHARE_READ,0,OPEN_EXISTING,0,0); Sleep(25000); return h==INVALID_HANDLE_VALUE; }
C
x86_64-w64-mingw32-gcc -municode /tmp/lock.c -o /tmp/lock.exe; (wine /tmp/lock.exe 'C:\t e s t\b\vulkan-1.dll' &) ; sleep 1.5
wine $SETUP /S '/D=C:\t e s t\b'; ok "занятый файл: ошибка" '[ $? != 7 ]'; ok "откат вернул старое" '[ "$(cat "$T/LICENSE")$(cat "$T/version")" = oldold ] && [ -f "$T/vulkan-1.dll" ] && [ -f "$T/MD3Browser.exe" ]'; ls -a "$T" | grep md3-
sleep 20
wine "$T/uninstall.exe" /S; sleep 5; ok "удалено подчистую" '[ ! -e "$T" ]'
# 6. битый файл
head -c 60000000 $SETUP > /tmp/bad.exe; open /tmp/bad.exe; shot x2; xdotool key Escape; gone
python3 -c "
d=bytearray(open('$SETUP','rb').read()); d[70000000]^=255; open('/tmp/bad2.exe','wb').write(d)"; wine /tmp/bad2.exe /S; echo code $?; ok "порча внутри замечена" '[ ! -e "$D" ]'
# 7. тёмная тема, синий акцент, 150 %
wine reg add 'HKCU\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' /v AppsUseLightTheme /t REG_DWORD /d 0 /f >/dev/null 2>&1; wine reg add 'HKCU\Software\Microsoft\Windows\DWM' /v AccentColor /t REG_DWORD /d 0xffd47800 /f >/dev/null 2>&1
open $SETUP; xdotool key Tab; sleep .5; shot k1; xdotool key Tab; sleep .2; xdotool key Return; sleep .9; shot k2; xdotool key Return; sleep 2.6; shot k3; sleep 7; shot k4; xdotool key Escape; gone; wine "$D/uninstall.exe" /S; sleep 4
cd shots; montage u1.png u2.png v1.png v2.png v3.png v4.png -tile 2x -geometry +4+4 m1.png; montage x1.png x2.png k1.png k2.png k3.png k4.png -tile 2x -geometry +4+4 m2.png
