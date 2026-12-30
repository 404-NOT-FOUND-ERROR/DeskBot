import {T,V,group,material,ball,flat,moon,ring,rod,cord,star,loose,merge,light,tau,smooth} from './form.js'

// The sky post office is made from the same painted solids as the houses.
// A lit, pearlescent edge keeps the miniature readable against a dark sky.
export function enamel(){
 return new T.ShaderMaterial({
   vertexColors:true,
   vertexShader:`
     varying vec3 tint, normalV, look;
     void main(){
       vec4 mv=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*mv;
       tint=color;
       normalV=normalMatrix*normal;
       look=-mv.xyz;
     }`,
   fragmentShader:`
     varying vec3 tint, normalV, look;
     void main(){
       vec3 n=normalize(normalV),eye=normalize(look);
       vec3 key=normalize(vec3(-.39,.81,.6));
       float wrap=clamp(.49+.51*dot(n,key),0.,1.);
       float edge=pow(1.-max(0.,dot(n,eye)),2.3);
       float wax=pow(max(0.,dot(n,normalize(eye+key))),29.);
       vec3 pearl=mix(vec3(.32,.32,.52),vec3(1.21,1.09,.98),wrap*wrap+.18*wrap);
       vec3 col=tint*pearl+edge*mix(vec3(.138,.195,.39),vec3(.76,.57,.21),wrap)+wax*.167;
       col+=vec3(1.,.67,.31)*clamp(.9-dot(tint,vec3(.22,.62,.16)),0.,1.)*max(0.,-n.y)*.025;
       gl_FragColor=vec4(col,1.);
       #include <tonemapping_fragment>
       #include <encodings_fragment>
     }`
 })
}
export function fire(p,paint){
 merge(p,{cast:false,receive:false})
 p.traverse(m=>{if(m.isMesh&&m.material.vertexColors)m.material=paint})
 return p
}
const sides=[-1,1],snow=0xfff7dc,white=0xfffef5,gold=0xffc14e,honey=0xe17f31,
 scarlet=0xec525c,rose=0xff9a94,ink=0x221a3e,petrol=0x145277,marine=0x233a78,azure=0x45b9da,
 leaf=0x32b597,mint=0x92ebc7,lilac=0xbda3fd
function oval(g,c,x,y,z,r,h,d,a=0){
 const o=ball(g,c,x,y,z,r,h,d,22)
 o.rotation.z=a
 return o
}
function slice(p,c,list,x,y,z,r=.015,th=.034){
 const k=flat(p,c,list,th,r)
 k.position.set(x,y,z)
 return k
}
function pearl(p,c,x,y,z,r){
 return ball(p,c,x,y,z,r,r,r,14)
}
function chain(g,pts,r=.012,c=gold,n=18){
 cord(g,c,pts,r,n)
}
function bud(p,x,y,z,r,c=scarlet,petals=5){
 const m=group(p,x,y,z)
 m.scale.setScalar(r)
 for(let i=0;i<petals;i++){
   const a=tau*i/petals
   oval(m,c,.55*Math.sin(a),.55*Math.cos(a),0,.303,.521,.188,-a)
 }
 pearl(m,gold,0,0,.101,.381)
 return m
}
function feather(p,x,y,z,r,a,c){
 const leaf=group(p,x,y,z)
 leaf.rotation.z=a
 leaf.scale.setScalar(r)
 oval(leaf,c,0,.37,0,.18,.452,.114)
 chain(leaf,[[0,.04,.106],[0,.36,.121],[0,.61,.09]],.019,snow,7)
}
function hat(p,x,y,z,s,c=petrol){
 const h=group(p,x,y,z)
 h.scale.setScalar(s);h.rotation.z=-.19
 oval(h,ink,0,.031,.148,.332,.079,.355)
 oval(h,marine,0,.112,0,.377,.142,.332)
 oval(h,c,0,.181,-.033,.416,.155,.315)
 ring(h,gold,0,.115,0,.337,.023,true,38)
 oval(h,gold,0,.204,.285,.102,.109,.063)
 star(h,white,0,.211,.351,.062,4)
 for(const d of sides)chain(h,[[d*.132,.179,.315],[d*.193,.194,.271],[d*.261,.247,.185]],.017,gold,9)
 return h
}
function face(p,{w=.324,y=.027,z=.675,size=.1,cheeks=.496,far=.59,blush=rose,bird=false},motions){
 const lids=[]
 for(const d of sides){
   const m=loose(group(p,d*w,y,z,d*.32))
   lids.push(m)
   oval(m,ink,0,0,0,size,size*1.29,size*.674)
   oval(m,white,-.233*size,.462*size,.566*size,.297*size,.352*size,.186*size)
   pearl(m,0x8583bd,.221*size,-.524*size,.556*size,size*.133)
   merge(m)
   const r=oval(p,blush,d*cheeks,y-.148,far,.118,.068,.04)
   r.rotation.y=.515*d
   oval(p,snow,d*(cheeks+.022),y-.139,far+.039,.039,.013,.012,-.27)
 }
 if(!bird){
   const tip=z+.122
   oval(p,0x703749,0,y-.056,tip,.064,.042,.04)
   for(const d of sides) chain(p,[[0,y-.069,tip+.02],[d*.025,y-.118,tip+.011],[d*.081,y-.119,tip],[d*.108,y-.092,tip-.006]],.012,0x6e3446,11)
 }
 motions.push(t=>{const h=(t+2.36)%5.63;for(const eye of lids)eye.scale.y=1-.942*smooth(.16,0,Math.abs(h-.26))})
}
function ribbon(p,x,y,z,r,shade=scarlet){
 const root=group(p,x,y,z)
 root.scale.setScalar(r)
 oval(root,shade,0,0,0,.612,.174,.518,-.094)
 for(const d of sides)oval(root,shade,d*.165,-.136,.456,.208,.132,.105,d*.18)
 oval(root,gold,0,-.139,.536,.097,.096,.053)
 star(root,white,0,-.135,.59,.062,4)
}
function packageBox(g,c=scarlet){
 const p=group(g)
 slice(p,snow,[[-.389,-.227],[.389,-.227],[.389,.227],[-.389,.227]],0,0,-.063,.024,.123)
 slice(p,white,[[-.394,.228],[0,-.038],[.394,.228]],0,0,.079,.011,.027)
 chain(p,[[-.395,.215,.127],[0,-.048,.127],[.395,.215,.127]],.015,gold,11)
 for(const d of sides){
   rod(p,gold,[d*.365,-.205,.089],[d*.119,-.024,.089],.011)
   for(let j=0;j<4;j++)rod(p,j%2?c:petrol,[d*.407,-.191+j*.102,.094],[d*.407,-.14+j*.102,.094],.014)
 }
 oval(p,c,0,-.015,.126,.096,.098,.047)
 star(p,gold,0,-.011,.174,.057)
 return p
}
export function wingedNote(p,c,paint){
 const body=group(p),work=group(body)
 packageBox(work,c)
 const wings=sides.map(d=>{
   const flap=loose(group(work,.392*d,.036,-.02))
   for(let j=0;j<3;j++)oval(flap,j===1?snow:white,d*(.193-.025*j),.134-j*.115,-.013*j,.273-.024*j,.061,.077,d*(.564-j*.142))
   pearl(flap,gold,0,0,.062,.05)
   return merge(flap)
 })
 fire(work,paint)
 light(body,0xffc24d,0,0,-.095,1.48,.58)
 return {g:body,pose(t){wings.forEach((o,i)=>{o.rotation.z=sides[i]*(.088+.491*Math.sin(8.241*t));o.rotation.y=.082+.138*Math.sin(t*8.241-.49)})}}
}
// A curved, tapered plume. Its outline is round from every camera angle.
function tuft(g,c,knots,thick=.8,n=12){
 const path=new T.CatmullRomCurve3(knots.map(q=>V(...q.slice(0,3))))
 const frames=path.computeFrenetFrames(n,false),v=[],ix=[]
 const count=13
 for(let i=0;i<=n;i++){
   const t=i/n,x=t*(knots.length-1),a=Math.min(Math.floor(x),knots.length-2),k=path.getPointAt(t)
   const r=knots[a][3]+(knots[a+1][3]-knots[a][3])*(x-a)
   for(let j=0;j<count;j++){
     const z=tau*j/count,w=k.clone().addScaledVector(frames.normals[i],r*Math.cos(z)).addScaledVector(frames.binormals[i],r*thick*Math.sin(z))
     v.push(...w.toArray())
     if(i){
       const b=(i-1)*count+j,f=(i-1)*count+(j+1)%count
       ix.push(b,f,b+count,f,f+count,b+count)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals()
 const m=new T.Mesh(geo,material(c))
 g.add(m)
}
function portrait(p,t,motions){
 const fox=t==='fox',cream=fox?0xff9943:snow,body=loose(group(p,0,-.32,0))
 const head=loose(group(body,0,.586,0))
 if(fox){
   // The flower courier's tails trail behind it at different speeds.
   for(const d of sides)for(let n=0;n<2;n++){
     const plume=loose(group(body,d*.241,-.43,-.413))
     plume.rotation.y=-d*.18
     const twig=group(plume)
     plume.scale.x=d
     tuft(twig,n?0xff6854:0xf2822b,[[0,0,0,.08],[.34,-.18,-.22,.19],[.66,-.109,-.19,.255],[1.024,.18,-.11,.274],[1.227,.534,-.041,.14]],.832,23)
     tuft(twig,snow,[[1.095,.272,-.12,.237],[1.236,.523,-.044,.157],[1.236,.82,.006,.081],[1.146,1.022,.015,.003]],.916,19)
     merge(plume)
     motions.push(t=>{plume.rotation.z=d*((n?.191:-.41)+.113*Math.sin(t*1.87+n*3+d*1.91))})
   }
 }else{
   pearl(body,white,.53,-.308,-.203,.262)
 }
 oval(body,fox?0xf97145:0xffe3b9,0,-.087,0,.54,.628,.493)
 oval(body,fox?petrol:0x5fa5b8,0,-.114,.074,.537,.545,.489)
 for(const d of sides){
    const foot=oval(body,cream,d*.304,-.571,.283,.242,.19,.244,-.415*d)
    foot.rotation.y=.192*d
    oval(body,fox?0x673a57:rose,d*.354,-.612,.484,.105,.083,.042,-d*.39)
 }
 for(let j=0;j<2;j++)pearl(body,gold,0,-.19-j*.101,.551,.034)
 const bag=packageBox(body,fox?0xdd4e58:scarlet)
 bag.position.set(.059,-.281,.642);bag.rotation.z=.155;bag.scale.setScalar(.889)
 for(const d of sides)oval(body,cream,d*.432,-.219,.49,.164,.289,.181,-.55*d)
 ribbon(body,0,.112,0,1.019,fox?0xf95d46:scarlet)
 oval(head,cream,0,.066,0,.797,.674,.691)
 if(fox){
   for(const d of sides){
      const ear=group(head,d*.488,.461,-.036)
      ear.rotation.z=-.363*d
      tuft(ear,0xb94c39,[[0,-.1,0,.329],[.019,.324,0,.217],[.047,.675,0,.013]],.748)
      slice(ear,0x522e53,[[-.196,0],[.035,.558],[.205,0]],0,.018,.155,.048,.012)
      slice(ear,0xff9d84,[[-.121,0],[.036,.334],[.138,0]],0,.019,.197)
      tuft(head,snow,[[d*.092,-.141,.437,.115],[d*.423,-.158,.352,.298],[d*.674,-.136,.23,.187],[d*.938,.123,.096,.003]],.826)
      oval(head,0xffc479,d*.232,.247,.65,.115,.058,.041,d*.28)
   }
   oval(head,snow,0,-.122,.559,.335,.209,.202)
   face(head,{z:.658,size:.087,w:.294,y:.061,cheeks:.488,far:.602},motions)
   oval(head,0x532036,0,.018,.776,.073,.05,.05)
   hat(head,.175,.674,.144,.846)
   bud(head,-.461,.534,.439,.212,0xff688a)
   bud(head,-.627,.439,.421,.131,white)
   feather(head,-.47,.484,.36,.495,.938,mint)
   feather(head,-.326,.6,.38,.287,.266,leaf)
 }else{
   for(const d of sides){
     const ear=loose(group(head,d*.329,.474,-.062))
     oval(ear,snow,0,.43,0,.183,.556,.166)
     oval(ear,0xffad98,0,.445,.093,.121,.408,.094)
     if(d<0){
        ring(ear,gold,0,.178,0,.194,.027,true)
        star(ear,gold,-.203,.11,.078,.086)
     }
     merge(ear)
     motions.push(t=>{ear.rotation.z=-d*(.314+.121*Math.sin(t*1.8+d*1.533));ear.rotation.x=.101*Math.cos(t*2.42+d)})
   }
   oval(head,white,0,-.075,.61,.206,.17,.199)
   face(head,{y:.017,z:.681,w:.315,size:.085,cheeks:.469,far:.569},motions)
   hat(head,.075,.667,.206,.875)
   for(const d of sides){
     feather(head,d*.35,.5,.378,.421,-1.144*d,leaf)
     feather(head,d*.38,.57,.356,.32,-.497*d,mint)
     pearl(head,gold,d*.303,.536,.43,.059)
   }
   moon(head,0xf7b536,0,.317,.663,.106,-.59)
 }
 merge(head);merge(body)
 motions.push(t=>{head.rotation.z=.086*Math.sin(t*1.54);head.rotation.y=.131*Math.sin(t*1.171);body.rotation.y=.147*Math.sin(.933*t)})
}


// A starling who keeps its route under the tips of its wings.
function swallow(g,t,motions){
 const belly=loose(group(g,0,-.063,0)),body=loose(group(belly,0,.192,0))
 for(const s of sides){
   const flap=loose(group(belly,.577*s,-.041,0))
   for(let i=0;i<4;i++){
     const p=group(flap,s*(.561-i*.075),.377-i*.195,.04*i)
     p.rotation.z=s*(.62-i*.117)
     oval(p,[marine,0x555dc1,0x836bda,lilac][i],0,0,0,.759-i*.062,.181,.134)
     const x=s*(.602-i*.067)
     oval(p,0x909df4,x,0,.045,.167-i*.018,.132-i*.017,.086)
     star(p,i%2?snow:gold,x*.884,0,.135,.068,4)
     pearl(p,gold,s*.192,.042,.138,.037)
   }
   merge(flap)
   motions.push(t=>{flap.rotation.z=s*(-.057+.372*Math.sin(t*2.76));flap.rotation.y=s*(.138+.158*Math.sin(t*2.76+.81))})
 }
 oval(belly,0x5148a3,0,-.286,.031,.667,.665,.528)
 oval(belly,snow,0,-.323,.313,.537,.584,.398)
 for(const d of sides){
    oval(belly,honey,.274*d,-.811,.227,.173,.119,.19)
    for(let i=-1;i<=1;i++)oval(belly,gold,d*.269+.058*i,-.841,.373,.045,.078,.123)
 }
 ribbon(belly,0,-.242,.202,1.052,0x18a796)
 const parcel=packageBox(belly,scarlet)
 parcel.position.set(.022,-.547,.781);parcel.rotation.z=-.111;parcel.scale.setScalar(.697)
 oval(body,0x5251ac,0,.187,0,.781,.718,.656)
 for(const s of sides){
   for(let j=0;j<2;j++)oval(body,j?lilac:0x6564ce,s*(.462+j*.14),.782-j*.087,0,.147,.407-j*.088,.11,-s*.794)
   oval(body,0x313978,s*.292,.143,.421,.404,.421,.276,-s*.16)
   oval(body,snow,s*.292,.152,.474,.368,.384,.266,-s*.17)
   ring(body,honey,s*.305,.166,.737,.259,.018,false,31)
 }
 face(body,{y:.164,z:.727,w:.302,bird:true,cheeks:.511,far:.702,size:.115,blush:0xf6ab97},motions)
 const beak=slice(body,0xffb630,[[-.121,.04],[0,-.093],[.121,.04],[0,.082]],0,.025,.701,.026,.181)
 beak.rotation.x=.163
 star(body,gold,0,.515,.643,.122,4)
 hat(body,-.095,.935,.215,.841,0x474694)
 merge(body);merge(belly)
 motions.push(t=>{body.rotation.y=.281*Math.sin(t*.98);body.rotation.z=.103*Math.cos(t*1.527);belly.rotation.y=.128*Math.cos(t*.882)})
}
function skipper(g,t,motions){
 const p=loose(group(g,-.122,-.05,0))
 p.rotation.y=-.376
 oval(p,0x2ca7c9,-.196,0,0,1.094,.715,.804)
 oval(p,0x8aebe0,.233,.028,-.116,.802,.572,.626,.1)
 oval(p,snow,-.229,-.298,.047,1.019,.483,.803,.04)
 oval(p,azure,-.216,.087,.061,1.07,.64,.822,-.028)
 for(let j=-3;j<=3;j++) {
   const z=.711-.026*(j+.2)**2
   const x=-.231+j*.192
   chain(p,[[x-.035,-.365,z+.14],[x,-.54,z+.049],[x+.063,-.687+.016*j*j,z-.163]],.018,0x69bdd2)
 }
 const tail=loose(group(p,.701,.051,-.128))
 tuft(tail,azure,[[0,0,0,.424],[.264,.025,0,.319],[.505,.188,0,.212],[.609,.403,0,.155]],.93)
 for(const s of sides){
   const fluke=oval(tail,0x26aecc,.643+s*.215,.618,0,.189,.403,.143,-s*.908)
   fluke.rotation.y=s*.187
   oval(tail,0x9aebe3,.648+s*.314,.699,.114,.079,.209,.055,-s*.84)
 }
 ring(tail,gold,.599,.414,0,.165,.032,true)
 merge(tail)
 for(const s of sides){
   const fin=loose(group(p,.365,-.038,s*.566))
   oval(fin,0x198fba,.209,-.211,.177*s,.441,.149,.193,-.673)
   oval(fin,0x66dcdc,.388,-.374,.214*s,.168,.071,.108,-.623)
   if(s>0)star(fin,gold,.153,-.169,.392,.074)
   merge(fin)
   motions.push(t=>{fin.rotation.z=.461*Math.sin(2.26*t+.38);fin.rotation.x=s*.158*Math.cos(2.26*t)})
 }
 const front=loose(group(p,-.383,.067,.829,-.228))
 face(front,{w:.343,y:0,z:.045,size:.088,cheeks:.481,far:-.031,bird:true},motions)
 chain(front,[[-.133,-.078,.071],[-.082,-.115,.08],[0,-.129,.085],[.083,-.12,.085],[.143,-.069,.082]],.013,ink)
 for(let i=-1;i<2;i++) {
   oval(front,snow,.029+i*.16,.24+.033*(1-Math.abs(i)),.056,.032,.052,.027,-i*.36)
 }
 merge(front)
 const skiff=loose(group(p,-.187,.747,0))
 slice(skiff,0xc44d39,[[-.524,.093],[-.363,-.12],[.386,-.12],[.521,.093]],0,0,-.165,.031,.318)
 for(let i=-1;i<2;i++)oval(skiff,gold,i*.212,.01,.194,.049,.046,.031)
 chain(skiff,[[-.563,.112,.182],[0,.08,.183],[.577,.107,.182]],.039,gold)
 rod(skiff,honey,[0,.104,0],[0,.928,0],.036,.026)
 slice(skiff,snow,[[.051,.787],[.469,.203],[.067,.22]],0,0,0,.021)
 slice(skiff,scarlet,[[-.343,.24],[-.074,.685],[-.06,.198]],0,0,.012,.013)
 star(skiff,gold,.146,.401,.066,.087,4)
 slice(skiff,0xff5967,[[.033,.953],[.343,.868],[.033,.796]],0,0,.02)
 merge(skiff)
 const mail=packageBox(p,0xea4b59);mail.position.set(.586,.225,.567);mail.scale.setScalar(.476);mail.rotation.z=.435
 for(let j=0;j<5;j++){
   const a=j*1.24+.97
   star(p,j%2?gold:0xf4fffd,.469+Math.sin(a)*.24,.287+.121*Math.cos(a),.56-.092*Math.sin(a),.036,4)
 }
 merge(p)
 motions.push(t=>{
  p.rotation.z=.092*Math.sin(t*1.51);p.rotation.y=-.454+.126*Math.cos(t*1.227)
  skiff.rotation.z=.103*Math.cos(t*2.035)
  tail.rotation.z=.233*Math.cos(t*2.26);tail.rotation.y=.341*Math.sin(t*1.95)
 })
}
// A travelling brass orrery gives the four messengers a shared silhouette.
export function emissary(parent,shape,paint){
 const g=group(parent),rig=group(g),moves=[]
 const collar=loose(group(rig,0,.13,-.913))
 ring(collar,0xefad48,0,0,0,1.772,.02,false,96)
 ring(collar,0xffdf7a,0,0,0,1.827,.011,false,96)
 for(let i=0;i<40;i++){
   const a=tau*i/40,x=Math.sin(a),y=Math.cos(a)
   if(i%5===0)star(collar,i%10?snow:gold,1.796*x,1.796*y,.031,.118,4)
   else if(i%2)pearl(collar,gold,1.776*x,1.776*y,.017,.026)
   else rod(collar,snow,[x*1.74,y*1.74,0],[x*1.859,y*1.859,0],.012)
 }
 merge(collar)
 const bed=loose(group(rig,0,-1.108,-.044))
 for(let i=-3;i<=3;i++){
   const h=Math.abs(i)/3,x=Math.sign(i)*h
   const r=.376-h*.168
   oval(bed,i%2?0xffefc0:0xffcf7d,x*1.029,h*h*.204-.051,0,.489-h*.162,r,.523-h*.143,Math.pow(x,3)*.42)
   oval(bed,i%2?snow:0xfff9dc,x*1.029,.123+h*h*.265,.002,.495-h*.162,r,.538-h*.143,Math.pow(x,3)*.42)
 }
 for(const d of sides){
   for(let j=0;j<2;j++){
     const x=d*(.711+j*.314),y=-.2-j*.338
     rod(bed,gold,[x,.23,0],[x,y,0],.013)
     star(bed,j?gold:0xfff9db,x,y,0,.091-j*.033,4)
   }
   const moonlet=moon(bed,gold,d*1.297,.147,.036,.211,d*.572)
   if(d<0)moonlet.rotation.y=Math.PI
 }
 for(const d of sides)chain(bed,[[d*.76,.026,.314],[d*.516,-.172,.381],[0,-.316,.41]],.016,gold)
 oval(bed,0x379eaf,0,-.327,.404,.121,.177,.066)
 star(bed,gold,0,-.288,.474,.086,4)
 merge(bed)
 const actor=group(rig,0,shape==='rabbit'?-.044:0,.026)
 actor.scale.setScalar(({whale:.939,fox:1.005,bird:.958,rabbit:.939})[shape])
 ;({whale:skipper,bird:swallow,rabbit:portrait,fox:portrait})[shape](actor,shape,moves)
 fire(rig,paint)
 light(g,0xffb03a,0,.324,-1.341,5.82,.56)
 light(g,0xffe06c,-1.355,-.87,-.198,1.01,.32)
 light(g,0xffd267,1.478,1.144,-.098,.824,.62)
 return {g,pose(t){
    collar.rotation.z=.068*t
    bed.rotation.z=.039*Math.sin(1.6*t)
    rig.position.y=.045*Math.sin(1.94*t)
    for(const move of moves)move(t)
 }}
}
