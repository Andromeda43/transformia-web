var e=1.2,t=.7,n=.015,r=[`#1e3fd8`,`#f6f8ff`,`#a5d8ff`,`#38bdf8`],i=` =+xX0S8#@`,a=`"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,o={horizon:0,pinch:1,rise:2,eclipse:3},s={none:0,wave:1,burst:2},c=`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,l=`
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`,ee=`#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform int uShape;
uniform vec3 uRamp[8];
uniform int uCount;
uniform float uScale;
uniform float uSoftness;
uniform float uFlow;
uniform vec2 uSeed;
uniform vec4 uTrail[24];
uniform float uRadius;
uniform vec4 uClicks[4];
uniform int uClickEffect;
uniform float uIntro;
uniform float uFrame;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outAux;
${l}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 horizon(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 1.0);
  float x = p.x / span;
  float arch = -0.17 - 0.2 * x * x + 0.02 * sin(time * 0.6);
  float soft = mix(0.05, 0.22, uSoftness);
  float edge = p.y - arch;
  float rim = 0.38 * smoothstep(-soft, 0.42, edge);
  vec2 sun = vec2(0.08 * sin(time * 0.31) * span, 0.58);
  float spread = length((p - sun) / vec2(0.95 * span, 0.75));
  float sky = mix(0.55, 1.0, smoothstep(0.2, 0.95, spread));
  order = clamp(edge * 1.3, 0.0, 1.0);
  return vec3(rim, sky, smoothstep(0.18, 0.62, edge));
}

vec3 pinch(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 0.75);
  float x = p.x / span;
  float sway = 0.02 * sin(x * 1.7 + time * 0.55);
  float breathe = 1.0 + 0.06 * sin(time * 0.8);
  float width = (0.13 + 0.22 * x * x) * breathe * mix(0.85, 1.2, uSoftness);
  float y = abs(p.y - sway) / width;
  float t = exp(-pow(y, 2.2)) * (0.42 + 0.58 * exp(-x * x * 1.8));
  order = clamp(abs(p.y - sway) * 2.4 + abs(x) * 0.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 rise(vec2 p, float time, out float order) {
  float wide = max(uAspect, 0.9);
  vec2 center = vec2(0.05 * sin(time * 0.45) * wide, -0.7);
  vec2 radius = vec2(0.82 * wide, 0.64 * (1.0 + 0.04 * sin(time * 0.8)));
  float d = length((p - center) / radius);
  float soft = mix(0.6, 1.15, uSoftness);
  float t = clamp(pow(clamp(1.0 - d, 0.0, 1.0), soft) * 1.35, 0.0, 1.0);
  order = clamp((d - 0.2) * 1.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 eclipse(vec2 p, float time, out float order) {
  float fit = min(1.0, uAspect * 1.25);
  float r = 0.23 * fit * (1.0 + 0.015 * sin(time * 0.9));
  float angle = atan(p.y, p.x);
  float rays = noise(vec2(cos(angle), sin(angle)) * 2.2 + time * 0.08) * 0.8 + 0.6;
  float d = length(p) - r;
  float reach = mix(0.07, 0.15, uSoftness) * rays * fit;
  float t = smoothstep(-0.006, 0.006 + 0.02 * uSoftness, d) * exp(-max(d, 0.0) / reach);
  order = clamp(d * 2.0, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec4 tone(float t) {
  float x = smoothstep(0.3, 1.0, t) * float(uCount - 1);
  int index = int(floor(x));
  return vec4(mix(uRamp[index], uRamp[min(index + 1, uCount - 1)], fract(x)), smoothstep(0.0, 0.38, t));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float time = uTime;
  vec2 q = p / uScale;
  vec2 warp = vec2(
    noise(q * 1.6 + uSeed + vec2(0.0, time * 0.3)),
    noise(q * 1.6 + uSeed.yx + vec2(4.3, -time * 0.24))
  ) - 0.5;
  q += warp * uFlow * (uShape == 3 ? 0.04 : 0.18);
  float order = 0.0;
  vec3 shape;
  if (uShape == 0) shape = horizon(q, time, order);
  else if (uShape == 1) shape = pinch(q, time, order);
  else if (uShape == 2) shape = rise(q, time, order);
  else shape = eclipse(q, time, order);

  float reveal = clamp((uIntro * 1.45 - order) / 0.45, 0.0, 1.0);
  reveal = reveal * reveal * (3.0 - 2.0 * reveal);

  float scramble = 0.0;
  for (int i = 0; i < 24; i++) {
    vec4 point = uTrail[i];
    if (point.z <= 0.0) continue;
    vec2 d = p - point.xy;
    scramble = max(scramble, point.z * exp(-dot(d, d) / (uRadius * uRadius)));
  }
  for (int i = 0; i < 4; i++) {
    vec4 c = uClicks[i];
    if (c.w <= 0.0) continue;
    float d = length(p - c.xy);
    if (uClickEffect == 1) {
      scramble = max(scramble, exp(-pow((d - c.z * 0.75) / 0.06, 2.0)) * c.w);
    } else if (uClickEffect == 2) {
      float size = 0.08 + 0.22 * (1.0 - exp(-c.z * 5.0));
      scramble = max(scramble, (1.0 - smoothstep(size * 0.6, size, d)) * c.w);
    }
  }
  vec2 t = clamp(shape.xy * mix(0.7, 1.0, reveal), 0.0, 1.0);
  vec4 mixed = mix(tone(t.x), tone(t.y), shape.z);
  vec3 color = encode(labToRgb(mixed.rgb));
  float alpha = mixed.a * reveal;
  float dither = (hash12(gl_FragCoord.xy + uFrame * 13.7) - 0.5) / 255.0;
  outColor = clamp(vec4(color * alpha + dither, alpha + dither), 0.0, 1.0);
  outAux = vec4(reveal, scramble, 0.0, 1.0);
}`,u=`
uniform sampler2D uField;
uniform sampler2D uAux;
uniform sampler2D uAtlas;
uniform vec2 uResolution;
uniform vec2 uCell;
uniform vec2 uOffset;
uniform vec2 uAtlasGrid;
uniform float uCount;
uniform float uDensity;
uniform float uOpacity;
uniform float uFlicker;
uniform float uDepth;
uniform float uGlyphTime;
uniform float uSeedValue;
uniform float uLight;
${l}
float sampleGlyph(float index, vec2 local, vec2 coord, float soft) {
  float column = mod(index, uAtlasGrid.x);
  float row = floor(index / uAtlasGrid.x);
  vec2 atlasUv = vec2((column + local.x) / uAtlasGrid.x, (row + 1.0 - local.y) / uAtlasGrid.y);
  vec2 continuous = coord / uAtlasGrid;
  float scale = exp2(soft);
  return textureGrad(uAtlas, atlasUv, dFdx(continuous) * scale, dFdy(continuous) * scale).a;
}

vec4 glyphAt(vec2 px) {
  vec2 coord = (px - uOffset) / uCell;
  vec2 cell = floor(coord);
  vec2 local = coord - cell;
  vec2 uv = clamp(((cell + 0.5) * uCell + uOffset) / uResolution, vec2(0.0), vec2(1.0));
  vec4 field = texture(uField, uv);
  vec4 aux = texture(uAux, uv);
  vec3 visible = uLight > 0.5 ? field.rgb + (1.0 - field.a) : field.rgb;
  float luma = dot(visible, vec3(0.2126, 0.7152, 0.0722));
  float value = uLight > 0.5 ? clamp((1.0 - luma) * 1.5, 0.0, 1.0) : luma;
  float pick = hash12(cell + uSeedValue * 7.31);
  float level = hash12(cell * 1.73 + 4.1 + uSeedValue);
  float tick = floor(uGlyphTime * 9.0 + level * 9.0);
  float wobble = (hash12(cell * 2.31 + tick * 17.7) - 0.5) * uFlicker * 0.4 + (level - 0.5) * 0.1;
  float tone = clamp(pow(value, 0.75) + wobble, 0.0, 1.0);
  float index = floor(tone * (uCount - 1.0) + 0.5);
  float decode = max(aux.g, 1.0 - aux.r);
  if (decode > 0.02) {
    float frame = floor(uGlyphTime * 20.0);
    if (hash12(cell * 3.7 + frame * 5.3) < decode * 1.25) index = 1.0 + floor(hash12(cell + frame * 1.37) * (uCount - 1.0));
  }
  float present = step(pick, uDensity * mix(1.0, 0.3 + tone * 1.1, 0.55));
  float cutoff = smoothstep(0.03, 0.1, value);
  float focus = step(hash12(cell * 0.71 + 9.2 + uSeedValue), uDepth);
  float coverage = sampleGlyph(index, local, coord, focus * 1.2);
  float alpha = uOpacity * present * cutoff * coverage * mix(1.0, 0.35 + 0.65 * level, 0.55) * (1.0 - focus * 0.5);
  if (uLight < 0.5) {
    vec3 light = field.rgb * 0.55 + vec3(0.03) * field.a;
    return vec4(light * alpha, 0.6 * field.a * alpha);
  }
  vec3 ink = visible * 0.8;
  return vec4(ink * alpha, alpha);
}
`,te=`#version 300 es
precision highp float;
uniform float uDownscale;
in vec2 vUv;
out vec4 outColor;
${u}
void main() {
  outColor = glyphAt(gl_FragCoord.xy * uDownscale);
}`,ne=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 sum = texture(uSource, vUv) * 0.2270270270;
  sum += texture(uSource, vUv + uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv - uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv + uStep * 3.2307692308) * 0.0702702703;
  sum += texture(uSource, vUv - uStep * 3.2307692308) * 0.0702702703;
  outColor = sum;
}`,re=`#version 300 es
precision highp float;
uniform sampler2D uHalo;
uniform float uGlow;
uniform float uGradient;
uniform float uGrain;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;
${u}
void main() {
  vec4 base = texture(uField, vUv) * uGradient;
  vec4 glyph = glyphAt(gl_FragCoord.xy);
  vec4 halo = texture(uHalo, vUv) * uGlow;
  vec4 color;
  if (uLight < 0.5) {
    color = base + glyph + halo;
  } else {
    color = glyph + base * (1.0 - glyph.a);
    color += halo * 0.6 * (1.0 - color.a);
  }
  float grain = (hash12(gl_FragCoord.xy + uFrame * vec2(17.0, 59.0)) + hash12(gl_FragCoord.xy * 1.31 + uFrame * 7.0) - 1.0) * uGrain;
  float body = clamp(color.a, 0.0, 1.0);
  color.rgb += grain * (0.25 + body) * 0.5;
  color.a = clamp(color.a, 0.0, 1.0);
  color.rgb = clamp(color.rgb, 0.0, color.a);
  outColor = color;
}`,d=(e,t,n)=>Math.min(n,Math.max(t,e)),f=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,ie=([e,t,n])=>{let r=f(e),i=f(t),a=f(n),o=Math.cbrt(.4122214708*r+.5363325363*i+.0514459929*a),s=Math.cbrt(.2119034982*r+.6806995451*i+.1073969566*a),c=Math.cbrt(.0883024619*r+.2817188376*i+.6299787005*a);return[.2104542553*o+.793617785*s-.0040720468*c,1.9779984951*o-2.428592205*s+.4505937099*c,.0259040371*o+.7827717662*s-.808675766*c]},p=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),r):null},m=(e,t)=>{let n=p(e,e.VERTEX_SHADER,c),r=p(e,e.FRAGMENT_SHADER,t),i=e.createProgram();return!n||!r||!i?null:(e.attachShader(i,n),e.attachShader(i,r),e.linkProgram(i),e.deleteShader(n),e.deleteShader(r),{program:i,uniforms:{}})},h=(e,t)=>{if(!e.getProgramParameter(t.program,e.LINK_STATUS))return!1;let n=e.getProgramParameter(t.program,e.ACTIVE_UNIFORMS);for(let r=0;r<n;r++){let n=e.getActiveUniform(t.program,r);if(!n)continue;let i=n.name.replace(/\[0\]$/,``);t.uniforms[i]=e.getUniformLocation(t.program,i)}return!0},g=(e,t)=>({textures:Array.from({length:t},()=>{let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t}),framebuffer:e.createFramebuffer(),width:0,height:0}),_=(e,t,n,r)=>{(t.width!==n||t.height!==r)&&(t.width=n,t.height=r,e.bindFramebuffer(e.FRAMEBUFFER,t.framebuffer),t.textures.forEach((t,i)=>{e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,t,0)}),e.bindFramebuffer(e.FRAMEBUFFER,null))},ae=(e,t,n)=>{let r=[...new Set([...t].filter(e=>e!==`
`&&e!==`\r`))];r.length||r.push(` `);let i=`300 78px ${n}`,a=Math.min(16,r.length),o=Math.ceil(r.length/a),s=document.createElement(`canvas`);s.width=60*a,s.height=100*o;let c=s.getContext(`2d`);c&&(c.font=i,c.textAlign=`center`,c.textBaseline=`middle`,c.fillStyle=`#fff`,r.forEach((e,t)=>{let n=t%a,r=Math.floor(t/a);c.fillText(e,n*60+30,r*100+50+3)}));let l=e.createTexture();return e.bindTexture(e.TEXTURE_2D,l),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,s),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),{texture:l,count:r.length,grid:[a,o]}};function oe(c,l,u={}){let{colors:f=r,shape:p=`horizon`,characters:oe=i,cellSize:se=18,density:ce=.8,glyphOpacity:le=.85,glow:ue=.2,depthOfField:de=0,flicker:et=.2,softness:tt=.5,scale:nt=1,flow:rt=.5,speed:it=1,gradientOpacity:at=.9,grain:ot=.08,variation:st=0,mouseInteraction:ct=!0,scrambleRadius:lt=.1,clickEffect:ut=`wave`,intro:dt=!0,lightMode:en=!1,fontFamily:tn=a,dpr:nn}=u,v=(Array.isArray(f)&&f.length?f:r).slice(0,8),y={colors:v.length>1?v:[v[0],v[0]],shape:o[p]??0,characters:oe||i,cellSize:d(se,6,64),density:d(ce,0,1),glyphOpacity:d(le,0,1),glow:d(ue,0,2),depthOfField:d(de,0,1),flicker:d(et,0,1),softness:d(tt,0,1),scale:d(nt,.4,2.5),flow:d(rt,0,2),speed:Math.max(0,it),gradientOpacity:d(at,0,1),grain:d(ot,0,.4),variation:Math.max(0,st),mouseInteraction:ct,scrambleRadius:d(lt,.02,.4),clickEffect:s[ut]??1,intro:dt,lightMode:en,fontFamily:tn||a,dpr:nn},b=l.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!b)return null;let x=b.getExtension(`KHR_parallel_shader_compile`),S=m(b,ee),C=m(b,te),w=m(b,ne),T=m(b,re);if(!S||!C||!w||!T)return null;let E=[S,C,w,T];if(!x&&!E.every(e=>h(b,e)))return E.forEach(e=>b.deleteProgram(e.program)),null;let rn=b.createVertexArray(),D=g(b,2),O=g(b,1),k=g(b,1),A=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0}),j=new Map,an=e=>{let t=String(e),n=j.get(t);if(n)return n;let r=[0,0,0];if(A){A.clearRect(0,0,1,1),A.fillStyle=`#000000`,A.fillStyle=t,A.fillRect(0,0,1,1);let[e,n,i]=A.getImageData(0,0,1,1).data;r=[e/255,n/255,i/255]}return j.set(t,r),r},M=u.quieto??window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,N={width:1,height:1,ratio:1},on=new Float32Array(24),P=new Float32Array(16),F=[],I=new Float32Array(96),L=[],R={x:0,y:0,inside:!1},z=null,B=``,V=``,sn=0,H=0,U=y.intro&&!M?0:1,W=0,G=0,K=0,q=0,J=!0,Y=!1,X=!x,cn=()=>!x||E.every(e=>b.getProgramParameter(e.program,x.COMPLETION_STATUS_KHR)),ln=()=>{b.isContextLost()||(!X&&!cn()?requestAnimationFrame(ln):E.forEach(e=>b.deleteProgram(e.program)))},un=()=>{let e=y,t=`${e.fontFamily}|${e.characters}`;t===B&&z||(B=t,z&&b.deleteTexture(z.texture),z=ae(b,e.characters,e.fontFamily),document.fonts?.load?.(`300 64px ${e.fontFamily}`,e.characters).then(()=>{Y||B!==t||(z&&b.deleteTexture(z.texture),z=ae(b,e.characters,e.fontFamily),Z())},()=>{}))},dn=()=>{let e=y,t=e.colors.join(`,`);t!==V&&(V=t,e.colors.forEach((e,t)=>on.set(ie(an(e)),t*3)))},er=(e,t,n)=>{if(!z)return;let r=y,i=e.uniforms,a=r.cellSize*N.ratio,o=a*.6;b.activeTexture(b.TEXTURE0),b.bindTexture(b.TEXTURE_2D,D.textures[0]),b.uniform1i(i.uField,0),b.activeTexture(b.TEXTURE1),b.bindTexture(b.TEXTURE_2D,D.textures[1]),b.uniform1i(i.uAux,1),b.activeTexture(b.TEXTURE2),b.bindTexture(b.TEXTURE_2D,z.texture),b.uniform1i(i.uAtlas,2),b.uniform2f(i.uResolution,t,n),b.uniform2f(i.uCell,o,a),b.uniform2f(i.uOffset,(t-Math.ceil(t/o)*o)/2,(n-Math.ceil(n/a)*a)/2),b.uniform2f(i.uAtlasGrid,z.grid[0],z.grid[1]),b.uniform1f(i.uCount,z.count),b.uniform1f(i.uDensity,r.density),b.uniform1f(i.uOpacity,r.glyphOpacity),b.uniform1f(i.uFlicker,M?0:r.flicker),b.uniform1f(i.uDepth,r.depthOfField),b.uniform1f(i.uGlyphTime,H),b.uniform1f(i.uSeedValue,r.variation),b.uniform1f(i.uLight,+!!r.lightMode)},Z=()=>{if(!X)return;let e=y,t=N.width/N.height;un(),dn(),b.bindVertexArray(rn),b.disable(b.BLEND),b.bindFramebuffer(b.FRAMEBUFFER,D.framebuffer),b.drawBuffers([b.COLOR_ATTACHMENT0,b.COLOR_ATTACHMENT1]),b.viewport(0,0,D.width,D.height),b.useProgram(S.program);let n=S.uniforms;b.uniform1f(n.uAspect,t),b.uniform1f(n.uTime,sn),b.uniform1i(n.uShape,e.shape),b.uniform3fv(n.uRamp,on),b.uniform1i(n.uCount,e.colors.length),b.uniform1f(n.uScale,e.scale),b.uniform1f(n.uSoftness,e.softness),b.uniform1f(n.uFlow,e.flow),b.uniform2f(n.uSeed,e.variation*3.17,e.variation*1.91),b.uniform4fv(n.uTrail,I),b.uniform1f(n.uRadius,e.scrambleRadius),b.uniform4fv(n.uClicks,P),b.uniform1i(n.uClickEffect,e.clickEffect),b.uniform1f(n.uIntro,U),b.uniform1f(n.uFrame,W),b.drawArrays(b.TRIANGLES,0,3);let r=e.glow>.001;r&&(b.bindFramebuffer(b.FRAMEBUFFER,O.framebuffer),b.drawBuffers([b.COLOR_ATTACHMENT0]),b.viewport(0,0,O.width,O.height),b.useProgram(C.program),er(C,l.width,l.height),b.uniform1f(C.uniforms.uDownscale,l.width/O.width),b.drawArrays(b.TRIANGLES,0,3),b.useProgram(w.program),b.activeTexture(b.TEXTURE0),b.uniform1i(w.uniforms.uSource,0),b.bindFramebuffer(b.FRAMEBUFFER,k.framebuffer),b.bindTexture(b.TEXTURE_2D,O.textures[0]),b.uniform2f(w.uniforms.uStep,1/O.width,0),b.drawArrays(b.TRIANGLES,0,3),b.bindFramebuffer(b.FRAMEBUFFER,O.framebuffer),b.bindTexture(b.TEXTURE_2D,k.textures[0]),b.uniform2f(w.uniforms.uStep,0,1/O.height),b.drawArrays(b.TRIANGLES,0,3)),b.bindFramebuffer(b.FRAMEBUFFER,null),b.viewport(0,0,l.width,l.height),b.useProgram(T.program),er(T,l.width,l.height);let i=T.uniforms;b.activeTexture(b.TEXTURE3),b.bindTexture(b.TEXTURE_2D,O.textures[0]),b.uniform1i(i.uHalo,3),b.uniform1f(i.uGlow,r?e.glow:0),b.uniform1f(i.uGradient,e.gradientOpacity),b.uniform1f(i.uGrain,e.grain),b.uniform1f(i.uFrame,W),b.drawArrays(b.TRIANGLES,0,3)},tr=()=>{let e=y;N.width=Math.max(1,c.clientWidth),N.height=Math.max(1,c.clientHeight),N.ratio=Math.min(e.dpr||window.devicePixelRatio||1,1.5),l.width=Math.max(1,Math.round(N.width*N.ratio)),l.height=Math.max(1,Math.round(N.height*N.ratio)),_(b,D,Math.max(1,Math.round(l.width/2)),Math.max(1,Math.round(l.height/2)));let t=Math.max(1,Math.round(l.width/4)),n=Math.max(1,Math.round(l.height/4));_(b,O,t,n),_(b,k,t,n),Z(),$()},nr=n=>{for(L.forEach(e=>{e.age+=n});L.length&&L[L.length-1].age>t;)L.pop();for(let e=0;e<24;e++){let n=L[e];if(!n){I[e*4+2]=0;continue}let r=1-n.age/t;I.set([n.x,n.y,r*r,0],e*4)}for(F.forEach(e=>{e.age+=n});F.length&&F[F.length-1].age>e;)F.pop();for(let t=0;t<4;t++){let n=F[t];if(!n){P[t*4+3]=0;continue}let r=n.age/e,i=Math.min(1,n.age/.08)*(1-r)*(1-r);P.set([n.x,n.y,n.age,i],t*4)}},Q=e=>{if(K=0,Y||!J||document.hidden)return;if(!X){if(!b.isContextLost()&&!cn()){K=requestAnimationFrame(Q);return}if(!E.every(e=>h(b,e))){lr();return}X=!0}let t=y,n=q?d((e-q)/1e3,.001,.05):1/60;q=e,M||(sn+=n*t.speed*.5,H+=n*Math.max(t.speed,.15)),U<1&&(U=Math.min(1,U+n/2.4)),G+=n,!M&&G>1/24&&(G=0,W=(W+1)%97),nr(n),Z(),!M||U<1||F.length>0||L.length>0?K=requestAnimationFrame(Q):q=0};function $(){!K&&!Y&&J&&!document.hidden&&(K=requestAnimationFrame(Q))}let rr=e=>{let t=c.getBoundingClientRect(),n=(e.clientX-t.left)/Math.max(1,t.width),r=1-(e.clientY-t.top)/Math.max(1,t.height),i=t.width/Math.max(1,t.height);R.inside=n>=0&&n<=1&&r>=0&&r<=1,R.x=(n-.5)*i,R.y=r-.5},ir=e=>{rr(e);let t=y;if(!R.inside||!t.mouseInteraction||M)return;let r=L[0],i=r?Math.hypot(R.x-r.x,R.y-r.y):1/0;if(!(i<n)){if(r&&r.age<.1){let e=Math.min(6,Math.floor(i/(n*2)));for(let t=1;t<=e;t++){let n=t/(e+1);L.unshift({x:r.x+(R.x-r.x)*n,y:r.y+(R.y-r.y)*n,age:0})}}L.unshift({x:R.x,y:R.y,age:0}),L.length=Math.min(L.length,24),$()}},ar=e=>{rr(e);let t=y;R.inside&&t.clickEffect&&!M&&(F.unshift({x:R.x,y:R.y,age:0}),F.length>4&&F.pop(),$())},or=()=>{q=0,$()},sr=new ResizeObserver(tr);sr.observe(c);let cr=new IntersectionObserver(e=>{(J=e.some(e=>e.isIntersecting))&&(q=0,$())});cr.observe(c),window.addEventListener(`pointermove`,ir,{passive:!0}),window.addEventListener(`pointerdown`,ar,{passive:!0}),document.addEventListener(`visibilitychange`,or),tr();let lr=()=>{Y||(Y=!0,cancelAnimationFrame(K),sr.disconnect(),cr.disconnect(),window.removeEventListener(`pointermove`,ir),window.removeEventListener(`pointerdown`,ar),document.removeEventListener(`visibilitychange`,or),[D,O,k].forEach(e=>{e.textures.forEach(e=>b.deleteTexture(e)),b.deleteFramebuffer(e.framebuffer)}),z&&b.deleteTexture(z.texture),b.deleteVertexArray(rn),l.isConnected?ln():(E.forEach(e=>b.deleteProgram(e.program)),b.getExtension(`WEBGL_lose_context`)?.loseContext()))};return{dispose:lr,wake:$}}export{oe as initGradientASCII};