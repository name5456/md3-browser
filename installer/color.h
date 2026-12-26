// Палитра Material 3 (SchemeTonalSpot) из одного цвета, как в самом браузере.
#pragma once
#include <cmath>
#include <algorithm>
namespace hct {
inline double lin(double c){ c/=255; return 100*(c<=0.040449936?c/12.92:pow((c+0.055)/1.055,2.4)); }
inline int delin(double l){ l/=100; double c=l<=0.0031308?l*12.92:1.055*pow(l,1/2.4)-0.055; return std::clamp((int)lround(c*255),0,255); }
struct VC { double aw,n=0.2,nbb,ncb,c=0.69,nc=1,fl,z,rgbD[3]; };
inline void toCone(const double x[3],double o[3]){
  o[0]=.401288*x[0]+.650173*x[1]-.051461*x[2]; o[1]=-.250268*x[0]+1.204414*x[1]+.045854*x[2]; o[2]=-.002079*x[0]+.048952*x[1]+.953127*x[2]; }
inline double yOf(double L){ double f=(L+16)/116; return 100*(f*f*f>216.0/24389?f*f*f:(116*f-16)/(24389.0/27)); }
inline const VC& vc(){ static VC v=[]{ VC v; const double w[3]={95.047,100,108.883}; double r[3]; toCone(w,r);
  double la=200/M_PI*yOf(50)/100, k=1/(5*la+1), k4=k*k*k*k; v.fl=k4*la+.1*(1-k4)*(1-k4)*cbrt(5*la);
  double d=std::clamp(1-(1/3.6)*exp((-la-42)/92),0.0,1.0);
  v.n=yOf(50)/100; v.z=1.48+sqrt(v.n); v.nbb=v.ncb=.725/pow(v.n,.2); double a[3];
  for(int i=0;i<3;i++){ v.rgbD[i]=d*(100/r[i])+1-d; double f=pow(v.fl*v.rgbD[i]*r[i]/100,.42); a[i]=400*f/(f+27.13); }
  v.aw=(2*a[0]+a[1]+.05*a[2])*v.nbb; return v; }(); return v; }
inline double hueOf(unsigned rgb){ const VC&v=vc(); double r=lin(rgb>>16&255),g=lin(rgb>>8&255),b=lin(rgb&255);
  double x[3]={.41233895*r+.35762064*g+.18051042*b,.2126*r+.7152*g+.0722*b,.01932141*r+.11916382*g+.95034478*b},c[3],a[3]; toCone(x,c);
  for(int i=0;i<3;i++){ double d=v.rgbD[i]*c[i],f=pow(v.fl*fabs(d)/100,.42); a[i]=(d<0?-1:1)*400*f/(f+27.13); }
  double h=atan2((a[0]+a[1]-2*a[2])/9,(11*a[0]-12*a[1]+a[2])/11)*180/M_PI; return h<0?h+360:h; }
// Цвет (h, c, J) -> линейный sRGB; возвращает Y
inline double inv(double h,double c,double J,double out[3]){ const VC&v=vc();
  double al=(c==0||J==0)?0:c/sqrt(J/100), t=pow(al/pow(1.64-pow(.29,v.n),.73),1/.9), hr=h*M_PI/180;
  double e=.25*(cos(hr+2)+3.8), ac=v.aw*pow(J/100,1/v.c/v.z), p1=e*(50000.0/13)*v.nc*v.ncb, p2=ac/v.nbb;
  double s=sin(hr),k=cos(hr),g=23*(p2+.305)*t/(23*p1+11*t*k+108*t*s),A=g*k,B=g*s;
  double a[3]={(460*p2+451*A+288*B)/1403,(460*p2-891*A-261*B)/1403,(460*p2-220*A-6300*B)/1403},q[3];
  for(int i=0;i<3;i++){ double b=std::max(0.0,27.13*fabs(a[i])/(400-fabs(a[i]))); q[i]=(a[i]<0?-1:1)*100/v.fl*pow(b,1/.42)/v.rgbD[i]; }
  double X=1.86206786*q[0]-1.01125463*q[1]+.14918677*q[2],Y=.38752654*q[0]+.62144744*q[1]-.00897398*q[2],Z=-.01584150*q[0]-.03412294*q[1]+1.04996444*q[2];
  out[0]=3.2413774792388685*X-1.5376652402851851*Y-.49885366846268053*Z; out[1]=-.9691452513005321*X+1.8758853451067872*Y+.04156585616912061*Z; out[2]=.05562093689691305*X-.20395524564742123*Y+1.0571799111220335*Z;
  return Y; }
inline unsigned solve(double h,double c,double T){ double y=yOf(T),o[3]; if(T>=99.99)return 0xffffff;
  auto at=[&](double ch){ double lo=0,hi=100; for(int i=0;i<40;i++){ double m=(lo+hi)/2; (inv(h,ch,m,o)<y?lo:hi)=m; }
    for(double v:o) if(v<-.02||v>100.02) return false; return true; };
  if(!at(c)){ double lo=0,hi=c; for(int i=0;i<24;i++){ double m=(lo+hi)/2; (at(m)?lo:hi)=m; } at(lo); }
  return delin(o[0])<<16|delin(o[1])<<8|delin(o[2]); }
}
enum Role { Primary,OnPrimary,PrimaryC,OnPrimaryC,SecondaryC,OnSecondaryC,TertiaryC,Surface,OnSurface,OnSurfaceV,SurfaceLow,SurfaceC,SurfaceHigh,SurfaceHighest,Outline,OutlineV,Error,OnError,NRoles };
inline void makePalette(unsigned seed,bool dark,unsigned out[NRoles]){
  double h=hct::hueOf(seed);
  struct R{int p;double l,d;}; static const R r[NRoles]={{0,40,80},{0,100,20},{0,90,30},{0,30,90},{1,90,30},{1,30,90},{2,90,30},{3,98,6},{3,10,90},{4,30,80},{3,96,10},{3,94,12},{3,92,17},{3,90,22},{4,50,60},{4,80,30},{5,40,80},{5,100,20}};
  const double H[6]={h,h,fmod(h+60,360),h,h,25},C[6]={36,16,24,6,8,84};
  for(int i=0;i<NRoles;i++) out[i]=hct::solve(H[r[i].p],C[r[i].p],dark?r[i].d:r[i].l);
}
