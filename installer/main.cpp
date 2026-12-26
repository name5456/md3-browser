// Окно установщика и деинсталлятора MD3 Браузера: рисование и анимации на GDI+.
#include "engine.h"
#include <windowsx.h>
#include <objidl.h>
#include <gdiplus.h>
#include <dwmapi.h>
#include <shlobj.h>
#include <vector>
#include <map>
#include "color.h"
using namespace Gdiplus; using std::vector;

static const int W=760,H=480; static const UINT WM_DONE=WM_APP+1; static const wchar_t* CLASS=L"MD3BrowserSetup";
enum Page { Welcome, Settings, Running, Working, Done, Fail };
static HWND wnd; static double S=1; static unsigned pal[NRoles]; static bool dark, motion=true, uninst, wantExit, kbd;
static Page page=Welcome, prev=Welcome; static double tr=1; static int dir=1;
static Installed old; static Options opt; static Progress prog; static Result res; static wstring unDir, note; static bool purge, broken;
static double now(){ static LARGE_INTEGER f,s; static bool i=(QueryPerformanceFrequency(&f),QueryPerformanceCounter(&s),true); (void)i; LARGE_INTEGER t; QueryPerformanceCounter(&t); return double(t.QuadPart-s.QuadPart)/f.QuadPart; }

struct Spring { double x=0,v=0,t=0; void step(double dt,double k=420,double z=.72){ if(!motion){ x=t; v=0; return; } double c=2*z*sqrt(k); for(int i=0;i<4;i++){ double h=dt/4; v+=(k*(t-x)-c*v)*h; x+=v*h; } if(rest()){ x=t; v=0; } } bool rest()const{ return fabs(t-x)<.0005&&fabs(v)<.005; } };
struct Ctl { Spring hover,press; double rip=9,rx=0,ry=0; }; static std::map<int,Ctl> ctl;
struct Hit { int id; RectF r; }; static vector<Hit> hits, lastHits;
static float mx=-1,my=-1; static int down=0,clicked=0,focusId=0,defaultId=0; static double dt=0; static bool busy;
static double alpha=1; static float dx=0; static bool live=true;
static Spring needle, bar, amp, scaleS, tick, coef[6]; static const int cn[6]={9,4,8,12,5,3}; static const double ca[6]={.055,.13,.085,.05,.06,.09}; static int shape=0; static double rot=0,rotV=.12,phase=0,nextShape=0;

static PrivateFontCollection* pfc; static FontFamily *fR,*fM; static Graphics* g;
static Color col(int role,double a=1){ unsigned c=pal[role]; return Color((BYTE)std::clamp(255*a*alpha,0.0,255.0),c>>16,c>>8,c); }
static void rr(GraphicsPath&p,RectF r,float q){ q=std::min(q,std::min(r.Width,r.Height)/2); if(q<.5f){ p.AddRectangle(r); return; } float d=q*2; p.AddArc(r.X,r.Y,d,d,180,90); p.AddArc(r.GetRight()-d,r.Y,d,d,270,90); p.AddArc(r.GetRight()-d,r.GetBottom()-d,d,d,0,90); p.AddArc(r.X,r.GetBottom()-d,d,d,90,90); p.CloseFigure(); }
static void fillR(RectF r,float q,Color c){ GraphicsPath p; rr(p,r,q); SolidBrush b(c); g->FillPath(&b,&p); }
enum { L=0,C=1,Mid=2,OneLine=4 };
static float text(const wstring& s,RectF r,float size,bool med,Color c,int f=0){ Font font(med?fM:fR,size,FontStyleRegular,UnitPixel); StringFormat sf(StringFormat::GenericTypographic()); sf.SetFormatFlags(f&OneLine?StringFormatFlagsNoWrap:0); if(f&OneLine) sf.SetTrimming(StringTrimmingEllipsisPath); if(f&C) sf.SetAlignment(StringAlignmentCenter); if(f&Mid) sf.SetLineAlignment(StringAlignmentCenter);
  RectF b; g->MeasureString(s.c_str(),-1,&font,RectF(r.X,r.Y,r.Width,r.Height),&sf,&b); if(c.GetA()){ SolidBrush br(c); g->DrawString(s.c_str(),-1,&font,r,&sf,&br); } return b.Height; }
static float textW(const wstring&s,float size,bool med){ Font f(med?fM:fR,size,FontStyleRegular,UnitPixel); RectF b; StringFormat sf(StringFormat::GenericTypographic()); g->MeasureString(s.c_str(),-1,&f,PointF(0,0),&sf,&b); return b.Width; }
// Длинный путь: начало и конец видны, середина под многоточием
static wstring fit(const wstring&p,float size,float w){ if(textW(p,size,false)<=w) return p; size_t a=p.find(L'\\'); if(a==wstring::npos) return p; for(size_t k=p.find(L'\\',a+1);k!=wstring::npos;k=p.find(L'\\',k+1)){ wstring s=p.substr(0,a+1)+L"…"+p.substr(k); if(textW(s,size,false)<=w) return s; } return L"…"+p.substr(p.size()-std::min<size_t>(p.size(),20)); }
static bool in(const RectF&r){ return mx>=r.X&&mx<r.GetRight()&&my>=r.Y&&my<r.GetBottom(); }

// Общая часть всех кнопок: наведение, нажатие, волна, фокус. Возвращает true по щелчку
static bool touch(int id,RectF r,Ctl*& c){ c=&ctl[id]; if(live) hits.push_back({id,r}); bool over=live&&in(r)&&(!down||down==id); c->hover.t=over; c->press.t=down==id&&live; c->hover.step(dt,900,1); c->press.step(dt,900,.7); c->rip+=dt; if(!c->hover.rest()||!c->press.rest()||c->rip<.6) busy=true; if(live&&clicked==id){ clicked=0; return true; } return false; }
static void state(Ctl*c,RectF r,float q,Color ink){ auto a=[&](double k){ return Color((BYTE)(ink.GetA()*k),ink.GetR(),ink.GetG(),ink.GetB()); }; if(c->hover.x>.01) fillR(r,q,a(.08*std::min(1.0,c->hover.x)));
  if(motion&&c->rip<.55){ GraphicsPath p; rr(p,r,q); Region rg; g->GetClip(&rg); g->SetClip(&p,CombineModeIntersect); double t=c->rip/.55,e=1-pow(1-t,3),R=e*(r.Width+r.Height); SolidBrush b(a(.14*(1-t))); g->FillEllipse(&b,RectF(c->rx+dx-R,c->ry-R,2*R,2*R)); g->SetClip(&rg); } }
static void ring(int id,RectF r,float q){ if(kbd&&focusId==id&&live){ r.Inflate(4,4); GraphicsPath p; rr(p,r,q+4); Pen n(col(Primary),2.5f); g->DrawPath(&n,&p); } }
enum Kind { Filled, Tonal, TextB, Danger };
static bool button(int id,float x,float y,const wstring& s,Kind k,float h=48,float* w=0,bool right=false){ float fs=h>50?16:14, pad=k==TextB?16:h>50?28:24, bw=textW(s,fs,true)+pad*2; if(w)*w=bw; if(right) x-=bw; RectF r(x,y,bw,h); Ctl*c; bool hit=touch(id,r,c); RectF v=r; v.Offset(dx,0); float q=(float)(h/2-(h/2-12)*std::clamp(c->press.x,0.0,1.2));
  Color ink=col(k==Filled?OnPrimary:k==Danger?OnError:k==Tonal?OnSecondaryC:Primary); if(k!=TextB) fillR(v,q,col(k==Filled?Primary:k==Danger?Error:SecondaryC)); state(c,v,q,ink); RectF tr2=v; tr2.X-=20; tr2.Width+=40; text(s,tr2,fs,true,ink,C|Mid|OneLine); ring(id,v,q); return hit; }
static bool toggle(int id,RectF r,const wstring&t,const wstring&sub,bool&on){ Ctl*c; bool hit=touch(id,r,c); if(hit) on=!on; static std::map<int,Spring> ss; if(!ss.count(id)) ss[id].x=on; Spring&s=ss[id]; s.t=on; s.step(dt,700,.75); if(!s.rest()) busy=true; RectF v=r; v.Offset(dx,0); fillR(v,20,col(SurfaceHigh)); state(c,v,20,col(OnSurface));
  float th=sub.empty()?0:20; text(t,RectF(v.X+20,v.Y+(v.Height-22-th)/2+1,v.Width-110,22),16,true,col(OnSurface),OneLine|Mid); if(th) text(sub,RectF(v.X+20,v.Y+(v.Height-22-th)/2+23,v.Width-110,20),13,false,col(OnSurfaceV),OneLine|Mid);
  double k=std::clamp(s.x,0.0,1.0); RectF tk(v.GetRight()-72,v.Y+v.Height/2-16,52,32); fillR(tk,16,col(SurfaceHighest)); { GraphicsPath p; RectF i=tk; i.Inflate(-1,-1); rr(p,i,15); Pen n(col(Outline,1-k),2); g->DrawPath(&n,&p); } fillR(tk,16,col(Primary,k)); double R=8+4*k+2*c->press.x, X=tk.X+16+20*s.x; SolidBrush a(col(Outline,1-k)),b(col(OnPrimary,k)); RectF e(X-R,tk.Y+16-R,2*R,2*R); g->FillEllipse(&a,e); g->FillEllipse(&b,e); ring(id,v,20); return hit; }
static bool winBtn(int id,float x,bool close){ RectF r(x,8,40,40); Ctl*c; bool hit=touch(id,r,c); state(c,r,20,col(OnSurface)); Pen p(col(OnSurfaceV),1.6f); p.SetStartCap(LineCapRound); p.SetEndCap(LineCapRound); float X=x+20,Y=28; if(close){ g->DrawLine(&p,X-5,Y-5,X+5,Y+5); g->DrawLine(&p,X-5,Y+5,X+5,Y-5); } else g->DrawLine(&p,X-6,Y,X+6,Y); ring(id,r,20); return hit; }

static void go(Page p){ if(p==page) return; prev=page; page=p; dir=(p==Welcome||(p==Settings&&prev==Running))?-1:1; tr=motion?0:1; focusId=0; down=0; }
static void setShape(int i){ shape=i; for(int k=0;k<6;k++) coef[k].t=k==i?ca[k]:0; }
static void work(){ prog.value=0; prog.cancel=false; prog.committing=false; bar=Spring(); nextShape=0; go(Working); CloseHandle(CreateThread(0,0,[](LPVOID)->DWORD{ CoInitializeEx(0,COINIT_APARTMENTTHREADED); res=uninst?uninstall(unDir,purge,prog):install(opt,prog); CoUninitialize(); PostMessageW(wnd,WM_DONE,0,0); return 0; },0,0,0)); }
static void start(){ if(browserRunning()) go(Running); else work(); }
static void quit(){ if(page==Working){ if(uninst||prog.committing) return; prog.cancel=true; wantExit=true; ShowWindow(wnd,SW_HIDE); } else DestroyWindow(wnd); }
static void pickDir(){ IFileOpenDialog*d=0; if(FAILED(CoCreateInstance(CLSID_FileOpenDialog,0,CLSCTX_INPROC_SERVER,IID_IFileOpenDialog,(void**)&d))) return; DWORD f; d->GetOptions(&f); d->SetOptions(f|FOS_PICKFOLDERS|FOS_FORCEFILESYSTEM); d->SetTitle(L"Куда установить браузер");
  if(SUCCEEDED(d->Show(wnd))){ IShellItem*i=0; PWSTR p=0; if(SUCCEEDED(d->GetResult(&i))){ if(SUCCEEDED(i->GetDisplayName(SIGDN_FILESYSPATH,&p))) opt.dir=chosenDir(p); CoTaskMemFree(p); i->Release(); } } d->Release(); }

static const float CX=332,CW=W-332-40; // правая колонка
static float head(const wstring&t,const wstring&s,float y){ y+=text(t,RectF(CX+dx,y,CW+20,120),34,false,col(OnSurface)); y+=12; if(!s.empty()) y+=text(s,RectF(CX+dx,y,CW,140),16,false,col(OnSurfaceV)); return y; }
static void drawPage(Page p){ const float by=H-40-56; float w=0;
  switch(p){
  case Welcome: if(uninst){ head(L"Удалить браузер?",L"MD3 Браузер исчезнет с компьютера вместе с ярлыками.",92); toggle(10,RectF(CX,232,CW,76),L"Удалить и мои данные",L"Закладки, историю, расширения",purge); if(live) defaultId=12; if(button(11,CX,by,L"Удалить",Danger,56,&w)) start(); if(button(12,CX+w+8,by+4,L"Оставить",TextB)) quit(); }
    else { bool up=old.found; bool sameV=up&&old.version==APP_VERSION; head(up?(sameV?L"Браузер уже стоит":L"Есть обновление"):L"MD3 Браузер",up?(sameV?L"Версию " APP_VERSION L" можно поставить заново. Вкладки, закладки и история останутся.":L"Поставим версию " APP_VERSION L" поверх старой. Вкладки, закладки и история останутся."):L"Инкогнито, расширения Chrome и плавные анимации. Права администратора не нужны.",132); if(live) defaultId=1; if(button(1,CX,by,up?(sameV?L"Переустановить":L"Обновить"):L"Установить",Filled,56,&w)) start(); if(button(2,CX+w+8,by+4,L"Настроить",TextB)) go(Settings); } break;
  case Settings: { head(L"Настройки",L"",76); RectF r(CX+dx,136,CW,76); fillR(r,20,col(SurfaceHigh)); text(old.found?L"Папка, где он стоит сейчас":L"Папка",RectF(r.X+20,r.Y+16,240,18),13,false,col(OnSurfaceV)); text(fit(opt.dir,14,CW-(old.found?40:150)),RectF(r.X+20,r.Y+38,CW-40,22),14,false,col(OnSurface),OneLine); if(!old.found&&button(3,CX+CW-8,136+14,L"Изменить",TextB,48,0,true)) pickDir();
    toggle(4,RectF(CX,224,CW,64),L"Ярлык на рабочем столе",L"",opt.desktop); if(live) defaultId=1; if(button(1,CX,by,old.found?L"Обновить":L"Установить",Filled,56,&w)) start(); if(button(5,CX+w+8,by+4,L"Назад",TextB)) go(Welcome); break; }
  case Running: head(L"Браузер открыт",uninst?L"Чтобы удалить его, нужно закрыть все окна. Вкладки инкогнито пропадут.":L"Чтобы продолжить, нужно закрыть все окна. Обычные вкладки вернутся, вкладки инкогнито пропадут.",132); if(live) defaultId=6; if(button(6,CX,by,L"Закрыть и продолжить",Filled,56,&w)){ if(closeBrowser()) work(); else { res=Result(); res.error=L"Не удалось закрыть браузер. Закрой его сам и повтори."; go(Fail); } } if(button(7,CX+w+8,by+4,L"Отмена",TextB)) go(Welcome); break;
  case Working: { double v=bar.x; wchar_t n[16]; swprintf(n,16,L"%d%%",(int)(std::clamp(v,0.0,1.0)*100+.5)); head(uninst?L"Удаляем":old.found?L"Обновляем":L"Устанавливаем",L"",92); text(n,RectF(CX+dx-3,140,CW,90),72,false,col(Primary));
    float x0=CX+dx+3,x1=CX+dx+CW-3,Y=252,xp=x0+(x1-x0)*(float)std::clamp(v,0.0,1.0); vector<PointF> pt; float A=(float)(5*amp.x); for(float x=x0;x<=xp+.01f;x+=2){ float e=std::min(1.f,std::min(x-x0,xp-x)/14); pt.push_back(PointF(x,Y+A*e*(float)sin((x-x0)/40*2*M_PI-phase))); } Pen t(col(SecondaryC),6),a(col(Primary),6); t.SetStartCap(LineCapRound); t.SetEndCap(LineCapRound); a.SetStartCap(LineCapRound); a.SetEndCap(LineCapRound); a.SetLineJoin(LineJoinRound);
    if(xp+12<x1) g->DrawLine(&t,xp+12,Y,x1,Y); if(pt.size()>1) g->DrawLines(&a,pt.data(),pt.size()); else { SolidBrush b(col(Primary)); g->FillEllipse(&b,RectF(x0-3,Y-3,6,6)); } SolidBrush dot(col(Primary)); g->FillEllipse(&dot,RectF(x1-2,Y-2,4,4));
    text(uninst?L"Убираем файлы и ярлыки":prog.committing?L"Ставим на место":L"Распаковываем файлы",RectF(CX+dx,272,CW,24),14,false,col(OnSurfaceV)); if(!uninst&&!prog.committing&&!prog.cancel&&button(8,CX-16,by+4,L"Отмена",TextB)) prog.cancel=true; break; }
  case Done: if(uninst){ head(L"Браузер удалён",(res.leftovers?wstring(L"В папке остались файлы, которые клал не установщик: ")+unDir+L". ":wstring())+(purge?L"Закладки и история тоже удалены.":L"Закладки и история сохранены: поставишь браузер снова, и они вернутся."),132); if(live) defaultId=13; if(button(13,CX,by,L"Закрыть",Filled,56)) quit(); }
    else { head(L"Готово",old.found?L"Версия " APP_VERSION L" стоит. Вкладки, закладки и история на месте.":L"Браузер установлен. Ярлык есть в меню «Пуск».",132); if(live) defaultId=9; if(button(9,CX,by,L"Открыть",Filled,56,&w)){ if(launchBrowser(opt.dir)) quit(); else { res.error=L"Браузер установлен, но не запустился. Возможно, его держит антивирус."; go(Fail); } } if(button(14,CX+w+12,by,L"Сделать основным",Tonal,56)) openDefaultApps(); } break;
  case Fail: head(L"Не получилось",res.error,132); if(broken){ if(live) defaultId=16; if(button(16,CX,by,L"Закрыть",Filled,56)) quit(); break; } if(live) defaultId=15; if(button(15,CX,by,L"Повторить",Filled,56,&w)) go(Welcome); if(button(16,CX+w+8,by+4,L"Закрыть",TextB)) quit(); break; } }

static void blob(double cx,double cy,double R,double a,Color c){ PointF p[300]; for(int i=0;i<300;i++){ double t=2*M_PI*i/300,r=1; for(int k=0;k<6;k++) r+=coef[k].x*cos(cn[k]*t); p[i]=PointF((float)(cx+R*r*cos(t+a)),(float)(cy+R*r*sin(t+a))); } SolidBrush b(c); g->FillPolygon(&b,p,300); }
static void left(){ alpha=1; RectF r(12,12,280,H-24); fillR(r,28,col(page==Fail?SurfaceHighest:PrimaryC)); GraphicsPath cl; rr(cl,r,28); double cx=152,cy=H/2.0,k=scaleS.x; Region rg; g->GetClip(&rg); g->SetClip(&cl); blob(cx,cy,178,-rot*.6,col(Primary,.09)); g->SetClip(&rg); blob(cx,cy,92*k,rot,col(Primary));
  // Компас со значка браузера в цветах темы: стрелка дрожит при работе
  double t=std::clamp(tick.x,0.0,1.0),q=k*(1-t)*.72; if(q>.02){ SolidBrush d(col(PrimaryC)),n(col(Primary)); auto disc=[&](double r,Brush&b){ g->FillEllipse(&b,RectF(cx-r,cy-r,2*r,2*r)); }; disc(76*q,d); double a=needle.x,c=cos(a)*q,s=sin(a)*q; PointF p[4]; const double v[4][2]={{46,-46},{16.5,16.5},{-46,46},{-16.5,-16.5}}; for(int i=0;i<4;i++) p[i]=PointF(cx+v[i][0]*c-v[i][1]*s,cy+v[i][0]*s+v[i][1]*c); g->FillPolygon(&n,p,4); disc(12*q,d); }
  if(t>.02){ PointF a(cx-32,cy+2),b(cx-10,cy+24),c(cx+34,cy-22); double l1=31,l2=64,d=t*(l1+l2); Pen p(col(OnPrimary),11); p.SetStartCap(LineCapRound); p.SetEndCap(LineCapRound); p.SetLineJoin(LineJoinRound); PointF q[3]={a,b,c}; int n=2; if(d<l1){ q[1]=PointF(a.X+(b.X-a.X)*d/l1,a.Y+(b.Y-a.Y)*d/l1); } else { double u=(d-l1)/l2; q[2]=PointF(b.X+(c.X-b.X)*u,b.Y+(c.Y-b.Y)*u); n=3; } g->DrawLines(&p,q,n); } }

static HDC mem; static HBITMAP dib; static Bitmap* surf; static int bw,bh;
static void frame(double d){ dt=std::min(d,.05); busy=false; RECT rc; GetClientRect(wnd,&rc); if(rc.right<1||rc.bottom<1) return;
  if(rc.right!=bw||rc.bottom!=bh||!surf){ delete surf; if(dib){ DeleteDC(mem); DeleteObject(dib); } bw=rc.right; bh=rc.bottom; BITMAPINFO bi={{sizeof(BITMAPINFOHEADER),bw,-bh,1,32,BI_RGB}}; void*bits; HDC s=GetDC(0); mem=CreateCompatibleDC(s); dib=CreateDIBSection(s,&bi,DIB_RGB_COLORS,&bits,0,0); ReleaseDC(0,s); SelectObject(mem,dib); surf=new Bitmap(bw,bh,bw*4,PixelFormat32bppPARGB,(BYTE*)bits); }
  bool act=GetForegroundWindow()==wnd&&!IsIconic(wnd);
  // Фигура слева: при работе меняет форму, иначе медленно крутится, пока окно активно
  double t=now(); if(page==Working){ if(t>nextShape){ setShape(motion?(shape+1)%6:0); if(nextShape>0) rotV=3.2; nextShape=t+.95; } bar.t=prog.value; amp.t=bar.x>.03&&bar.x<.97; phase+=dt*5; busy=true; } else { int w=page==Done?3:page==Fail?4:page==Running?1:page==Settings?2:0; if(shape!=w||coef[w].t!=ca[w]) setShape(w); amp.t=0; }
  needle.t=page==Working?bar.x*4*M_PI+.35*sin(t*3.1):page==Fail?1.57:0; needle.step(dt,90,.35); if(!needle.rest()) busy=true; scaleS.t=1; tick.t=page==Done; scaleS.step(dt,260,.55); tick.step(dt,150,.85); bar.step(dt,140,1); amp.step(dt,120,1); bool r=scaleS.rest()&&tick.rest()&&bar.rest()&&amp.rest(); for(auto&c:coef){ c.step(dt,220,.6); if(fabs(c.t-c.x)>.0005) r=false; } if(!r) busy=true;
  double base=page==Working?.5:.12; rotV+=(base-rotV)*std::min(1.0,dt*5); if(motion&&(act||page==Working)){ rot+=rotV*dt; busy=true; }
  if(tr<1){ tr=std::min(1.0,tr+dt/.42); busy=true; }
  Graphics gr(surf); g=&gr; gr.SetSmoothingMode(SmoothingModeAntiAlias); gr.SetPixelOffsetMode(PixelOffsetModeHalf); gr.SetTextRenderingHint(TextRenderingHintAntiAlias); gr.SetInterpolationMode(InterpolationModeBilinear); alpha=1; dx=0; gr.Clear(col(SurfaceC)); gr.ScaleTransform((float)S,(float)S);
  lastHits=hits; hits.clear(); left(); Page pg=page; double x=tr;
  if(x<1){ live=false; double o=std::min(1.0,x/.35); if(o<1){ alpha=1-o; dx=(float)(-dir*36*o*o); drawPage(prev); } double e=std::clamp((x-.2)/.8,0.0,1.0),q=1-pow(1-e,4); alpha=std::min(1.0,e*2); dx=(float)(dir*56*(1-q)); live=true; if(alpha>0) drawPage(pg); } else { live=true; drawPage(pg); }
  alpha=1; dx=0; live=true; if(winBtn(100,W-48-44,false)) ShowWindow(wnd,SW_MINIMIZE); if(!(page==Working&&(uninst||prog.committing))&&winBtn(101,W-48,true)) quit();
  clicked=0; if(IsWindow(wnd)){ HDC h=GetDC(wnd); BitBlt(h,0,0,bw,bh,mem,0,0,SRCCOPY); ReleaseDC(wnd,h); } }

static bool dirty=true; static ITaskbarList3* task;
static void theme(){ DWORD v=1,n=4; RegGetValueW(HKEY_CURRENT_USER,L"Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",L"AppsUseLightTheme",RRF_RT_REG_DWORD,0,&v,&n); dark=!v; unsigned seed=0x6750a4; n=4; if(!RegGetValueW(HKEY_CURRENT_USER,L"Software\\Microsoft\\Windows\\DWM",L"AccentColor",RRF_RT_REG_DWORD,0,&v,&n)) seed=(v&255)<<16|(v&0xff00)|(v>>16&255); makePalette(seed,dark,pal); BOOL a=TRUE; SystemParametersInfoW(SPI_GETCLIENTAREAANIMATION,0,&a,0); motion=a; if(wnd){ BOOL d=dark; DwmSetWindowAttribute(wnd,20,&d,4); } dirty=true; }
static int hitAt(){ int r=0; for(auto&h:hits) if(in(h.r)) r=h.id; return r; }
static void press(int id){ clicked=id; }
static LRESULT CALLBACK proc(HWND h,UINT m,WPARAM w,LPARAM l){ switch(m){
  case WM_NCCALCSIZE: if(w) return 0; break;
  case WM_NCACTIVATE: dirty=true; return DefWindowProcW(h,m,w,-1);
  case WM_NCHITTEST: { POINT p={GET_X_LPARAM(l),GET_Y_LPARAM(l)}; ScreenToClient(h,&p); for(auto&r:hits) if(r.r.Contains(PointF(p.x/S,p.y/S))) return HTCLIENT; return HTCAPTION; }
  case WM_NCRBUTTONUP: return 0;
  case WM_NCLBUTTONDBLCLK: return 0;
  case WM_MOUSEMOVE: { mx=GET_X_LPARAM(l)/S; my=GET_Y_LPARAM(l)/S; TRACKMOUSEEVENT t={sizeof t,TME_LEAVE,h,0}; TrackMouseEvent(&t); dirty=true; return 0; }
  case WM_NCMOUSEMOVE: case WM_MOUSELEAVE: if(GetCapture()!=h){ mx=my=-1; dirty=true; } break;
  case WM_LBUTTONDOWN: mx=GET_X_LPARAM(l)/S; my=GET_Y_LPARAM(l)/S; kbd=false; if((down=hitAt())){ SetCapture(h); auto&c=ctl[down]; c.rip=0; c.rx=mx; c.ry=my; } dirty=true; return 0;
  case WM_LBUTTONUP: { mx=GET_X_LPARAM(l)/S; my=GET_Y_LPARAM(l)/S; int d=down; down=0; ReleaseCapture(); if(d&&hitAt()==d) press(d); dirty=true; return 0; }
  case WM_CAPTURECHANGED: down=0; dirty=true; return 0;
  case WM_KEYDOWN: if(w==VK_TAB&&!hits.empty()){ int n=hits.size(),i=-1; for(int k=0;k<n;k++) if(hits[k].id==focusId) i=k; bool back=GetKeyState(VK_SHIFT)<0; i=i<0?(back?n-1:0):(i+(back?n-1:1))%n; focusId=hits[i].id; kbd=true; }
    else if((w==VK_RETURN||w==VK_SPACE)&&!(l&(1<<30))){ int id=focusId; bool ok=false; for(auto&x:hits) ok|=x.id==id; if(!ok&&w==VK_RETURN) id=defaultId; if(id){ for(auto&x:hits) if(x.id==id){ auto&c=ctl[id]; c.rip=0; c.rx=x.r.X+x.r.Width/2; c.ry=x.r.Y+x.r.Height/2; press(id); } } }
    else if(w==VK_ESCAPE){ if(page==Settings||page==Running) go(Welcome); else if(page==Working){ if(!uninst&&!prog.committing) prog.cancel=true; } else quit(); } dirty=true; return 0;
  case WM_SETTINGCHANGE: case WM_DWMCOLORIZATIONCOLORCHANGED: theme(); return 0;
  case WM_DPICHANGED: { S=LOWORD(w)/96.0; auto r=(RECT*)l; SetWindowPos(h,0,r->left,r->top,(int)lround(W*S),(int)lround(H*S),SWP_NOZORDER|SWP_NOACTIVATE); dirty=true; return 0; }
  case WM_ERASEBKGND: return 1;
  case WM_PAINT: ValidateRect(h,0); dirty=true; return 0;
  case WM_DONE: if(task) task->SetProgressState(h,TBPF_NOPROGRESS); if(wantExit){ DestroyWindow(h); return 0; } if(res.cancelled) go(Welcome); else { go(res.ok?Done:Fail); if(GetForegroundWindow()!=h){ FLASHWINFO f={sizeof f,h,FLASHW_ALL|FLASHW_TIMERNOFG,3,0}; FlashWindowEx(&f); } } dirty=true; return 0;
  case WM_CLOSE: quit(); return 0;
  case WM_QUERYENDSESSION: return !prog.committing||page!=Working;
  case WM_DESTROY: PostQuitMessage(0); return 0; }
  return DefWindowProcW(h,m,w,l); }

static void* resData(int id,DWORD& n){ HRSRC r=FindResourceW(0,MAKEINTRESOURCEW(id),RT_RCDATA); n=SizeofResource(0,r); return LockResource(LoadResource(0,r)); }
int WINAPI wWinMain(HINSTANCE hi,HINSTANCE,PWSTR,int){
  SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32); // не подхватывать чужие dll из папки загрузок
  CoInitializeEx(0,COINIT_APARTMENTTHREADED); int ac; LPWSTR*av=CommandLineToArgvW(GetCommandLineW(),&ac); bool silent=false; wstring from; for(int i=1;i<ac;i++){ wstring a=av[i]; if(!_wcsicmp(av[i],L"/S")) silent=true; else if(a==L"/from"&&i+1<ac) from=av[++i]; else if(a==L"/purge") purge=true; else if(a.substr(0,3)==L"/D=") opt.dir=a.substr(3); }
  bool damaged; bool pay=hasPayload(damaged); uninst=!pay&&!damaged;
  if(uninst&&from.empty()) return relaunchFromTemp(wstring(silent?L"/S ":L"")+(purge?L"/purge":L""))?0:2;
  old=findInstalled(); if(uninst) unDir=from; else { if(opt.dir.empty()) opt.dir=old.found?old.dir:defaultDir(); if(old.found&&_wcsicmp(opt.dir.c_str(),old.dir.c_str())) old.found=false; if(old.found) opt.desktop=hasDesktopShortcut(); }
  if(silent){ if(browserRunning()&&!closeBrowser()) return 3; res=uninst?uninstall(unDir,purge,prog):install(opt,prog); if(uninst) deleteSelfLater(); return res.ok?0:1; }
  HANDLE mx1=CreateMutexW(0,0,uninst?L"MD3BrowserUninstall":L"MD3BrowserSetup"); if(GetLastError()==ERROR_ALREADY_EXISTS){ if(HWND o=FindWindowW(CLASS,0)){ ShowWindow(o,SW_RESTORE); SetForegroundWindow(o); } if(uninst) deleteSelfLater(); return 0; } (void)mx1;
  ULONG_PTR tok; GdiplusStartupInput si; GdiplusStartup(&tok,&si,0); DWORD n; void*p; pfc=new PrivateFontCollection; p=resData(10,n); pfc->AddMemoryFont(p,n); p=resData(11,n); pfc->AddMemoryFont(p,n); auto fam=[&](const wchar_t*s){ auto f=new FontFamily(s,pfc); return f->IsAvailable()?f:new FontFamily(L"Segoe UI"); }; fR=fam(L"Roboto"); fM=fam(L"Roboto Medium");
  if(damaged){ broken=true; page=prev=Fail; res.error=L"Файл установщика скачался не полностью. Скачай его ещё раз."; }
  theme(); setShape(0); for(int i=0;i<6;i++) coef[i].x=0; if(!motion) scaleS.x=1; else scaleS.x=.4;
  WNDCLASSEXW wc={sizeof wc}; wc.lpfnWndProc=proc; wc.hInstance=hi; wc.lpszClassName=CLASS; wc.hCursor=LoadCursor(0,IDC_ARROW); wc.hIcon=LoadIconW(hi,MAKEINTRESOURCEW(1)); wc.hIconSm=(HICON)LoadImageW(hi,MAKEINTRESOURCEW(1),IMAGE_ICON,GetSystemMetrics(SM_CXSMICON),GetSystemMetrics(SM_CYSMICON),0); RegisterClassExW(&wc);
  POINT cp; GetCursorPos(&cp); HMONITOR mo=MonitorFromPoint(cp,MONITOR_DEFAULTTOPRIMARY); MONITORINFO mi={sizeof mi}; GetMonitorInfoW(mo,&mi); RECT a=mi.rcWork;
  wnd=CreateWindowExW(0,CLASS,uninst?L"Удаление MD3 Браузера":L"Установка MD3 Браузера",WS_OVERLAPPED|WS_CAPTION|WS_SYSMENU|WS_MINIMIZEBOX,a.left,a.top,W,H,0,0,hi,0); S=GetDpiForWindow(wnd)/96.0; int ww=(int)lround(W*S),hh=(int)lround(H*S);
  MARGINS mg={0,0,0,1}; DwmExtendFrameIntoClientArea(wnd,&mg); DWORD round=2; DwmSetWindowAttribute(wnd,33,&round,4); BOOL dk=dark; DwmSetWindowAttribute(wnd,20,&dk,4); SetWindowPos(wnd,0,a.left+(a.right-a.left-ww)/2,a.top+(a.bottom-a.top-hh)/2,ww,hh,SWP_NOZORDER|SWP_FRAMECHANGED); frame(0); ShowWindow(wnd,SW_SHOW); SetForegroundWindow(wnd);
  CoCreateInstance(CLSID_TaskbarList,0,CLSCTX_INPROC_SERVER,IID_ITaskbarList3,(void**)&task); if(task) task->HrInit();
  double last=now(); MSG m; for(;;){ bool q=false; while(PeekMessageW(&m,0,0,0,PM_REMOVE)){ if(m.message==WM_QUIT){ q=true; break; } TranslateMessage(&m); DispatchMessageW(&m); } if(q) break;
    if((busy||dirty)&&IsWindowVisible(wnd)&&!IsIconic(wnd)){ double t=now(); dirty=false; frame(busy?t-last:std::min(t-last,.016)); last=t; if(task&&page==Working) task->SetProgressValue(wnd,(ULONGLONG)(bar.x*1000),1000); BOOL comp=FALSE; DwmIsCompositionEnabled(&comp); if(comp) DwmFlush(); double left=1/60.0-(now()-t); if(left>.001&&!comp) Sleep((DWORD)(left*1000)); else if(now()-t<.004) Sleep(4); }
    else { MsgWaitForMultipleObjects(0,0,FALSE,250,QS_ALLINPUT); last=now()-.016; } }
  if(uninst) deleteSelfLater(); ExitProcess(0); }
