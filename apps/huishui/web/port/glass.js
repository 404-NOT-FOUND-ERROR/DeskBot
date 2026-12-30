import {viewfinder} from './sight.js'
import {T} from './form.js'

// The out-of-focus colour and its coverage travel together. Never mix a
// face, a roof tile or a nearby leaf into a much farther bright opening.
// Work at half size only in portrait cameras. Fixed bilateral taps move
// continuously with the subject and don't crawl as the camera pans.
function farField(shared){
 const make=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false,
   minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 const a=make(),b=make(),scene=new T.Scene()
 const vertexShader='varying vec2 co;void main(){co=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const material=(uniforms,part)=>new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,
   fragmentShader:'varying vec2 co;\n'+part})
 const {frame,depth,clip,focus,lensRange,stepUV}=shared
 const gather=material({frame,depth,clip,focus,lensRange,stepUV},`
   uniform sampler2D frame,depth;
   uniform vec2 clip,stepUV;
   uniform float focus,lensRange;
   vec4 tap(vec2 axis){
      vec2 uv=co+.5*stepUV*axis;
      float d=texture2D(depth,uv).r;
      float z=clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
      float w=smoothstep(.96,2.24,(z-focus)/lensRange);
      vec3 c=texture2D(frame,uv).rgb;
      return vec4(c*w,w);
   }
   void main(){
     gl_FragColor=.25*(tap(vec2(1.,1.))+tap(vec2(-1.,1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,-1.)));
   }`)
 const axis={value:new T.Vector2()},source={value:a.texture}
 // 13-tap Gaussian, sigma 2.25. Linear filtering evaluates each pair
 // at its weighted mean, preserving the sum even near a tile boundary.
 const soften=material({axis,source},`
   uniform sampler2D source;
   uniform vec2 axis;
   vec4 pair(float n){
     return texture2D(source,co+axis*n)+texture2D(source,co-axis*n);
   }
   void main(){
     gl_FragColor=.17794521*texture2D(source,co)
       +.28108112*pair(1.426463)+.10979870*pair(3.333731)+.02014758*pair(5.252293);
   }`)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),gather)
 quad.frustumCulled=false;scene.add(quad)
 function run(renderer,dims,ortho){
    const w=Math.ceil(dims.x*.5),h=Math.ceil(dims.y*.5)
    const r=Math.min(1.15,Math.max(.47,shared.scale.value*.000777))
    a.setSize(w,h);b.setSize(w,h)
    quad.material=gather;renderer.setRenderTarget(a);renderer.render(scene,ortho)
    quad.material=soften
    source.value=a.texture;axis.value.set(r/w,0)
    renderer.setRenderTarget(b);renderer.render(scene,ortho)
    source.value=b.texture;axis.value.set(0,r/h)
    renderer.setRenderTarget(a);renderer.render(scene,ortho)
    shared.soft.value=a.texture
 }
 return {run,release(){a.dispose();b.dispose();shared.soft.value=null}}
}

// Estimate contact shade in eye space, soften
// stair steps at high-contrast edges and bloom only the brightest paint.
// The low-energy path can always draw directly to the canvas.
export function glaze(renderer) {
  const ok = renderer.capabilities.isWebGL2 && !matchMedia('(prefers-reduced-motion: reduce)').matches
  let enabled = ok,
    rt,
    screen,
    ortho,
    uniforms,
    background
  const sight = viewfinder()
  const dims = new T.Vector2()
  function setup() {
    const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
    // Only request a resolve if the colour and depth attachments share a
    // sample count. Keep the native single-sample path on small GPUs.
    const gl=renderer.getContext()
    const supported=type=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,type,gl.SAMPLES)||[])
    const count=ok && T.WebGLMultisampleRenderTarget && !new URLSearchParams(location.search).has('lean')
      ? Math.max(0,...supported(gl.RGBA8).filter(n=>n<=4&&supported(gl.DEPTH_COMPONENT24).includes(n))) : 0
    const Target=count>1 ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget
    rt = new Target(1, 1, {
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      stencilBuffer: false,
      depthTexture: depth,
      depthBuffer: true,
      generateMipmaps: false
    })
    if(count>1)rt.samples=count
    rt.texture.encoding = T.sRGBEncoding
    uniforms = {
      frame: {value: rt.texture},
      soft:{value:null},
      depth: {value: depth},
      stepUV: {value: new T.Vector2(1, 1)},
      clip: {value: new T.Vector2(0.1, 300)},
      scale: {value: 1},
      amount: {value: 0.642},
      focus: {value:0},
      lensRange: {value:1}
    }
    const mat = new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 co;void main(){co=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 co;
      uniform sampler2D frame,depth,soft;
      uniform vec2 clip,stepUV;
      uniform float scale,amount,focus,lensRange;
      float depthAt(vec2 uv){
        float d=texture2D(depth,uv).r;
        return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
      }
      float shadePair(float z,vec2 dir,float reach){
        // Opposite samples cancel flat surfaces at an angle.
        float a=z-depthAt(co+dir*stepUV);
        float b=z-depthAt(co-dir*stepUV);
        float g=clamp((a+b)/reach-.016,0.,1.);
        float sp=abs(a-b);
        float close=1.-smoothstep(reach,reach*2.8,sp);
        float edge=max(a,b);
        float inside=clamp(edge/reach-.056,0.,1.)*(1.-smoothstep(reach*1.3,reach*2.2,abs(edge)));
        return mix(.265*inside,g,close)*(1.-smoothstep(reach*1.24,reach*3.1,min(a,b)));
      }
      const vec3 C=vec3(.299,.587,.114);
      vec3 aa(vec3 c){
        vec3 e=texture2D(frame,co+vec2(stepUV.x,0.)).rgb;
        vec3 w=texture2D(frame,co-vec2(stepUV.x,0.)).rgb;
        vec3 n=texture2D(frame,co+vec2(0.,stepUV.y)).rgb;
        vec3 s=texture2D(frame,co-vec2(0.,stepUV.y)).rgb;
        vec3 mean=(e+w+n+s)*.25;
        float energy=dot(abs(e-w)+abs(n-s),C);
        float outline=dot(abs(mean-c),C);
        return mix(c,mean,clamp(energy*.677+outline*1.23-.083,0.,.263));
      }
      vec3 scatter(vec2 d){
        vec3 p=texture2D(frame,co+d*stepUV).rgb;
        float lit=max(max(p.r,p.g),p.b);
        return p*smoothstep(.91,1.,lit)*smoothstep(.565,1.,dot(p,C));
      }
      void main(){
        vec3 raw=texture2D(frame,co).rgb;
        float z=depthAt(co);
        vec3 c=aa(raw);
        if(z<min(75.,clip.y*.88)){
          float r=clamp(scale/max(1.,z)*.329,3.4,14.);
          float g=z*r/scale;
          float a=shadePair(z,vec2(1.,.08)*r,1.3*g)+shadePair(z,vec2(.08,-1.)*r,1.28*g);
          a+=shadePair(z,vec2(.562,.552)*r,.94*g)+shadePair(z,vec2(-.551,.56)*r,.936*g);
          a+=shadePair(z,vec2(.121,.329)*r,.484*g)+shadePair(z,vec2(-.355,.11)*r,.414*g);
          c*=1.-vec3(.083,.105,.11)*min(a,1.72)*amount*(1.-smoothstep(31.,47.,z));
        }
        vec3 l=scatter(vec2(1.8,2.1))+scatter(vec2(-2.,-1.8))+scatter(vec2(5.,-3.))+scatter(vec2(-4.5,3.8));
        l+=scatter(vec2(9.,1.))+scatter(vec2(-7.,-6.));
        c+=(1.-c)*l*vec3(.023,.019,.012);
        // A sharp foreground never contributes to blurred background colour.
        if(focus>0. && z>focus+1.36*lensRange){
          vec4 tint=texture2D(soft,co);
          float f=smoothstep(1.36,5.63,(z-focus)/lensRange)*smoothstep(.04,.29,tint.a);
          vec3 b=tint.rgb/max(tint.a,.04);
          c=mix(c,mix(b,vec3(dot(b,C)),.145)*.942+vec3(.014,.021,.035),f);
        }
        float v=dot(co-.5,co-.5);
        c*=1.022-.072*v;
        c=mix(c,vec3(.145,.103,.25),.027*smoothstep(.16,.52,v));
        gl_FragColor=vec4(c,1.);
      }`
    })
    screen = new T.Scene()
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
    quad.frustumCulled = false
    screen.add(quad)
  }
  const draw = (world, camera, focus=0, macro=false) => {
    if (!enabled) {
      if (sight.active(world)) sight.draw(renderer,world,camera)
      else renderer.render(world, camera)
      return
    }
    if (!screen) setup()
    renderer.getDrawingBufferSize(dims)
    if (rt.width !== dims.x || rt.height !== dims.y) {
      rt.setSize(dims.x, dims.y)
      uniforms.stepUV.value.set(1 / dims.x, 1 / dims.y)
    }
    // The paper ornaments are a hand's breadth in front of the bookcase.
    // Reserve the near 0.17 units for their swivelling parts and two stamps.
    uniforms.lensRange.value=macro?.125:1
    uniforms.focus.value=Number.isFinite(focus)?focus:0
    uniforms.scale.value = dims.y / (Math.tan((camera.fov * Math.PI) / 360) * 2)
    uniforms.clip.value.set(camera.near, camera.far)
    renderer.setRenderTarget(rt)
    if (sight.active(world)) sight.draw(renderer,world,camera)
    else renderer.render(world, camera)
    if(uniforms.focus.value>0){
       background??=farField(uniforms)
       background.run(renderer,dims,ortho)
    }
    renderer.setRenderTarget(null)
    renderer.render(screen, ortho)
  }
  return {
    draw, sight,
    get samples(){return rt?.samples||1},
    on: v => {
      enabled = ok && v
      if (!enabled){rt?.dispose();background?.release()}
    },
    get enabled() {
      return enabled
    }
  }
}
