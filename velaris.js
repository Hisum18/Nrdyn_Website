// velaris.js — animated simplex-noise gradient field, drawn on a WebGL canvas.
//
// A vanilla port of the Velaris React component. The shader is unchanged; what
// differs is the lifecycle. The original renders on an unconditional
// requestAnimationFrame for as long as it is mounted. This page already runs a
// full-page Three.js scene, so a second GL context that never idles would burn
// the GPU on a band most visitors scroll straight past. This one only draws
// while it is on screen and the tab is visible.
//
// Mount by putting [data-velaris] on a positioned container:
//   <div class="velaris" data-velaris data-bg="#050507"
//        data-colors="#a8e6c9,#1F8A5B,#0d4d33,#050507">…</div>
(function () {
  const mounts = document.querySelectorAll('[data-velaris]');
  if (!mounts.length) return;

  const VERT = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  const FRAG = `
precision highp float;
varying vec2 vUv;

uniform vec2  u_resolution;
uniform float u_time;
uniform float u_grain;
uniform vec3  u_colors[4];
uniform vec3  u_bg;

vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
           -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
  + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
    dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = vUv;
  float ratio = u_resolution.x / u_resolution.y;
  vec2 p = uv - 0.5;
  p.x *= ratio;

  float t = u_time * 0.1;

  float n1 = snoise(p * 0.4 + vec2(t * 0.2, -t * 0.3));
  float n2 = snoise(p * 0.55 + vec2(-t * 0.15, t * 0.25) + n1 * 0.25);
  float n3 = snoise(p * 0.75 + vec2(t * 0.1, -t * 0.2) + n2 * 0.2);

  vec3 col = u_bg;

  float dist = length(p) * 1.5;
  float vignette = 1.0 - smoothstep(0.3, 1.2, dist);

  col = mix(col, u_colors[0], smoothstep(-0.2, 0.5, n1) * 0.85);
  col = mix(col, u_colors[1], smoothstep(-0.1, 0.6, n2) * 0.7);
  col = mix(col, u_colors[2], smoothstep(-0.3, 0.4, n3) * 0.6);
  col = mix(col, u_colors[3], smoothstep(0.0, 0.7, n1 * n2) * 0.5);

  float glow = smoothstep(0.8, 0.0, dist) * 0.3;
  col += u_colors[1] * glow;

  col = mix(col * 0.2, col, vignette);

  float grain = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453 + u_time);
  col += (grain - 0.5) * u_grain * 0.1;

  gl_FragColor = vec4(col, 1.0);
}`;

  function hexToRgb(hex) {
    const h = String(hex).replace('#', '').trim();
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ];
  }

  function mount(container) {
    const canvas = document.createElement('canvas');
    canvas.className = 'velaris-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.prepend(canvas);

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    // No WebGL: the container keeps its CSS background and the copy still reads.
    if (!gl) { canvas.remove(); container.classList.add('velaris-static'); return; }

    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('[velaris] shader failed:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    }

    const vs = shader(gl.VERTEX_SHADER, VERT);
    const fs = shader(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { canvas.remove(); container.classList.add('velaris-static'); return; }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[velaris] link failed:', gl.getProgramInfoLog(program));
      canvas.remove(); container.classList.add('velaris-static'); return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      res: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      grain: gl.getUniformLocation(program, 'u_grain'),
      colors: gl.getUniformLocation(program, 'u_colors'),
      bg: gl.getUniformLocation(program, 'u_bg'),
    };

    const bg = container.dataset.bg || '#050507';
    const colors = (container.dataset.colors || '#a8e6c9,#1F8A5B,#0d4d33,#050507')
      .split(',').map(c => c.trim()).slice(0, 4);
    const speed = parseFloat(container.dataset.speed) || 2.0;
    const grain = container.dataset.grain !== undefined ? parseFloat(container.dataset.grain) : 0.3;

    const flatColors = new Float32Array(colors.flatMap(hexToRgb));
    const bgRgb = hexToRgb(bg);

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(container.clientWidth * dpr));
      const h = Math.max(1, Math.round(container.clientHeight * dpr));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(container);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }
    resize();

    // prefers-reduced-motion gets one static frame rather than a moving field.
    const still = typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = null;
    // Time is accumulated rather than read from the rAF clock, so pausing does
    // not make the field jump forward by however long it was idle.
    let clock = 0, last = 0;

    function draw(now) {
      if (last) clock += (now - last) * 0.001 * speed;
      last = now;
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform1f(loc.time, clock);
      gl.uniform1f(loc.grain, grain);
      gl.uniform3f(loc.bg, bgRgb[0], bgRgb[1], bgRgb[2]);
      gl.uniform3fv(loc.colors, flatColors);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (raf !== null || still) return;
      last = 0;
      raf = requestAnimationFrame(draw);
    }
    function stop() {
      if (raf === null) return;
      cancelAnimationFrame(raf);
      raf = null;
    }

    if (still) { draw(0); stop(); return; }

    let onScreen = false;
    function settle() {
      (onScreen && !document.hidden) ? start() : stop();
    }

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(function (entries) {
        const last = entries[entries.length - 1];
        if (!last) return;
        onScreen = last.isIntersecting;
        settle();
      }, { rootMargin: '120px' }).observe(container);
    } else {
      onScreen = true;
    }
    document.addEventListener('visibilitychange', settle);
    settle();
  }

  mounts.forEach(mount);
})();
