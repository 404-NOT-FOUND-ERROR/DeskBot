// Pocket-sized objects, still in the form a resident first discovers.
import {T,group,grid,ball,cyl,box,rod,ring,cord,flat,star,moon,pi,cream,gold,navy,wood,red,sea,brass} from './form.js'
import {pair,each,disc,pearl,blossom,green,tile,smile,spark,shell,peach,lake,rose,milk,ice,lilac,ruby,fern,leaf} from './enamel.js'

const gifts={
  squall(p){
    const curl=(a,b)=>[Math.cos(a)*b,Math.sin(a)*b,0]
    for(let i=0;i<3;i++){
      const list=Array.from({length:28},(_,n)=>{
        const a=n/27
        return curl(a*pi*2.65+i*.19,.086+.438*a)
      })
      list.push([-.656,.317-i*.096,.053])
      const c=[ice,lake,milk][i]
      cord(p,c,list,.051,43)
      pearl(p,...list.at(-1),.063,c)
    }
    star(p,gold,.434,.317,0,.134,4)
  },
  heat(p){
    const roll=group(p)
    roll.rotation.y=-.57
    roll.rotation.z=.338
    grid(roll,0xd67738,43,6,(u,v)=>{
      const a=u*2.46*pi,r=.314-.182*u
      return [.956*(v-.5),r*Math.sin(a),r*Math.cos(a)]
    })
    for(const s of pair){
      const line=Array.from({length:33},(_,j)=>{
        const a=j/32*2.46*pi,r=.314-.182*j/32
        return [.478*s,r*Math.sin(a),r*Math.cos(a)]
      })
      cord(roll,gold,line,.021,37)
    }
    box(roll,peach,0,-.114,.325,.947,.354,.026)
    box(roll,gold,0,-.288,.335,.938,.037,.027)
    star(roll,cream,.133,-.112,.344,.129,4)
  },
  frost(p){
    const g=group(p)
    g.rotation.z=-.48
    ball(g,ice,0,0,0,.294,.611,.142,18)
    rod(g,lake,[0,-.693,.092],[0,.525,.109],.026,.014)
    for(const s of pair)for(let i=-1;i<=1;i++){
      const y=i*.226
      rod(g,milk,[0,y-.116,.145],[s*(.252-i*i*.041),y+.128,.097],.014)
      ball(g,milk,s*(.261-i*i*.033),y+.138,.064,.047)
    }
    star(g,milk,-.162,.394,.092,.167,6)
  },
  dew(p){
    for(const s of pair){
      green(p,s*.027,-.524,0,.764,.84*s,s<0?fern:leaf)
      green(p,0,-.472,-.164,.746,.342*s,s<0?leaf:fern)
    }
    ball(p,lake,0,.122,.057,.349,.377,.33,21)
    pearl(p,-.154,.242,.333,.073)
    pearl(p,-.069,.326,.337,.034,ice)
    smile(p,0,.052,.371,.467)
    ring(p,gold,0,-.251,.035,.261,.026,true)
  },
  sun(p){
    const g=group(p)
    g.rotation.x=.837
    cyl(g,wood,0,0,0,.537,.163,.558,32)
    cyl(g,milk,0,.087,0,.48,.05,.48,32)
    ring(g,brass,0,.121,0,.503,.031,true,32)
    each(24,(x,z,j,a)=>box(g,lake,.407*x,.129,.407*z,.023,.021,j%3?.074:.126,a))
    flat(g,peach,[[-.277,0],[0,.398],[.013,0]],.067,.007).position.set(0,.116,-.031)
    spark(p,.309,.445,.064,.163)
  },
  dark(p){
    const m=group(p)
    m.rotation.z=-.421
    flat(m,navy,[[-.37,.389],[.387,.489],[.368,-.424],[.162,-.328],[-.014,-.441],[-.23,-.362],[-.429,-.475]],.147,.021)
    moon(m,gold,0,.011,.197,.204)
    for(let i=-1;i<=1;i++){
      star(m,cream,.196*i,-.291+.057*i*i,.181,.057,4)
      rod(m,brass,[.211*i,-.294,.053],[i*.211,-.542,.066],.013)
      ball(m,rose,.211*i,-.544,.072,.044,.069,.045)
    }
    ring(m,gold,-.242,.392,.071,.117,.027)
  },
  newMoon(p){
    disc(p,lilac,0,0,0,.52,.171,36)
    for(const s of pair){
      ring(p,gold,0,0,s*.082,.497,.043,false,38)
      disc(p,ice,0,0,s*.092,.426,.045,34)
      each(12,(x,y,i)=>pearl(p,.411*x,.411*y,.123*s,.019,i%3?milk:gold))
    }
    ring(p,navy,0,.53,0,.107,.028)
    for(let j=0;j<3;j++)star(p,cream,-.3+.062*j,.291-.102*j,.141,.062-.013*j,4)
  },
  full(p){
    const g=group(p,0,-.076,0)
    g.rotation.x=.981
    cyl(g,wood,0,0,0,.442,.357,.396,25)
    cyl(g,gold,0,.184,0,.404,.049,.39,25)
    ring(g,brass,0,.187,0,.399,.038,true,32)
    each(10,(x,z,i,a)=>{
      const m=ball(g,peach,x*.234,.201,z*.234,.069,.048,.131,10)
      m.rotation.y=a
    })
    blossom(g,0,.249,0,.142,milk,ruby).rotation.x=-pi/2
    rod(g,wood,[0,0,0],[0,0,-.747],.111,.077)
    ball(g,red,0,0,-.747,.104)
  },
  waning(p){
    moon(p,gold,0,0,0,.538,2.713)
    for(let i=0;i<4;i++)pearl(p,.13-i*.136,.267-i*.108,.124,.041-i*.005,ice)
    ring(p,lilac,0,0,.056,.531,.023,false,36)
  },
  early(p){
    ball(p,0x995936,0,-.221,0,.379,.291,.281,19)
    ring(p,brass,0,-.107,0,.348,.053,true,24)
    smile(p,0,-.236,.274,.498)
    rod(p,fern,[0,-.127,0],[0,.273,0],.031)
    for(const s of pair)green(p,0,.114,0,.456,s*.932,s<0?leaf:fern)
    ball(p,rose,0,.338,0,.103,.18,.093)
  },
  harvest(p){
    const g=group(p)
    g.rotation.z=-.362
    rod(g,brass,[0,-.636,0],[0,.494,0],.029)
    for(let j=0;j<6;j++){
      const s=j%2===0?1:-1
      ball(g,j%2?gold:0xffbf45,s*.107,-.197+j*.122,0,.108,.17,.109,14).rotation.z=-s*.42
      rod(g,gold,[s*.119,-.132+j*.122,0],[s*.291,.05+j*.122,0],.014,.009)
    }
    green(g,0,-.481,.011,.522,-.934)
    green(g,0,-.457,.016,.416,.881,fern)
  },
  hush(p){
    for(let j=-2;j<=2;j++)ball(p,milk,j*.199,-.183+.037*j*j,0,.211,.238,.221,11)
    ball(p,lilac,0,.067,-.034,.468,.29,.256,22)
    ball(p,0xffebbf,.233,.022,.164,.244,.19,.158)
    for(const s of pair)cord(p,navy,[[.187+s*.071,.019,.314],[.225+s*.071,.006,.324],[.26+s*.071,.021,.312]],.012,6)
    moon(p,gold,-.326,.34,0,.146)
    star(p,rose,.068,.494,0,.117,4)
    pearl(p,.243,.397,0,.047)
  },
  festival(p){
    ring(p,red,0,.384,0,.22,.044)
    for(let j=-3;j<=3;j++){
      const x=j*.061,y=-.613+.011*j*j
      const c=[peach,red,rose,brass,red,rose,peach][j+3]
      rod(p,c,[x*.579,.089,0],[x,y,0],.033,.043)
      pearl(p,x,y,.017,.043,gold)
    }
    cyl(p,brass,0,.079,0,.108,.161,.218,12)
    ball(p,red,0,.179,0,.137)
    star(p,milk,0,.126,.168,.114)
  },
  affection(p){
    for(const s of pair){
      const a=Array.from({length:21},(_,i)=>[.232*s*Math.sin(i*pi/10),-.521+.052*i,.113*s*Math.cos(i*pi/10)])
      cord(p,s===1?leaf:fern,a,.046,32)
      green(p,.227*s,-.273,0,.321,-s*.633)
      green(p,-.238*s,.263,0,.294,s*.867,fern)
      blossom(p,.082*s,.494,s*.076,.123,s===1?peach:rose)
    }
  },
  comet(p){
    for(let j=-1;j<=1;j++)cord(p,[peach,gold,rose][j+1],[[.184,.117,0],[-.095,.1+.115*j,0],[-.407,-.129+.159*j,0],[-.619,-.431+.131*j,0]],.057,10)
    star(p,brass,.206,.123,-.03,.414)
    star(p,gold,.206,.123,.077,.351)
    star(p,milk,.206,.123,.161,.116,4)
    for(let i=0;i<3;i++)pearl(p,-.397+.199*i,.328+.076*i,0,.064-i*.014,gold)
  },
  migration(p){
    const g=group(p)
    g.rotation.z=-.553
    rod(g,wood,[0,-.713,0],[0,.587,0],.029,.012)
    for(const s of pair)for(let j=0;j<7;j++){
      const len=.237-.014*Math.abs(j-3)
      ball(g,j%3===0?cream:s>0?lilac:lake,.106*s,-.304+j*.129,.002,.068,len,.043,10).rotation.z=-s*.616
    }
    cord(g,gold,[[0,-.469,.023],[.027,-.582,.054],[-.198,-.671,.087]],.016)
    star(g,peach,-.198,-.636,.083,.092)
  },
  sea(p){
    const g=shell(p,0,-.468,0,.891)
    g.rotation.x=-.193
    ball(p,milk,0,-.306,.25,.131)
    pearl(p,-.041,-.261,.364,.028,ice)
    for(let j=0;j<4;j++)pearl(p,.367+.131*Math.sin(j*2),.181+.107*j,.081,.029+j*.012,ice)
  },
  river(p){
    // A single piece of sea glass. The old channel is the thin gold line,
    // and the new course wraps around a sandbank in the enamel.
    const drop=new T.Shape()
    drop.moveTo(.044,.61)
    drop.bezierCurveTo(.22,.362,.488,.176,.488,-.125)
    drop.bezierCurveTo(.488,-.72,-.49,-.72,-.49,-.125)
    drop.bezierCurveTo(-.49,.145,-.258,.295,-.049,.622)
    drop.bezierCurveTo(-.026,.653,.02,.653,.044,.61)
    flat(p,0x176477,drop,.149,.035).position.z=-.115
    flat(p,gold,drop,.029,.016).position.z=.051
    const enamel=group(p,0,0,.084)
    enamel.scale.set(.931,.941,1)
    flat(enamel,0x56bcb8,drop,.038,.016)
    const bank=(t,side)=>[.16*Math.sin(6.75*t+.166)*(1-t*.21)-.064+side*(.088+.021*Math.cos(4*t)),.386-.843*t]
    const curve=(lo,hi,side,n=23)=>Array.from({length:n},(_,i)=>bank(lo+(hi-lo)*i/(n-1),side))
    const span=(x,y,z,c)=>flat(p,c,[...curve(x,y,-1),...curve(y,x,1)],.019,.007).position.z=z
    span(0,1,.135,0x126f93)
    cord(p,milk,curve(0,1,-.81).map(([x,y])=>[x,y,.158]),.013,30)
    cord(p,ice,curve(.097,1,.73).map(([x,y])=>[x,y,.159]),.01,28)
    const old=[[.138,.109,.167],[.268,.005,.167],[.234,-.102,.167],[.013,-.237,.166],[-.047,-.354,.165]]
    cord(p,gold,old,.014,20)
    const shoal=ball(p,0xf6c268,.042,-.124,.137,.102,.047,.039,18)
    shoal.rotation.z=.434
    for(const i of [0,1,2,3])pearl(p,-.317+.041*i,-.134-i*.077,.145,.022,milk)
    star(p,cream,-.171,.108,.153,.111,4)
    pearl(p,-.17,.108,.179,.036,gold)
    pearl(p,.326,-.141,.143,.033,cream)
    pearl(p,.297,-.216,.146,.016,milk)
    // A folded paper boat sits on a tiny inlet near the source.
    const inlet=group(p,-.012,.344,.156)
    flat(inlet,0xe4553b,[[-.172,.024],[-.112,-.054],[.098,-.054],[.183,.024]],.03,.007)
    flat(inlet,milk,[[-.096,.035],[.008,.171],[.102,.035]],.031,.006)
    rod(inlet,brass,[.009,.032,.04],[.009,.181,.04],.01)
    pearl(inlet,.009,.185,.043,.024,gold)
  },
  tool(p){
    ring(p,brass,0,0,0,.382,.129,false,29)
    ring(p,gold,0,0,.124,.382,.046,false,29)
    each(10,(x,y,i,a)=>{
      if(i===1)return
      box(p,brass,x*.527,y*.527,0,.184,.206,.161).rotation.z=-a
    })
    each(3,(x,y)=>rod(p,wood,[0,0,0],[x*.321,y*.321,0],.053))
    disc(p,fern,0,0,0,.13,.199)
    pearl(p,0,0,.142,.068,gold)
    star(p,red,.464,.539,0,.09,4)
  },
  art(p){
    tile(p,wood,0,0,0,1.083,.853,.178,.044)
    tile(p,milk,0,0,.094,.938,.724,.058,.026)
    for(let j=0;j<5;j++){
      const j0=(j-2)*.169,c=[lake,leaf,gold,rose,lilac][j]
      const y=.121+.078*Math.sin(j*1.211)
      ball(p,c,j0,y*.131,.128,.076,.177+y*.37,.033).rotation.z=-.335
      pearl(p,j0+.106,.29+y+.014*j,.152,.066,c)
    }
    rod(p,navy,[-.116,-.526,.243],[.414,-.125,.178],.039,.022)
    ball(p,lake,.468,-.079,.176,.051,.106,.049).rotation.z=-.972
  },
  recipe(p){
    for(let i=-1;i<=1;i++){
      const shard=group(p,i*.21,-.334,0)
      shard.rotation.z=-i*.463
      const c=i===0?ice:milk,h=i===0?.849:.49
      box(shard,c,0,h/2,0,.239,h,.241)
      cyl(shard,c,0,h+.066,0,.004,.132,.169,4).rotation.y=pi/4
      star(shard,cream,0,h*.531,.132,.083,4)
    }
    for(let j=0;j<6;j++){
      box(p,j%2?gold:ice,.334*Math.cos(j),-.407,j*.051,.121,.128,.12).rotation.z=.442*j
    }
  }
}
export function gather(p,key){
  if(!Object.hasOwn(gifts,key))return false
  gifts[key](p)
  return true
}
