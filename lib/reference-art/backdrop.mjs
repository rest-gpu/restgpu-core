/* Original public IDLEX shader backdrop, isolated from app/API/runtime. */
import {createIllustrationRuntime} from './adapter.mjs';
const factories={58385:e=>{"use strict";var t=e.i(43476),a=e.i(71645),s=e.i(47061),r=e.i(75157);let n={light:{base:"#f6f7f4",a:"#c8f25a",b:"#a9d8ff",c:"#ffbcd9",strength:.3,fallback:"radial-gradient(60% 70% at 20% 80%, #c8f25a33, transparent 70%), radial-gradient(40% 50% at 85% 20%, #a9d8ff2e, transparent 70%), radial-gradient(30% 40% at 80% 90%, #ffbcd926, transparent 70%), #f6f7f4"},dark:{base:"#0c0e0d",a:"#c8f25a",b:"#a9d8ff",c:"#ffbcd9",strength:.13,fallback:"radial-gradient(60% 70% at 20% 80%, #c8f25a1f, transparent 70%), radial-gradient(40% 50% at 85% 20%, #a9d8ff14, transparent 70%), radial-gradient(30% 40% at 80% 90%, #ffbcd912, transparent 70%), #0c0e0d"}},l=`precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uStrength;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.05;

  vec2 q = vec2(fbm(p * 1.3 + t), fbm(p * 1.3 - t + 3.1));
  float n = fbm(p * 1.1 + q * 1.5 + vec2(t * 0.7, -t * 0.4));

  vec2 c1 = vec2((0.22 + 0.12 * sin(t * 2.1)) * aspect, 0.22 + 0.12 * cos(t * 1.7));
  vec2 c2 = vec2((0.80 + 0.10 * cos(t * 1.3)) * aspect, 0.78 + 0.10 * sin(t * 1.9));
  float l1 = exp(-dot(p - c1, p - c1) * 2.6);
  float l2 = exp(-dot(p - c2, p - c2) * 4.2);
  vec2 c3 = vec2((0.72 + 0.08 * sin(t * 1.1 + 2.0)) * aspect, 0.16 + 0.08 * cos(t * 1.5));
  float l3 = exp(-dot(p - c3, p - c3) * 6.0);

  vec3 col = uBase;
  col = mix(col, uA, clamp(uStrength * (l1 * 0.85 + n * 0.1), 0.0, 1.0));
  // lime leads; sky and pink are smaller, softer lights
  col = mix(col, uB, clamp(uStrength * 1.05 * l2 * (0.55 + 0.45 * n), 0.0, 1.0));
  col = mix(col, uC, clamp(uStrength * 0.8 * l3 * (0.6 + 0.4 * n), 0.0, 1.0));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * (1.5 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;function i(e){let t=parseInt(e.slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(255&t)/255]}e.s(["f",0,function({tone:e="light",className:o}){let c=(0,a.useRef)(null);return(0,a.useEffect)(()=>{let t,a,r=c.current;if(!r)return;let o=!1,d=new IntersectionObserver(([c])=>{c.isIntersecting&&(d.disconnect(),a=(0,s.f)(()=>{o||(t=function(e,t){let a=n[t],s=document.createElement("canvas");s.setAttribute("aria-hidden","true"),s.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .8s ease-out";let r=s.getContext("webgl",{antialias:!1,alpha:!1,depth:!1,powerPreference:"low-power"});if(!r)return;e.appendChild(s);let o=(e,t)=>{let a=r.createShader(e);return r.shaderSource(a,t),r.compileShader(a),a},c=o(r.VERTEX_SHADER,"attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"),d=o(r.FRAGMENT_SHADER,l),u=r.createProgram();if(r.attachShader(u,c),r.attachShader(u,d),r.linkProgram(u),!r.getProgramParameter(u,r.LINK_STATUS))return void s.remove();r.useProgram(u);let m=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,m),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW);let f=r.getAttribLocation(u,"p");r.enableVertexAttribArray(f),r.vertexAttribPointer(f,2,r.FLOAT,!1,0,0),r.uniform3fv(r.getUniformLocation(u,"uBase"),i(a.base)),r.uniform3fv(r.getUniformLocation(u,"uA"),i(a.a)),r.uniform3fv(r.getUniformLocation(u,"uB"),i(a.b)),r.uniform3fv(r.getUniformLocation(u,"uC"),i(a.c)),r.uniform1f(r.getUniformLocation(u,"uStrength"),a.strength);let x=r.getUniformLocation(u,"uRes"),p=r.getUniformLocation(u,"uTime"),h=()=>{let t=Math.max(1,Math.round(.35*e.clientWidth)),a=Math.max(1,Math.round(.35*e.clientHeight));(s.width!==t||s.height!==a)&&(s.width=t,s.height=a,r.viewport(0,0,t,a),r.uniform2f(x,t,a))},g=performance.now()-6e4*Math.random(),y=e=>{r.uniform1f(p,(e-g)/1e3),r.drawArrays(r.TRIANGLES,0,3)},b=window.matchMedia("(prefers-reduced-motion: reduce)").matches,j=0,w=0,v=!1,N=e=>{j=requestAnimationFrame(N),e-w<33||(w=e,y(e))},k=()=>{cancelAnimationFrame(j),j=0,!v||document.hidden||b||(j=requestAnimationFrame(N))};h(),y(performance.now()),requestAnimationFrame(()=>s.style.opacity="1");let z=new ResizeObserver(()=>{h(),y(performance.now())});z.observe(e);let S=new IntersectionObserver(([e])=>{v=e.isIntersecting,k()});S.observe(e),document.addEventListener("visibilitychange",k);let _=e=>{e.preventDefault(),cancelAnimationFrame(j)};return s.addEventListener("webglcontextlost",_),()=>{cancelAnimationFrame(j),z.disconnect(),S.disconnect(),document.removeEventListener("visibilitychange",k),s.removeEventListener("webglcontextlost",_),r.deleteBuffer(m),r.deleteProgram(u),r.deleteShader(c),r.deleteShader(d),r.getExtension("WEBGL_lose_context")?.loseContext(),s.remove()}}(r,e))},600))},{rootMargin:"300px 0px"});return d.observe(r),()=>{o=!0,d.disconnect(),a?.(),t?.()}},[e]),(0,t.jsx)("div",{ref:c,"aria-hidden":"true",className:(0,r.f)("pointer-events-none absolute inset-0 -z-10 overflow-hidden",o),style:{background:n[e].fallback}})}])},
47061:e=>{"use strict";e.s(["f",0,function(e,t=1200){let a,s=0,r="function"==typeof window.requestIdleCallback,n=()=>{r?s=window.requestIdleCallback(e,{timeout:t}):a=setTimeout(e,200)};return"complete"===document.readyState?n():window.addEventListener("load",n,{once:!0}),()=>{window.removeEventListener("load",n),r&&window.cancelIdleCallback(s),clearTimeout(a)}}])},75157:e=>e.s(['f',0,(...classes)=>classes.filter(Boolean).join(' ')])};
export const OriginalBackdrop=createIllustrationRuntime(factories)(58385).f;
