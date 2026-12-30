// Analytic boundary used for S17 display surfaces and attached relief.
const c=Math.cos(Math.PI/9),s=Math.sin(Math.PI/9)
const {abs,max,min,sqrt}=Math
const high=(x,y,r)=>max(x,y)+max(0,r-abs(x-y))**2/(4*r)
const len=(x,y)=>sqrt(x*x+y*y)
const p25=x=>x*x*sqrt(abs(x))
const egg=(x,y,z,a,b,d)=>(Math.pow(p25(x/a)+p25(y/b)+p25(z/d),.4)-1)*d
function rearPort(x,y,right,top,r){
  const u=abs(x)-right+r,v=y-top+r
  return len(max(u,0),max(v,0))+min(0,max(u,v))-r
}
export function mantle(a,y,z){
  const x=a+.23799,v=y-67.958265,u=z+.243348
  // The display and microphones are tilted twenty degrees on the core.
  const Y=c*v-s*u,Z=s*v+c*u,R=len(x,Y)
  const skin=egg(x,y-70,z+1.1,38.34,38.25,33.48+7.48*(1-Math.exp(-.00197*max(z,0)**2)))
  const lining=egg(x,y-70,z+1.1,35.45,35.36,30.48)
  // Roll the rim forward at the brow. Keep a shallow opening at the chin.
  const front=19.41+Y*.073-.012*(R-31.31)**2
  let shape=high(skin,Z-front,5.62)
  shape=high(shape,42.23-y,2.81)
  const inside=high(lining,Z-13.71+.048*(R-30.14),3.31)
  let face=R-30.18-.156*max(Z-13.71,0)
  if(Y>0){
    // The two axes point up and out. A tapered scallop spreads each one
    // into the face opening instead of forming an extra hole further back.
    const across=abs(x)*.52573-Y*.85065
    face-=Math.exp(-((across/4.886)**2))*(1.357+1.116*max(0,Z-13.11))
  }
  shape=high(shape,-high(face,6.007-Z,1.432),1.946)
  shape=high(shape,-inside,1.533)
  if(z<0){
    const port=rearPort(x,y,12.818,53.174,4.355)
    const speaker=len(x,y-71.315)-12.466+.069*(z+27)
    shape=high(shape,-port,1.606)
    shape=high(shape,-speaker,1.722)
  }
  return shape
}
export function tunic(x,y,z){
  const w=1-.242*(max(0,y)/40)**2.34
  const shell=27*(Math.pow(p25(x/30.97)+p25(z/29.49),.4)-w)
  const lining=26*(Math.pow(p25(x/28.1)+p25(z/26.7),.4)-w)
  let d=high(shell,-lining,1.613)
  d=high(d,y-38.435,2.02)
  d=high(d,.306-y,1.753)
  if(z<0)d=high(d,-rearPort(x,y,12.278,10.95,3.455),1.756)
  return d
}
