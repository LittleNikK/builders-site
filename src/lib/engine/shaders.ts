export const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

export const PLANET_V = `varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec2 vUv;
void main(){vUv=uv;vP=normalize(vec3(-position.z,position.y,position.x));vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*wp;}`;

export const PLANET_F = `uniform float uTime;uniform vec3 uCenters[7];uniform vec3 uColors[7];uniform float uState[7];uniform float uHover;uniform float uSel;uniform vec3 uLight;
uniform sampler2D uNight;uniform sampler2D uDay;uniform sampler2D uSpec;uniform sampler2D uBRC;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec2 vUv;
void main(){
  vec3 p=normalize(vP);
  float d1=9.0,d2=9.0;vec3 hue=vec3(0.0);float st=0.0;float idf=-1.0;
  for(int i=0;i<7;i++){float d=1.0-dot(p,uCenters[i]);if(d<d1){d2=d1;d1=d;hue=uColors[i];st=uState[i];idf=float(i);}else if(d<d2){d2=d;}}
  float ocean=smoothstep(0.35,0.65,texture2D(uSpec,vUv).r);
  vec3 brc=texture2D(uBRC,vUv).rgb;
  vec3 night=texture2D(uNight,vUv).rgb;
  vec3 halo=texture2D(uNight,vUv,4.0).rgb;
  vec3 day=texture2D(uDay,vUv).rgb;
  vec3 N=normalize(vN);
  vec3 dpx=dFdx(vW),dpy=dFdy(vW);float hx=dFdx(brc.r),hy=dFdy(brc.r);
  vec3 R1=cross(dpy,N),R2=cross(N,dpx);float det=dot(dpx,R1);vec3 grad=sign(det)*(hx*R1+hy*R2);
  vec3 Nb=normalize(abs(det)*N-grad*0.9*(1.0-ocean));
  vec3 V=normalize(cameraPosition-vW);vec3 L=normalize(uLight);
  float ndl=max(dot(Nb,L),0.0);float ndv=max(dot(N,V),0.0);
  float dayK=smoothstep(-0.15,0.5,dot(N,L));
  vec3 sea=mix(vec3(0.0015,0.005,0.016),vec3(0.01,0.05,0.13),dayK);
  vec3 land=mix(vec3(0.012,0.022,0.045)+day*vec3(0.035,0.055,0.1), day*vec3(0.22,0.28,0.4), dayK*0.55);
  vec3 base=mix(land*(0.55+0.7*ndl),sea*(0.7+0.5*ndl),ocean);
  float act=(st>0.5&&st<1.5)?1.0:0.0;float dn=st>1.5?1.0:0.0;
  float fall=1.0-smoothstep(0.0,0.55,d1);
  float rr=abs(fract(d1*9.0-uTime*0.35)-0.5);
  float ring=(1.0-smoothstep(0.0,0.05,rr))*(1.0-smoothstep(0.0,0.3,d1));
  vec3 tint=hue*(act*(0.006*fall+0.16*ring)+dn*0.014*fall)*ocean;
  float ew=fwidth(d2-d1);float edge=1.0-smoothstep(0.0,ew*1.5,d2-d1);
  tint+=vec3(0.3,0.5,0.95)*edge*0.1*ocean;
  float isSel=1.0-step(0.5,abs(idf-uSel));float isHov=1.0-step(0.5,abs(idf-uHover));
  tint+=hue*isSel*0.008*ocean*fall+vec3(0.004,0.008,0.016)*isHov*ocean;
  float nl=dot(night,vec3(0.35,0.5,0.15));float hl=dot(halo,vec3(0.35,0.5,0.15));
  float lightMask=(1.0-ocean*0.95)*(1.0-dayK*0.7);
  vec3 lights=(vec3(1.0,0.72,0.38)*pow(nl,1.25)*5.5+vec3(1.0,0.55,0.2)*hl*2.2)*lightMask;
  float rough=mix(0.55,0.2,ocean);vec3 H=normalize(L+V);
  vec3 spec=vec3(0.55,0.7,1.0)*pow(max(dot(N,H),0.0),mix(30.0,220.0,ocean))*(0.05+0.5*ocean)*dayK;
  float cl=brc.b*0.8;float cDay=0.035+0.6*ndl;
  vec3 clouds=vec3(0.62,0.74,1.0)*cl*cDay;
  vec3 col=base+tint+lights+spec;
  col=mix(col,col*(1.0-cl*0.55)+clouds,cl*0.85);
  float fr=pow(1.0-ndv,5.0);col+=vec3(0.1,0.36,1.0)*fr*(0.45+0.5*dayK);
  gl_FragColor=vec4(col,1.0);
  #include <colorspace_fragment>
}`;

export const ATM_V = `varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;

export const ATM_F = `uniform vec3 uC;uniform vec3 uCenter;uniform float uR;varying vec3 vN;varying vec3 vW;
void main(){vec3 V=normalize(cameraPosition-vW);vec3 oc=cameraPosition-uCenter;float b=dot(-V,oc);float c=dot(oc,oc)-1.0;
  float rim=pow(clamp(-dot(vN,V),0.0,1.0),1.6);
  float a=clamp(1.0-(length(cross(V,uCenter-cameraPosition))-1.0)/(uR-1.0),0.0,1.0);
  float i=pow(a,3.2)*1.6;gl_FragColor=vec4(uC*i,1.0);
  #include <colorspace_fragment>
}`;

export const WAVES = `uniform float uTime;uniform float uTravel;uniform float uAmp;
float Hh(vec2 p){float t=uTime;return uAmp*(0.42*sin(dot(p,vec2(0.11,0.045))+t*0.8)+0.24*sin(dot(p,vec2(-0.065,0.15))+t*1.1)+0.13*sin(dot(p,vec2(0.29,0.2))+t*1.7)+0.07*sin(dot(p,vec2(-0.43,0.35))+t*2.5));}`;

export const WATER_V =
  WAVES +
  `varying vec3 vW;varying vec3 vN;varying vec2 vP;varying float vH;
void main(){vec3 pos=position;vec2 p=vec2(pos.x,pos.z-uTravel);float h=Hh(p);pos.y+=h;float e=0.2;
float hx=(Hh(p+vec2(e,0.0))-Hh(p-vec2(e,0.0)))/(2.0*e);float hz=(Hh(p+vec2(0.0,e))-Hh(p-vec2(0.0,e)))/(2.0*e);
vN=normalize(vec3(-hx,1.0,-hz));vP=p;vH=h/max(uAmp,0.01);vec4 wp=modelMatrix*vec4(pos,1.0);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;

export const WATER_F = `uniform vec3 uDeep;uniform vec3 uHorizon;uniform vec3 uZenith;uniform vec3 uSunCol;uniform vec3 uHue;uniform vec3 uSunDir;uniform float uTime;uniform float uGrid;
varying vec3 vW;varying vec3 vN;varying vec2 vP;varying float vH;
void main(){
  vec2 q1=vec2(vP.x*0.83+vP.y*0.56,vP.y*0.83-vP.x*0.56);vec2 q2=vec2(vP.x*0.31-vP.y*0.95,vP.y*0.31+vP.x*0.95);
  vec3 n=normalize(vN+vec3(0.022*sin(q1.x*1.7+uTime*1.9)+0.014*sin(q2.x*3.1-uTime*1.4)+0.01*sin(q1.y*4.3+uTime*2.3),0.0,0.022*sin(q2.y*1.9+uTime*1.6)+0.014*sin(q1.y*2.9+uTime)+0.01*sin(q2.x*4.7-uTime*2.1)));
  vec3 v=normalize(cameraPosition-vW);
  float fr=0.02+0.98*pow(1.0-max(dot(n,v),0.0),5.0);
  vec3 r=reflect(-v,n);r.y=abs(r.y);
  vec3 sky=mix(uHorizon,uZenith,pow(clamp(r.y,0.0,1.0),0.6));
  vec3 col=mix(uDeep,sky,fr);
  float sd=max(dot(r,normalize(uSunDir)),0.0);
  col+=uSunCol*(pow(sd,220.0)*2.5+pow(sd,14.0)*0.06);
  col+=uHue*smoothstep(0.45,0.9,vH)*0.07;
  vec2 c=vP/12.0;vec2 g=abs(fract(c-0.5)-0.5)/max(fwidth(c),vec2(1e-4));float line=1.0-min(min(g.x,g.y),1.0);
  float dist=length(vW.xz-cameraPosition.xz);
  col+=uHue*line*uGrid*0.16*exp(-dist*0.03);
  float f=1.0-exp(-pow(dist*0.0062,1.35));
  col=mix(col,uHorizon,clamp(f,0.0,1.0));
  gl_FragColor=vec4(col,1.0);
  #include <colorspace_fragment>
}`;

export const SKY_V = `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}`;

export const SKY_F = `uniform vec3 uHorizon;uniform vec3 uZenith;uniform vec3 uDeep;uniform vec3 uSunCol;uniform vec3 uHue;uniform vec3 uSunDir;uniform float uTime;uniform float uAurora;varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=d.y;
  vec3 col=mix(uHorizon,uZenith,smoothstep(0.0,0.6,y));
  col=mix(col,uDeep,1.0-smoothstep(-0.2,0.0,y));
  float s=max(dot(d,normalize(uSunDir)),0.0);
  col+=uSunCol*(pow(s,900.0)*4.0+pow(s,40.0)*0.22+pow(s,5.0)*0.07);
  float band=smoothstep(0.08,0.28,y)*(1.0-smoothstep(0.32,0.75,y));
  float a=0.5+0.5*sin(d.x*7.0+sin(d.z*3.0+uTime*0.15)*2.2+uTime*0.08);
  float a2=0.5+0.5*sin(d.x*13.0-d.z*5.0+uTime*0.11);
  col+=uHue*pow(a,3.0)*(0.6+0.4*a2)*band*uAurora*0.4;
  gl_FragColor=vec4(col,1.0);
  #include <colorspace_fragment>
}`;

