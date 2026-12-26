#include "engine.h"
#include <shlobj.h>
#include <shellapi.h>
#include <tlhelp32.h>
#include <lzma.h>
#include <vector>
#include <set>
#include <functional>
using std::vector; using std::string;
static const wchar_t *UNINST=L"Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\MD3Browser",
 *CLS=L"Software\\Classes\\MD3Browser.Url", *CLIENT=L"Software\\Clients\\StartMenuInternet\\MD3Browser", *REGAPPS=L"Software\\RegisteredApplications";
static const wchar_t *EXE=L"\\MD3Browser.exe", *LNK=L"\\" APP_TITLE L".lnk", *STAGE=L"\\.md3-setup-new", *BACKUP=L"\\.md3-setup-old";
#pragma pack(push,1)
struct Footer { uint64_t offset,size; char magic[8]; };
#pragma pack(pop)
static const char MAGIC[8]={'M','D','3','P','A','Y','1','!'};

wstring selfPath(){ wchar_t b[32768]; GetModuleFileNameW(0,b,32768); return b; }
wstring dirOf(const wstring& p){ return p.substr(0,p.find_last_of(L"\\/")); }
static wstring baseOf(const wstring& p){ return p.substr(p.find_last_of(L"\\/")+1); }
static bool same(const wstring&a,const wstring&b){ return !_wcsicmp(a.c_str(),b.c_str()); }
static bool exists(const wstring&p){ return GetFileAttributesW(p.c_str())!=INVALID_FILE_ATTRIBUTES; }
static wstring folder(REFKNOWNFOLDERID id){ PWSTR p=0; wstring r; if(SUCCEEDED(SHGetKnownFolderPath(id,0,0,&p))) r=p; CoTaskMemFree(p); return r; }
static wstring utf16(const string&s){ int n=MultiByteToWideChar(CP_UTF8,0,s.data(),s.size(),0,0); wstring w(n,0); MultiByteToWideChar(CP_UTF8,0,s.data(),s.size(),w.data(),n); return w; }
static string utf8(const wstring&s){ int n=WideCharToMultiByte(CP_UTF8,0,s.data(),s.size(),0,0,0,0); string w(n,0); WideCharToMultiByte(CP_UTF8,0,s.data(),s.size(),w.data(),n,0,0); return w; }
static void trimSlash(wstring&s){ while(s.size()>3&&(s.back()==L'\\'||s.back()==L'/')) s.pop_back(); }
static bool dirEmpty(const wstring&d){ WIN32_FIND_DATAW f; HANDLE h=FindFirstFileW((d+L"\\*").c_str(),&f); if(h==INVALID_HANDLE_VALUE) return true; bool e=true;
  do if(wcscmp(f.cFileName,L".")&&wcscmp(f.cFileName,L"..")) e=false; while(e&&FindNextFileW(h,&f)); FindClose(h); return e; }
static bool mkdirs(const wstring&d){ if(exists(d)) return GetFileAttributesW(d.c_str())&FILE_ATTRIBUTE_DIRECTORY; wstring p=dirOf(d); if(p.size()<d.size()&&p.size()>2&&!mkdirs(p)) return false; return CreateDirectoryW(d.c_str(),0)||GetLastError()==ERROR_ALREADY_EXISTS; }
static bool rmTree(const wstring&d){ // ссылки на другие папки не обходим
  WIN32_FIND_DATAW f; HANDLE h=FindFirstFileW((d+L"\\*").c_str(),&f); bool ok=true; if(h!=INVALID_HANDLE_VALUE){ do{ wstring n=f.cFileName; if(n==L"."||n==L"..") continue; wstring p=d+L"\\"+n;
    if(f.dwFileAttributes&FILE_ATTRIBUTE_DIRECTORY){ if(f.dwFileAttributes&FILE_ATTRIBUTE_REPARSE_POINT) ok&=!!RemoveDirectoryW(p.c_str()); else ok&=rmTree(p); }
    else { SetFileAttributesW(p.c_str(),FILE_ATTRIBUTE_NORMAL); ok&=!!DeleteFileW(p.c_str()); } }while(FindNextFileW(h,&f)); FindClose(h); }
  return (RemoveDirectoryW(d.c_str())||!exists(d))&&ok; }
static bool retry(std::function<bool()> f,int n=20){ for(int i=0;i<n;i++){ if(f()) return true; Sleep(150); } return false; } // антивирус может держать файл

static wstring regGet(const wchar_t*k,const wchar_t*v){ wchar_t b[2048]; DWORD n=sizeof b; return RegGetValueW(HKEY_CURRENT_USER,k,v,RRF_RT_REG_SZ,0,b,&n)?L"":b; }
static bool regSet(const wstring&k,const wchar_t*v,const wstring&d){ return !RegSetKeyValueW(HKEY_CURRENT_USER,k.c_str(),v,REG_SZ,d.c_str(),(d.size()+1)*2); }
static bool regNum(const wstring&k,const wchar_t*v,DWORD d){ return !RegSetKeyValueW(HKEY_CURRENT_USER,k.c_str(),v,REG_DWORD,&d,4); }

static bool footer(Footer&f,bool&damaged){ damaged=false; HANDLE h=CreateFileW(selfPath().c_str(),GENERIC_READ,FILE_SHARE_READ,0,OPEN_EXISTING,0,0); if(h==INVALID_HANDLE_VALUE) return false;
  LARGE_INTEGER sz,p; GetFileSizeEx(h,&sz); p.QuadPart=sz.QuadPart-(LONGLONG)sizeof f; DWORD n=0; SetFilePointerEx(h,p,0,FILE_BEGIN); bool ok=ReadFile(h,&f,sizeof f,&n,0)&&n==sizeof f&&!memcmp(f.magic,MAGIC,8)&&f.offset+f.size+sizeof f==(uint64_t)sz.QuadPart;
  if(!ok){ // Есть данные после последней секции exe, но нет подписи в конце: файл обрезан
    auto b=(BYTE*)GetModuleHandleW(0); auto nt=(IMAGE_NT_HEADERS*)(b+((IMAGE_DOS_HEADER*)b)->e_lfanew); auto s=IMAGE_FIRST_SECTION(nt); DWORD end=0; for(int i=0;i<nt->FileHeader.NumberOfSections;i++) end=std::max<DWORD>(end,s[i].PointerToRawData+s[i].SizeOfRawData);
    damaged=sz.QuadPart>(LONGLONG)end+65536; }
  CloseHandle(h); return ok; }
bool hasPayload(bool&d){ Footer f; return footer(f,d); }

wstring defaultDir(){ return folder(FOLDERID_LocalAppData)+L"\\Programs\\MD3Browser"; }
Installed findInstalled(){ Installed r; wstring d=regGet(UNINST,L"InstallLocation"); if(d.empty()){ wstring u=regGet(UNINST,L"UninstallString"); if(!u.empty()&&u[0]==L'"'){ u=u.substr(1); u=u.substr(0,u.find(L'"')); } if(!u.empty()) d=dirOf(u); }
  if(d.size()>1&&d[0]==L'"') d=d.substr(1,d.find(L'"',1)-1);
  trimSlash(d); if(!d.empty()&&exists(d+EXE)){ r.found=true; r.dir=d; r.version=regGet(UNINST,L"DisplayVersion"); } return r; }
wstring chosenDir(const wstring& p0){ wstring p=p0; trimSlash(p); if(exists(p+EXE)||same(baseOf(p),L"MD3Browser")) return p; bool root=p.size()<=3; if(root||!dirEmpty(p)){ if(p.back()!=L'\\') p+=L'\\'; return p+L"MD3Browser"; } return p; }
static wstring deskLnk(){ return folder(FOLDERID_Desktop)+LNK; }
static wstring menuLnk(){ return folder(FOLDERID_Programs)+LNK; }
bool hasDesktopShortcut(){ return exists(deskLnk()); }

static vector<DWORD> pids(){ vector<DWORD> r; HANDLE s=CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS,0); PROCESSENTRY32W e{sizeof e}; DWORD me; ProcessIdToSessionId(GetCurrentProcessId(),&me);
  if(Process32FirstW(s,&e)) do{ DWORD ses=me; ProcessIdToSessionId(e.th32ProcessID,&ses); if(same(e.szExeFile,L"MD3Browser.exe")&&ses==me) r.push_back(e.th32ProcessID); }while(Process32NextW(s,&e)); CloseHandle(s); return r; }
bool browserRunning(){ return !pids().empty(); }
bool closeBrowser(){ auto p=pids(); std::set<DWORD> set(p.begin(),p.end());
  EnumWindows([](HWND h,LPARAM l)->BOOL{ DWORD id; GetWindowThreadProcessId(h,&id); if(((std::set<DWORD>*)l)->count(id)&&IsWindowVisible(h)) PostMessageW(h,WM_CLOSE,0,0); return TRUE; },(LPARAM)&set);
  for(int i=0;i<60&&browserRunning();i++) Sleep(100);
  for(DWORD id:pids()) if(HANDLE h=OpenProcess(PROCESS_TERMINATE|SYNCHRONIZE,0,id)){ TerminateProcess(h,0); WaitForSingleObject(h,2000); CloseHandle(h); }
  return retry([]{return !browserRunning();}); }

static bool makeLink(const wstring&lnk,const wstring&dir){ IShellLinkW*l=0; bool ok=false; if(FAILED(CoCreateInstance(CLSID_ShellLink,0,CLSCTX_INPROC_SERVER,IID_IShellLinkW,(void**)&l))) return false;
  l->SetPath((dir+EXE).c_str()); l->SetWorkingDirectory(dir.c_str()); l->SetIconLocation((dir+EXE).c_str(),0); l->SetDescription(APP_TITLE); IPersistFile*f=0;
  if(SUCCEEDED(l->QueryInterface(IID_IPersistFile,(void**)&f))){ ok=SUCCEEDED(f->Save(lnk.c_str(),TRUE)); f->Release(); } l->Release(); return ok; }
static void dropLink(const wstring&lnk,const wstring&dir){ IShellLinkW*l=0; wchar_t t[MAX_PATH]=L""; if(FAILED(CoCreateInstance(CLSID_ShellLink,0,CLSCTX_INPROC_SERVER,IID_IShellLinkW,(void**)&l))) return; IPersistFile*f=0;
  if(SUCCEEDED(l->QueryInterface(IID_IPersistFile,(void**)&f))){ if(SUCCEEDED(f->Load(lnk.c_str(),STGM_READ))) l->GetPath(t,MAX_PATH,0,0); f->Release(); } l->Release(); if(same(t,dir+EXE)) DeleteFileW(lnk.c_str()); }

// Поток xz из хвоста установщика
struct Reader { HANDLE h; uint64_t left,total; lzma_stream z=LZMA_STREAM_INIT; vector<uint8_t> in=vector<uint8_t>(1<<20); bool end=false; Progress&p; bool ok=true;
  Reader(HANDLE h,uint64_t n,Progress&p):h(h),left(n),total(n),p(p){ ok=lzma_stream_decoder(&z,UINT64_MAX,0)==LZMA_OK; }
  ~Reader(){ lzma_end(&z); }
  size_t read(void*b,size_t n){ z.next_out=(uint8_t*)b; z.avail_out=n; while(z.avail_out&&ok&&!end){ if(!z.avail_in&&left){ DWORD k=0; if(!ReadFile(h,in.data(),(DWORD)std::min<uint64_t>(left,in.size()),&k,0)||!k){ ok=false; break; } left-=k; z.next_in=in.data(); z.avail_in=k; }
      auto r=lzma_code(&z,left||z.avail_in?LZMA_RUN:LZMA_FINISH); if(r==LZMA_STREAM_END) end=true; else if(r!=LZMA_OK) ok=false; } return n-z.avail_out; }
  bool all(void*b,size_t n){ return read(b,n)==n; } };

static Result fail(const wstring&s){ Result r; r.error=s; return r; }
static wstring winErr(DWORD e){ if(e==ERROR_DISK_FULL) return L"На диске закончилось место."; if(e==ERROR_ACCESS_DENIED) return L"Нет прав на запись в эту папку. Выбери другую."; return L"Код ошибки Windows: "+std::to_wstring(e)+L"."; }

Result install(const Options& o,Progress& p){
  bool dmg; Footer ft; if(!footer(ft,dmg)) return fail(L"Файл установщика повреждён. Скачай его ещё раз.");
  wstring dir=o.dir, stage=dir+STAGE, bak=dir+BACKUP; bool fresh=!exists(dir);
  if(!mkdirs(dir)) return fail(winErr(GetLastError()));
  if(!rmTree(stage)&&exists(stage)) return fail(L"Не удалось очистить временную папку. Перезагрузи компьютер и попробуй снова.");
  auto undo=[&]{ rmTree(stage); if(fresh) RemoveDirectoryW(dir.c_str()); };
  if(!mkdirs(stage)){ DWORD e=GetLastError(); undo(); return fail(winErr(e)); }
  HANDLE self=CreateFileW(selfPath().c_str(),GENERIC_READ,FILE_SHARE_READ,0,OPEN_EXISTING,FILE_FLAG_SEQUENTIAL_SCAN,0); LARGE_INTEGER at; at.QuadPart=ft.offset; SetFilePointerEx(self,at,0,FILE_BEGIN);
  struct F{ wstring path; uint64_t size; }; vector<F> files; uint64_t total=0,done=0; wstring err; bool cancelled=false;
  { Reader r(self,ft.size,p); uint32_t n=0; bool ok=r.all(&n,4)&&n<10000;
    for(uint32_t i=0;ok&&i<n;i++){ uint16_t l; uint64_t s; string name; ok=r.all(&l,2); name.resize(l); ok=ok&&r.all(name.data(),l)&&r.all(&s,8); files.push_back({utf16(name),s}); total+=s; }
    ULARGE_INTEGER avail; if(ok&&GetDiskFreeSpaceExW(dir.c_str(),&avail,0,0)&&avail.QuadPart<total+(32<<20)){ CloseHandle(self); undo(); return fail(L"Нужно "+std::to_wstring((total>>20)+32)+L" МБ, а на диске свободно "+std::to_wstring(avail.QuadPart>>20)+L" МБ."); }
    vector<uint8_t> buf(1<<20);
    for(auto&f:files){ if(!ok||!err.empty()||cancelled) break; wstring to=stage+L"\\"+f.path; mkdirs(dirOf(to)); HANDLE h=CreateFileW(to.c_str(),GENERIC_WRITE,0,0,CREATE_ALWAYS,0,0); if(h==INVALID_HANDLE_VALUE){ err=winErr(GetLastError()); break; }
      for(uint64_t left=f.size;left;){ if(p.cancel){ cancelled=true; break; } size_t k=std::min<uint64_t>(left,buf.size()); if(!r.all(buf.data(),k)){ ok=false; break; } DWORD w; if(!WriteFile(h,buf.data(),k,&w,0)||w!=k){ err=winErr(GetLastError()); break; } left-=k; done+=k; p.value=.94*done/total; }
      CloseHandle(h); }
    if(ok&&err.empty()&&!cancelled){ char x; r.read(&x,1); ok=r.end&&r.ok; } // дочитать до контрольной суммы
    if(!ok&&err.empty()&&!cancelled) err=L"Файл установщика повреждён. Скачай его ещё раз."; }
  CloseHandle(self);
  if(cancelled){ undo(); Result r; r.cancelled=true; return r; } if(!err.empty()){ undo(); return fail(err); }
  // Деинсталлятор: этот же файл без данных браузера, и список того, что поставили
  { HANDLE a=CreateFileW(selfPath().c_str(),GENERIC_READ,FILE_SHARE_READ,0,OPEN_EXISTING,0,0),b=CreateFileW((stage+L"\\uninstall.exe").c_str(),GENERIC_WRITE,0,0,CREATE_ALWAYS,0,0); vector<uint8_t> s(ft.offset); DWORD n=0,w=0; bool ok=ReadFile(a,s.data(),s.size(),&n,0)&&n==s.size()&&WriteFile(b,s.data(),n,&w,0)&&w==n; CloseHandle(a); CloseHandle(b);
    string list; for(auto&f:files) list+=utf8(f.path)+"\n"; list+="uninstall.exe\nuninstall.dat\n"; HANDLE c=CreateFileW((stage+L"\\uninstall.dat").c_str(),GENERIC_WRITE,0,0,CREATE_ALWAYS,0,0); ok=ok&&WriteFile(c,list.data(),list.size(),&w,0)&&w==list.size(); CloseHandle(c);
    if(!ok){ undo(); return fail(L"Не удалось записать файлы. Проверь место на диске."); } files.push_back({L"uninstall.exe",0}); files.push_back({L"uninstall.dat",0}); }
  // Замена: старое в запас, новое на место; при любой ошибке всё возвращается
  if(p.cancel){ undo(); Result r; r.cancelled=true; return r; }
  p.committing=true; rmTree(bak); mkdirs(bak); size_t i=0; bool ok=true; vector<char> had(files.size()); DWORD e=0;
  for(;i<files.size();i++){ wstring d=dir+L"\\"+files[i].path,n=stage+L"\\"+files[i].path,b=bak+L"\\"+files[i].path; mkdirs(dirOf(d)); mkdirs(dirOf(b));
    if(exists(d)){ if(!retry([&]{return MoveFileExW(d.c_str(),b.c_str(),0);})){ e=GetLastError(); ok=false; break; } had[i]=1; }
    if(!retry([&]{return MoveFileExW(n.c_str(),d.c_str(),0);})){ e=GetLastError(); if(had[i]) MoveFileExW(b.c_str(),d.c_str(),0); ok=false; break; }
    p.value=.94+.05*(i+1)/files.size(); }
  if(!ok){ bool back=true; while(i--){ wstring d=dir+L"\\"+files[i].path,b=bak+L"\\"+files[i].path; retry([&]{return DeleteFileW(d.c_str());}); if(had[i]) back&=retry([&]{return MoveFileExW(b.c_str(),d.c_str(),0);}); }
    if(back) rmTree(bak); undo(); return fail((e==ERROR_SHARING_VIOLATION||e==ERROR_ACCESS_DENIED?wstring(L"Файлы браузера заняты другой программой. "):winErr(e)+L" ")+(back?L"Прежняя версия осталась как была.":L"Старые файлы лежат в папке .md3-setup-old.")); }
  rmTree(stage); rmTree(bak);
  makeLink(menuLnk(),dir); if(o.desktop) makeLink(deskLnk(),dir); else dropLink(deskLnk(),dir);
  wstring exe=dir+EXE,un=dir+L"\\uninstall.exe",q=L"\"",ic=exe+L",0",cap=wstring(CLIENT)+L"\\Capabilities";
  ok=regSet(UNINST,L"DisplayName",APP_TITLE)&&regSet(UNINST,L"DisplayVersion",APP_VERSION)&&regSet(UNINST,L"DisplayIcon",ic)&&regSet(UNINST,L"InstallLocation",dir)&&regSet(UNINST,L"UninstallString",q+un+q)&&regSet(UNINST,L"QuietUninstallString",q+un+L"\" /S");
  regNum(UNINST,L"EstimatedSize",total>>10); regNum(UNINST,L"NoModify",1); regNum(UNINST,L"NoRepair",1);
  regSet(CLS,0,L"MD3 Браузер: ссылка"); regSet(CLS,L"URL Protocol",L""); regSet(wstring(CLS)+L"\\DefaultIcon",0,ic); regSet(wstring(CLS)+L"\\shell\\open\\command",0,q+exe+L"\" \"%1\"");
  regSet(CLIENT,0,APP_TITLE); regSet(wstring(CLIENT)+L"\\DefaultIcon",0,ic); regSet(wstring(CLIENT)+L"\\shell\\open\\command",0,q+exe+q);
  regSet(cap,L"ApplicationName",APP_TITLE); regSet(cap,L"ApplicationDescription",L"Браузер в стиле Material 3"); regSet(cap,L"ApplicationIcon",ic); regSet(cap+L"\\URLAssociations",L"http",L"MD3Browser.Url"); regSet(cap+L"\\URLAssociations",L"https",L"MD3Browser.Url"); regSet(REGAPPS,L"MD3Browser",cap);
  SHChangeNotify(SHCNE_ASSOCCHANGED,0,0,0); p.value=1; if(!ok) return fail(L"Браузер скопирован, но Windows не дала записать его в список программ."); Result r; r.ok=true; return r; }

Result uninstall(const wstring& dir0,bool purge,Progress& p){ wstring dir=dir0; trimSlash(dir); SetCurrentDirectoryW(folder(FOLDERID_Windows).c_str());
  string s; HANDLE h=CreateFileW((dir+L"\\uninstall.dat").c_str(),GENERIC_READ,FILE_SHARE_READ,0,OPEN_EXISTING,0,0); if(h==INVALID_HANDLE_VALUE) return fail(L"Не нашёл установленный браузер в этой папке.");
  s.resize(GetFileSize(h,0)); DWORD n; ReadFile(h,s.data(),s.size(),&n,0); CloseHandle(h);
  vector<wstring> files; std::set<wstring> dirs; for(size_t a=0,b;(b=s.find('\n',a))!=string::npos;a=b+1){ wstring f=utf16(s.substr(a,b-a)); if(f.empty()||f.find(L"..")!=wstring::npos||f.find(L':')!=wstring::npos) continue; files.push_back(f); for(size_t k=f.find(L'\\');k!=wstring::npos;k=f.find(L'\\',k+1)) dirs.insert(f.substr(0,k)); }
  p.committing=true; size_t i=0;
  // uninstall.dat последним: если что-то занято, удаление можно повторить
  for(auto&f:files){ wstring t=dir+L"\\"+f; SetFileAttributesW(t.c_str(),FILE_ATTRIBUTE_NORMAL); if(!retry([&]{return DeleteFileW(t.c_str())||!exists(t);},f==L"uninstall.exe"?60:30)) return fail(L"Файл "+baseOf(f)+L" занят другой программой. Закрой её и повтори."); p.value=.9*++i/files.size(); }
  for(auto d=dirs.rbegin();d!=dirs.rend();++d) RemoveDirectoryW((dir+L"\\"+*d).c_str());
  retry([&]{return RemoveDirectoryW(dir.c_str())||GetLastError()==ERROR_DIR_NOT_EMPTY||!exists(dir);},10);
  dropLink(menuLnk(),dir); dropLink(deskLnk(),dir);
  wstring reg=regGet(UNINST,L"InstallLocation"); if(same(reg,dir)){ RegDeleteTreeW(HKEY_CURRENT_USER,UNINST); RegDeleteTreeW(HKEY_CURRENT_USER,CLS); RegDeleteTreeW(HKEY_CURRENT_USER,CLIENT); RegDeleteKeyValueW(HKEY_CURRENT_USER,REGAPPS,L"MD3Browser"); SHChangeNotify(SHCNE_ASSOCCHANGED,0,0,0); }
  Result r; r.ok=true; r.leftovers=exists(dir); if(purge){ wstring d=folder(FOLDERID_RoamingAppData)+L"\\MD3Browser"; if(exists(d)&&!rmTree(d)){ r.ok=false; r.error=L"Браузер удалён, но часть личных данных занята: "+d; } } p.value=1; return r; }

static bool run(const wstring& cmd,const wstring& cwd,DWORD flags=0){ STARTUPINFOW si{sizeof si}; PROCESS_INFORMATION pi; wstring c=cmd; if(!CreateProcessW(0,c.data(),0,0,0,flags,0,cwd.empty()?0:cwd.c_str(),&si,&pi)) return false; AllowSetForegroundWindow(pi.dwProcessId); CloseHandle(pi.hThread); CloseHandle(pi.hProcess); return true; }
bool relaunchFromTemp(const wstring& args){ wchar_t t[MAX_PATH+1]; GetTempPathW(MAX_PATH,t); wstring to=wstring(t)+L"MD3Uninstall-"+std::to_wstring(GetTickCount64())+L".exe"; if(!CopyFileW(selfPath().c_str(),to.c_str(),TRUE)) return false; return run(L"\""+to+L"\" /from \""+dirOf(selfPath())+L"\" "+args,t); }
void deleteSelfLater(){ wchar_t c[MAX_PATH]; GetSystemDirectoryW(c,MAX_PATH); run(L"\""+wstring(c)+L"\\cmd.exe\" /d /c ping -n 3 127.0.0.1 >nul & del \""+selfPath()+L"\"",c,CREATE_NO_WINDOW); }
bool launchBrowser(const wstring& dir){ return run(L"\""+dir+EXE+L"\"",dir); }
void openDefaultApps(){ ShellExecuteW(0,L"open",L"ms-settings:defaultapps?registeredAppUser=MD3Browser",0,0,SW_SHOWNORMAL); }
