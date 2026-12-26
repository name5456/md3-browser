#pragma once
#include <windows.h>
#include <string>
#include <atomic>
using std::wstring;
#define APP_VERSION L"1.1.0"
#define APP_TITLE L"MD3 Браузер"
struct Progress { std::atomic<double> value{0}; std::atomic<bool> cancel{false}, committing{false}; };
struct Installed { bool found=false; wstring dir, version; };
struct Options { wstring dir; bool desktop=true; };
struct Result { bool ok=false, cancelled=false, leftovers=false; wstring error; };
bool hasPayload(bool& damaged);              // damaged: файл обрезан при скачивании
Installed findInstalled();
wstring defaultDir();
wstring chosenDir(const wstring& picked);    // добавляет \MD3Browser, если папка занята чужим
bool hasDesktopShortcut();
bool browserRunning();
bool closeBrowser();                         // просит закрыться, через 6 с завершает
Result install(const Options&, Progress&);
Result uninstall(const wstring& dir, bool purge, Progress&);
bool relaunchFromTemp(const wstring& args);  // деинсталлятор не может удалить сам себя
void deleteSelfLater();
bool launchBrowser(const wstring& dir);
void openDefaultApps();
wstring selfPath();
wstring dirOf(const wstring&);
