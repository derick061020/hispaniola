import{n as e}from"./rolldown-runtime-Bh1tDfsg.js";import{m as t,t as n}from"./react-Dws3642k.js";import{i as r,r as i}from"./gsap-PmQf9-KG.js";import{f as a}from"./meta-zPKxjyNK.js";var o=a(`arrow-up`,[[`path`,{d:`m5 12 7-7 7 7`,key:`hav0vg`}],[`path`,{d:`M12 19V5`,key:`x0mq9r`}]]);function s(e){let t=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty(`--mx`,`${e.clientX-t.left}px`),e.currentTarget.style.setProperty(`--my`,`${e.clientY-t.top}px`)}var c=e(t(),1),l=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,u=`#version 300 es
precision highp float;
uniform sampler2D uEstado;
uniform vec2 uTexel;
uniform float uAspecto;
uniform vec4 uGotas[4]; // x, y (0–1), fuerza, radio (en alto de pantalla)
in vec2 vUv;
out vec4 salida;

void main() {
  vec4 c = texture(uEstado, vUv);
  float n = texture(uEstado, vUv + vec2(0.0, uTexel.y)).r;
  float s = texture(uEstado, vUv - vec2(0.0, uTexel.y)).r;
  float e = texture(uEstado, vUv + vec2(uTexel.x, 0.0)).r;
  float o = texture(uEstado, vUv - vec2(uTexel.x, 0.0)).r;
  float h = (n + s + e + o) * 0.5 - c.g;
  h *= 0.982; // amortiguación: cuánto viaja una onda antes de morir

  for (int i = 0; i < 4; i++) {
    vec4 g = uGotas[i];
    if (g.z == 0.0) continue;
    vec2 d = vUv - g.xy;
    d.x *= uAspecto;
    float t = clamp(1.0 - length(d) / g.w, 0.0, 1.0);
    h += g.z * (0.5 - 0.5 * cos(t * 3.14159));
  }
  salida = vec4(h, c.r, 0.0, 1.0);
}
`,d=`#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTiempo;
uniform float uProf;
uniform float uScroll;
uniform vec2 uPuntero;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;
uniform vec3 uLuz;
uniform vec3 uPapel;
uniform vec3 uVelo;

uniform sampler2D uOndas;
uniform float uConOndas;
uniform vec2 uTexelOndas;

uniform sampler2D uFoto;
uniform float uFotoLista;
uniform float uFotoAspecto;
uniform vec4 uMarco;   // x, y (abajo-izquierda), ancho, alto — en píxeles del canvas
uniform float uRadio;  // esquinas de la caja, en píxeles
uniform float uExp;    // 0 = caja con aire alrededor, 1 = foto a sangre
uniform float uOrillaY; // dónde acaba la columna de agua (empieza el footer), en px del canvas

in vec2 vUv;
out vec4 salida;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 agua(float d) {
  d = clamp(d, 0.0, 1.0) * 4.0;
  if (d < 1.0) return mix(uC0, uC1, d);
  if (d < 2.0) return mix(uC1, uC2, d - 1.0);
  if (d < 3.0) return mix(uC2, uC3, d - 2.0);
  return mix(uC3, uC4, d - 3.0);
}

// Cáusticas: la red de luz que el oleaje proyecta. Iteración clásica de
// «agua tileable». ⚠️ El «- 250.0» NO es decorativo: la fórmula está calibrada
// para p lejos del origen; sin él cada término vale ~20 y la luz satura a
// blanco (pasó: la parte somera de la página salía blanca entera).
float causticas(vec2 p, float t) {
  p = mod(p, 6.2831) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 1.0);
}

float rayos(vec2 uv, float t) {
  vec2 v = uv - vec2(0.35, 1.35);
  float ang = atan(v.x, -v.y);
  float r = 0.5 + 0.5 * sin(ang * 23.0 + t * 0.35);
  r *= 0.5 + 0.5 * sin(ang * 41.0 - t * 0.22 + 1.7);
  r *= 0.6 + 0.4 * sin(ang * 9.0 + t * 0.15);
  return r * smoothstep(1.6, 0.2, length(v));
}

vec4 burbujas(vec2 uv, float aspecto, float escala, float vel, float par, float borde, float semilla) {
  vec2 p = vec2(uv.x * aspecto, uv.y) * escala;
  p.y -= uTiempo * vel + uScroll * par;
  vec2 id = floor(p);
  vec2 f = fract(p) - 0.5;
  float r = hash(id + semilla);
  if (r < 0.88) return vec4(0.0);
  float bam = sin(uTiempo * (1.2 + r) + r * 40.0) * 0.18;
  vec2 centro = vec2((hash(id + semilla + 7.0) - 0.5) * 0.5 + bam, (hash(id + semilla + 3.0) - 0.5) * 0.5);
  float radio = mix(0.07, 0.2, hash(id + semilla + 11.0));
  float dist = length(f - centro);
  float canto = smoothstep(radio + borde, radio, dist) - smoothstep(radio, radio - borde * 2.0 - 0.025, dist) * 0.82;
  float brillo = smoothstep(radio * 0.42, 0.0, length(f - centro - vec2(-radio * 0.35, radio * 0.38)));
  return vec4(uLuz, clamp(canto + brillo * 0.9, 0.0, 1.0));
}

// Caja redondeada (distancia con signo), en píxeles.
float caja(vec2 p, vec2 centro, vec2 mitad, float r) {
  vec2 q = abs(p - centro) - (mitad - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 uv = vUv;
  vec2 px = uv * uRes;
  float aspecto = uRes.x / uRes.y;

  // ── Ondas: pendiente de la superficie en este píxel ──
  vec2 pend = vec2(0.0);
  if (uConOndas > 0.5) {
    float e = texture(uOndas, uv + vec2(uTexelOndas.x, 0.0)).r;
    float o = texture(uOndas, uv - vec2(uTexelOndas.x, 0.0)).r;
    float n = texture(uOndas, uv + vec2(0.0, uTexelOndas.y)).r;
    float s = texture(uOndas, uv - vec2(0.0, uTexelOndas.y)).r;
    pend = vec2(e - o, n - s);
  }
  // Lo que se ve A TRAVÉS del agua, desviado. La pendiente entre texels vecinos
  // es del orden de 0.005: por eso el factor ronda 0.5 y no algo «prudente» como el
  // 0.035 de la 1ª prueba, que desviaba menos de un píxel y no se veía nada.
  vec2 uvR = uv + pend * 0.45;

  // ── El agua ──
  float d = uProf + (0.5 - uvR.y) * 0.14;
  vec3 col = agua(d);

  float sol = 1.0 - smoothstep(0.0, 0.55, uProf);
  float c = 0.0;
  if (sol > 0.001) {
    vec2 pc = vec2(uvR.x * aspecto, uvR.y) * 5.5;
    c = causticas(pc + vec2(0.0, uScroll * 0.6), uTiempo * 0.35);
    col += uLuz * c * 0.32 * sol * smoothstep(0.0, 0.9, uvR.y);
    col += uLuz * rayos(uvR, uTiempo) * 0.16 * sol;
  }

  vec2 dp = vec2((uv.x - uPuntero.x) * aspecto, uv.y - uPuntero.y);
  col += uLuz * exp(-dot(dp, dp) * 5.0) * mix(0.015, 0.045, uProf);

  vec2 pn = vec2(uvR.x * aspecto, uvR.y) * 70.0;
  pn.y += uTiempo * 0.6 + uScroll * 4.0;
  float mota = step(0.985, hash(floor(pn))) * smoothstep(0.35, 0.0, length(fract(pn) - 0.5));
  col += uLuz * mota * mix(0.05, 0.22, uProf);

  vec4 b1 = burbujas(uvR, aspecto, 26.0, 0.10, 2.2, 0.012, 1.0);
  vec4 b2 = burbujas(uvR, aspecto, 14.0, 0.16, 3.4, 0.02, 17.0);
  vec4 b3 = burbujas(uvR, aspecto, 6.5, 0.24, 5.0, 0.06, 41.0);
  col = mix(col, b1.rgb, b1.a * 0.14);
  col = mix(col, b2.rgb, b2.a * 0.2);
  col = mix(col, b3.rgb, b3.a * 0.11);

  float vin = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(aspecto * 0.9, 1.0)));
  col *= mix(1.0, vin, 0.25 + uProf * 0.45);

  // ── La foto del héroe ──
  if (uFotoLista > 0.5 && uMarco.w > 1.0) {
    vec2 mitad = uMarco.zw * 0.5;
    float dist = caja(px, uMarco.xy + mitad, mitad, uRadio);
    float dentro = clamp(0.5 - dist, 0.0, 1.0);

    // object-fit: cover, con el foco un poco por encima del centro (la
    // cabeza del bateador y la superficie, no la arena).
    vec2 p = (px - uMarco.xy) / uMarco.zw;
    float asp = uMarco.z / uMarco.w;
    vec2 escala = asp > uFotoAspecto ? vec2(1.0, uFotoAspecto / asp) : vec2(asp / uFotoAspecto, 1.0);
    vec2 uvF = (p - 0.5) * escala;
    uvF.x += 0.5;
    uvF.y += clamp(0.6, 0.5 * escala.y, 1.0 - 0.5 * escala.y);
    uvF = (uvF - 0.5) / (1.0 + uExp * 0.05) + 0.5; // se acerca un poco al abrirse
    uvF += pend * 0.3;
    vec3 foto = texture(uFoto, uvF).rgb;

    // La luz del agua también cae sobre la foto: un velo de cáusticas arriba.
    foto += uLuz * c * 0.07 * smoothstep(0.4, 1.0, p.y);
    // Velo para el texto (abajo) y para el nav (arriba). En el shader y no
    // en un <div>: un degradado del DOM tendría su propio borde inferior, y
    // ese borde era justo el corte que había que quitar.
    foto = mix(foto, uVelo, smoothstep(0.62, 0.0, p.y) * 0.62);
    foto = mix(foto, uVelo, smoothstep(0.8, 1.0, p.y) * 0.4);

    // Abierta a sangre, su tercio inferior se disuelve en el agua.
    float funde = mix(1.0, smoothstep(0.0, 0.38, p.y), uExp);
    float a = dentro * funde;

    // Fuera de la caja, mientras aún es caja, está el papel de la web: el
    // aire blanco alrededor que tienen todos los héroes del sitio.
    vec3 fuera = mix(col, uPapel, 1.0 - uExp);
    col = mix(fuera, foto, a);
  }

  // LA ORILLA. Al final de la página el agua toca la espuma del footer, que es
  // un turquesa PLANO (--color-museo-somero, ver .museo-pie en museo.css). Con
  // rayos, cáusticas y burbujas encima, el agua salía más clara que la espuma
  // y se veía la costura. Los 30 % de pantalla que hay justo encima del borde
  // de la columna convergen al color exacto de la espuma: dos superficies del
  // mismo color, sin línea. ⚠️ Se mide desde el BORDE DE LA COLUMNA y no desde
  // el pie del canvas: el canvas sticky sigue hasta abajo de la pantalla,
  // tapado por el footer (1ª prueba: el fundido caía detrás del footer).
  float banda = uRes.y * 0.3;
  col = mix(col, uC1, smoothstep(uOrillaY + banda, uOrillaY, px.y) * step(uOrillaY - 1.0, px.y));

  // Brillo especular de las crestas: lo que hace que la onda se VEA.
  if (uConOndas > 0.5) {
    vec3 normal = normalize(vec3(-pend * 35.0, 1.0));
    float spec = pow(max(dot(normal, normalize(vec3(-0.35, 0.55, 1.0))), 0.0), 60.0);
    col += uLuz * spec * 0.3 + vec3(pend.y * 1.6);
  }

  salida = vec4(col, 1.0);
}
`,f=n(),p=`/fotos/museo-hero.webp`;function m(e){let t=document.createElement(`span`);t.style.color=`var(${e})`,t.style.display=`none`,document.body.appendChild(t);let n=getComputedStyle(t).color.match(/[\d.]+/g)?.map(Number)??[0,0,0];return t.remove(),[n[0]/255,n[1]/255,n[2]/255]}function h({descenso:e,foto:t=p}){let n=(0,c.useRef)(null),[r,a]=(0,c.useState)(0);return(0,c.useEffect)(()=>{let r=n.current;if(!r||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let o=r.getContext(`webgl2`,{antialias:!1,alpha:!1});if(!o)return;let s=(e,t)=>{let n=o.createShader(e);return o.shaderSource(n,t),o.compileShader(n),o.getShaderParameter(n,o.COMPILE_STATUS)?n:null},c=e=>{let t=s(o.VERTEX_SHADER,l),n=s(o.FRAGMENT_SHADER,e);if(!t||!n)return null;let r=o.createProgram();return o.attachShader(r,t),o.attachShader(r,n),o.bindAttribLocation(r,0,`aPos`),o.linkProgram(r),o.deleteShader(t),o.deleteShader(n),o.getProgramParameter(r,o.LINK_STATUS)?r:null},f=c(d),p=c(u);if(!f)return;let h=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,h),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0);let g=e=>o.getUniformLocation(f,e),_=e=>p?o.getUniformLocation(p,e):null,v=window.matchMedia(`(max-width: 48rem)`).matches,y=Math.min(window.devicePixelRatio||1,v?1:1.25),b=0,x=0,S=1,C=1,w=!!(o.getExtension(`EXT_color_buffer_float`)||o.getExtension(`EXT_color_buffer_half_float`));o.getExtension(`OES_texture_float_linear`);let T=w&&!!p;r.dataset.ondas=T?`si`:`no`;let E=[],D=[],O=0,k=()=>{E.forEach(e=>o.deleteTexture(e)),D.forEach(e=>o.deleteFramebuffer(e)),E.length=0,D.length=0;for(let e=0;e<2;e++){let e=o.createTexture();o.bindTexture(o.TEXTURE_2D,e),o.texImage2D(o.TEXTURE_2D,0,o.RGBA16F,S,C,0,o.RGBA,o.HALF_FLOAT,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE);let t=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,t),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e,0),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),E.push(e),D.push(t)}o.bindFramebuffer(o.FRAMEBUFFER,null)},A=()=>{let e=Math.round(r.clientWidth*y),t=Math.round(r.clientHeight*y);e<2||t<2||e===b&&t===x||(b=e,x=t,r.width=b,r.height=x,S=Math.max(2,Math.round(b/4)),C=Math.max(2,Math.round(x/4)),T&&k())};A();let j=new ResizeObserver(()=>A());j.observe(r),o.useProgram(f),[`superficie`,`somero`,`medio`,`hondo`,`abismo`].forEach((e,t)=>o.uniform3fv(g(`uC${t}`),m(`--color-museo-${e}`))),o.uniform3fv(g(`uLuz`),m(`--color-museo-luz`)),o.uniform3fv(g(`uPapel`),m(`--color-papel`)),o.uniform3fv(g(`uVelo`),m(`--color-museo-abismo`)),o.uniform1f(g(`uConOndas`),+!!T),o.uniform1i(g(`uOndas`),0),o.uniform1i(g(`uFoto`),1),p&&(o.useProgram(p),o.uniform1i(_(`uEstado`),0));let M=!1,N=1,P=o.createTexture(),F=!0,I=new Image;I.decoding=`async`;let L=()=>{!F||o.isContextLost()||(o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,P),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,I),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),N=I.naturalWidth/I.naturalHeight,M=!0,r.dataset.foto=``)},R=()=>{M=!1,r.dataset.sinFoto=``};I.onload=()=>{I.decode().catch(()=>{}).finally(L)},I.onerror=R,t?I.src=t:R();let z=[],B=(e,t,n,r)=>{z.length<4&&z.push([e,t,n,r])},V={x:.5,y:.6,ox:.5,oy:.6,movido:!1},H=r.getBoundingClientRect(),U=e=>{V.ox=(e.clientX-H.left)/Math.max(1,H.width),V.oy=1-(e.clientY-H.top)/Math.max(1,H.height),V.movido=!0},W=!0,G=!0,K=t===null?new IntersectionObserver(([e])=>{G=e.isIntersecting}):null;K?.observe(r);let q=t=>{if(!G||b<2||x<2||o.isContextLost())return;let n=t,i=e.current;if(H=r.getBoundingClientRect(),V.x+=(V.ox-V.x)*.06,V.y+=(V.oy-V.y)*.06,V.movido&&=(B(V.ox,V.oy,.014,.03),!1),T&&p){o.useProgram(p),o.viewport(0,0,S,C),o.bindFramebuffer(o.FRAMEBUFFER,D[1-O]),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,E[O]),o.uniform2f(_(`uTexel`),1/S,1/C),o.uniform1f(_(`uAspecto`),b/x);let e=new Float32Array(16);z.forEach((t,n)=>e.set(t,n*4)),o.uniform4fv(_(`uGotas`),e),o.drawArrays(o.TRIANGLES,0,3),O=1-O}z.length=0,o.bindFramebuffer(o.FRAMEBUFFER,null),o.viewport(0,0,b,x),o.useProgram(f),T&&(o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,E[O]),o.uniform2f(g(`uTexelOndas`),1/S,1/C)),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,P);let a=document.querySelector(`[data-museo-hero-marco]`),s=i?.expansion??0;if(a){let e=parseFloat((a.parentElement?.style.getPropertyValue(`--museo-cierre`)??``).trim());Number.isNaN(e)||(s=1-e),a.getBoundingClientRect().bottom<=H.top&&(s=1)}else s=1;if(a&&M){let e=a.getBoundingClientRect(),t=parseFloat(getComputedStyle(a).borderTopLeftRadius)||0;o.uniform4f(g(`uMarco`),(e.left-H.left)*y,(H.bottom-e.bottom)*y,e.width*y,e.height*y),o.uniform1f(g(`uRadio`),t*y)}else o.uniform4f(g(`uMarco`),0,0,0,0);o.uniform1f(g(`uFotoLista`),+!!M),o.uniform1f(g(`uFotoAspecto`),N),o.uniform1f(g(`uExp`),s);let c=r.closest(`.museo`);o.uniform1f(g(`uOrillaY`),c?(H.bottom-c.getBoundingClientRect().bottom)*y:-1),o.uniform2f(g(`uRes`),b,x),o.uniform1f(g(`uTiempo`),n),o.uniform1f(g(`uProf`),i?.prof??0),o.uniform1f(g(`uScroll`),i?.scroll??0),o.uniform2f(g(`uPuntero`),V.x,V.y),o.drawArrays(o.TRIANGLES,0,3),W&&(W=!1,r.dataset.listo=``)},J=e=>{e.preventDefault(),i.ticker.remove(q),delete r.dataset.listo,delete r.dataset.foto},Y=()=>a(e=>e+1);return r.addEventListener(`webglcontextlost`,J),r.addEventListener(`webglcontextrestored`,Y),i.ticker.add(q),window.addEventListener(`pointermove`,U,{passive:!0}),()=>{F=!1,i.ticker.remove(q),j.disconnect(),K?.disconnect(),r.removeEventListener(`webglcontextlost`,J),r.removeEventListener(`webglcontextrestored`,Y),window.removeEventListener(`pointermove`,U),E.forEach(e=>o.deleteTexture(e)),D.forEach(e=>o.deleteFramebuffer(e)),o.deleteTexture(P),o.deleteProgram(f),p&&o.deleteProgram(p),o.deleteBuffer(h),delete r.dataset.listo,delete r.dataset.foto}},[e,r,t]),(0,f.jsx)(`div`,{"aria-hidden":`true`,className:`museo-agua pointer-events-none`,children:(0,f.jsx)(`canvas`,{ref:n,className:`museo-agua-canvas absolute inset-0 size-full`})})}var g=.16;function _(e,t=1,n=0){let r=(0,c.useRef)({prof:0,scroll:0,expansion:0});return(0,c.useEffect)(()=>{let i=e.current;if(!i)return;let a=!1,o=()=>{a=!1;let e=i.getBoundingClientRect(),o=window.innerHeight,s=Math.max(1,e.height-o),c=Math.min(1,Math.max(0,-e.top/s)),l=i.querySelector(`[data-museo-ascenso]`),u=l?Math.min(.98,Math.max(.5,(l.getBoundingClientRect().top-e.top-o*.6)/s)):1,d=(c<=u?c/u:1-(c-u)/(1-u)*(1-g))*(t-n)+n;r.current.prof=d,r.current.scroll=-e.top/o,i.style.setProperty(`--museo-prof`,d.toFixed(4))},s=()=>{a||(a=!0,requestAnimationFrame(o))};return o(),window.addEventListener(`scroll`,s,{passive:!0}),window.addEventListener(`resize`,s),()=>{window.removeEventListener(`scroll`,s),window.removeEventListener(`resize`,s)}},[e,t,n]),r}i.registerPlugin(r);function v(e,t){(0,c.useLayoutEffect)(()=>{let n=e.current;if(!n||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let a=e=>Array.from(n.querySelectorAll(e)),o=i.matchMedia(),s=i.context(()=>{i.from(a(`[data-museo-entra]`),{autoAlpha:0,y:28,duration:1.1,stagger:.12,ease:`power3.out`,delay:.15});let e=n.querySelector(`[data-museo-hero]`);if(e){let n=Math.max(0,e.getBoundingClientRect().top+window.scrollY);e.style.setProperty(`--museo-encima`,`${n}px`);let a=r.create({trigger:e,start:0,end:`+=35%`,pin:!0});i.fromTo(e,{"--museo-cierre":1},{"--museo-cierre":0,ease:`none`,scrollTrigger:{start:0,end:()=>a.end,scrub:.6,invalidateOnRefresh:!0},onUpdate:()=>{t.current&&(t.current.expansion=1-Number(i.getProperty(e,`--museo-cierre`)))}})}let s=a(`[data-museo-revelar]`);i.set(s,{autoAlpha:0,y:36});let c=e=>i.to(e,{autoAlpha:1,y:0,duration:.9,stagger:.08,ease:`power3.out`,overwrite:!0});r.batch(s,{start:`top 88%`,once:!0,onEnter:c,onLeave:c});let l=parseFloat(getComputedStyle(n).getPropertyValue(`--spacing-museo-flotar`))*parseFloat(getComputedStyle(document.documentElement).fontSize)||8;a(`[data-museo-flotar]`).forEach((e,t)=>{i.fromTo(e,{y:-l,rotation:-.5},{y:l,rotation:.5,duration:3.4+t*.37%1.8,delay:-(t*.9%3),ease:`sine.inOut`,repeat:-1,yoyo:!0})}),a(`[data-museo-parallax]`).forEach(e=>{i.fromTo(e,{yPercent:-7,scale:1.16},{yPercent:7,scale:1.16,ease:`none`,scrollTrigger:{trigger:e.parentElement,start:`top bottom`,end:`bottom top`,scrub:!0}})}),a(`[data-museo-contar]`).forEach(e=>{let t=e.dataset.museoContar??`0`,n=t.includes(`.`)?t.split(`.`)[1].length:0,r={v:0};i.to(r,{v:parseFloat(t),duration:1.6,ease:`power2.out`,scrollTrigger:{trigger:e,start:`top 90%`,once:!0},onUpdate:()=>{e.textContent=r.v.toFixed(n)}})}),o.add(`(min-width: 64rem)`,()=>{let e=n.querySelector(`[data-museo-galeria]`),t=n.querySelector(`[data-museo-galeria-viewport]`),r=n.querySelector(`[data-museo-galeria-pista]`);if(!e||!t||!r)return;let a=()=>Math.max(0,r.scrollWidth-t.clientWidth);i.to(r,{x:()=>-a(),ease:`none`,scrollTrigger:{trigger:e,start:`top top`,end:()=>`+=${a()}`,pin:!0,scrub:.5,invalidateOnRefresh:!0}})})},n),c=`haa_museo_scroll`,l=`scrollRestoration`in history?history.scrollRestoration:null;l&&(history.scrollRestoration=`manual`);let u=()=>{try{sessionStorage.setItem(c,String(window.scrollY))}catch{}};window.addEventListener(`pagehide`,u);let d=0;try{d=Number(sessionStorage.getItem(c))||0}catch{d=0}let f=!1;document.fonts.ready.then(()=>{if(!f){r.refresh(),d>0&&window.scrollTo({top:d,behavior:`instant`});try{sessionStorage.removeItem(c)}catch{}}});let p=()=>r.refresh();return window.addEventListener(`load`,p),()=>{f=!0,window.removeEventListener(`load`,p),window.removeEventListener(`pagehide`,u),l&&(history.scrollRestoration=l),o.revert(),s.revert()}},[e,t])}export{o as a,s as i,_ as n,h as r,v as t};