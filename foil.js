'use strict';

// The text stays in the document. Its three lines supply a height map for the foil.
// Keep CSS lettering when WebGL, the local font or effects are unavailable.
(async () => {
  const title = document.querySelector('.headline');
  const cover = document.querySelector('.cover');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!title || !document.fonts || matchMedia('(forced-colors: active)').matches) return;
  const face = getComputedStyle(title);
  const type = await document.fonts.load(face.fontWeight + ' 100px ' + face.fontFamily, 'НС');
  if (!type.length) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { powerPreference: 'low-power', antialias: false, depth: false });
  if (!gl) return;

  const vertex = `#version 300 es
    out vec2 uv;
    void main() {
      vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
      gl_Position = vec4(p*2.-1.,0.,1.);
      uv = vec2(p.x, 1.-p.y);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    uniform sampler2D letters;
    uniform vec2 light;
    in vec2 uv;
    out vec4 pixel;

    float slope(vec2 d) {
      return textureLod(letters,uv-d,1.35).r - textureLod(letters,uv+d,1.35).r;
    }
    float grain(vec2 p) {
      vec3 a = fract(p.xyx * vec3(0.1031,0.1099,0.1357));
      a += dot(a, a.yzx + 33.33);
      return fract((a.x + a.y)*a.z)-0.5;
    }
    void main() {
      vec2 glyph = texture(letters, uv).rg;
      if(glyph.r < 0.001) { pixel = vec4(0.); return; }
      vec2 texel = 1.65 / vec2(textureSize(letters,0));
      vec2 slopeXY = vec2(slope(vec2(texel.x,0.)),slope(vec2(0.,texel.y)));
      vec3 normal = normalize(vec3(slopeXY*2.7,1.));
      vec2 reflection = uv + .15*normal.xy;
      float x = reflection.x + .21 * reflection.y;
      float fleck = grain(gl_FragCoord.xy);
      float streak = exp(-48.*pow(abs(x-light.x),2.));
      float flash = exp(-650.*pow(abs(x-light.x+.042),2.));
      float wave = .5+.5*cos((x-.22*light.x)*13.0 + .6*sin(4.*uv.y+light.y));
      float pitch = .5+.5*cos(reflection.y*9. + 2.8*x + light.y);
      float shine = .47+.25*wave+.15*pitch+.34*streak+.13*flash;
      vec3 silver = vec3(.96,.982,1.)*shine + vec3(.046,.032,.018);
      vec3 ruby = mix(vec3(.64,.015,.065), vec3(1.,.165,.196),.19+.57*pitch+.23*wave);
      ruby += vec3(.23,.18,.16)*(streak+.58*flash);
      vec3 color = mix(silver,ruby,step(.5,glyph.g/glyph.r));
      vec3 lamp = normalize(vec3(.95*(light.x-.66)-.62,-.82,.38));
      float edge = smoothstep(.08,.7,length(normal.xy));
      float specular = dot(normal,lamp);
      color *= 1. - edge * .41;
      color += edge * (max(0.,specular)*.9 + .32*max(0.,-specular));
      color += .069*fleck;
      pixel = vec4(clamp(color,0.,1.)*glyph.r, glyph.r);
    }`;
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const position = gl.getUniformLocation(program, 'light');
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const plate = document.createElement('canvas');
  const ctx = plate.getContext('2d', {alpha: false});
  const rows = [...title.querySelectorAll('span')];
  let visible = true, frame, last = 0, t = 0;
  let x = 0, y = 0, dx = 0, dy = 0;
  function paint() {
    const shift = .54 + .82*Math.sin(t*.43-.35) + .58*x + scrollY/innerHeight;
    gl.uniform2f(position, shift, .8*y + .38*Math.cos(t*.69));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function resize() {
    const box = { width:title.offsetWidth, height:title.offsetHeight };
    const scale = 1360 / box.width;
    plate.width = 1360;
    plate.height = Math.round(box.height*scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fontKerning = 'normal';
    for (const [i, row] of rows.entries()) {
      const cs = getComputedStyle(row);
      const bounds = { top:row.offsetTop, height:row.offsetHeight };
      const size = parseFloat(cs.fontSize)*scale;
      ctx.font = cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
      ctx.letterSpacing = (parseFloat(cs.letterSpacing) || 0)*scale+'px';
      const text = row.textContent.toUpperCase();
      const metrics = ctx.measureText(text);
      const baseline = (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      const center = bounds.top + (bounds.height + parseFloat(cs.paddingTop))/2;
      ctx.fillStyle = i === 1 ? '#ffff00' : '#f00';
      ctx.fillText(text, plate.width/2, center*scale + (Number.isFinite(baseline) ? baseline : size*.3415));
    }
    canvas.width = Math.min(plate.width, Math.ceil(box.width * Math.max(1.75,devicePixelRatio)));
    canvas.height = Math.round(canvas.width * box.height / box.width);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
    gl.generateMipmap(gl.TEXTURE_2D);
    paint();
  }
  function tick(now) {
    if (now - last >= 1000/30 - 1) {
      t += Math.min(64,now-last)/1000;
      last = now;
      x += (dx-x)*.12;
      y += (dy-y)*.12;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reduced.matches && cover.dataset.paused !== 'true') {
      frame = requestAnimationFrame(tick);
    }
  }
  resize();
  title.append(canvas);
  title.classList.add('is-lit');
  const observer = new ResizeObserver(resize);
  observer.observe(title);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(title);
  new MutationObserver(sync).observe(cover, { attributes:true, attributeFilter:['data-paused'] });
  document.addEventListener('visibilitychange', sync);
  cover.addEventListener('pointermove', e => {
    dx = (e.clientX / innerWidth - .5)*2;
    dy = (e.clientY / innerHeight - .5)*2;
  });
  cover.addEventListener('pointerleave', () => { dx = dy = 0; });
  reduced.addEventListener('change', sync);
  canvas.addEventListener('webglcontextlost', () => {
    visible = false;
    sync();
    observer.disconnect();
    title.classList.remove('is-lit');
    canvas.remove();
  });
  sync();
})().catch(() => { /* The HTML title is the non-WebGL version. */ });
