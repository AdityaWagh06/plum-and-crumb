// Turns the printed side of the takeaway cup, like a cup on a turntable.
// cup-wrap.webp is the print unrolled through 360 degrees; cup-light.webp is the light, which stays still.
// The numbers below are measured from images/botanicup.webp (744 x 1200).
// Returns draw(turn), turn 0 to 1. Without WebGL it does nothing and the plain photo stays.
function cupSpin(photo) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true });
  if (!gl) return () => {};
  const vertex = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
  const fragment = `precision highp float;
    uniform sampler2D print, light; uniform vec2 size; uniform float turn;
    const float PI = 3.14159265, TOP = 160., TALL = 1039.;
    void main() {
      vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) * 744. / size.x;
      float left = .09485547 * px.y + 18.17, right = 727.11 - .10543365 * px.y;
      float u = clamp((px.x - (left + right) * .5) / ((right - left) * .5 - 2.5), -1., 1.);
      float curve = 1. - sqrt(1. - u * u), k = -70. / TALL;
      float v = ((px.y - (46. - k * TOP) * curve) / (1. + k * curve) - TOP) / TALL;
      float angle = asin(u);
      vec3 ink = texture2D(print, vec2(fract((angle + PI * .5) / (2. * PI) + turn), clamp(v, 0., 1.))).rgb;
      vec3 lit = texture2D(light, vec2((angle + PI * .5) / PI, clamp(v, 0., 1.))).rgb * 1.1375;
      lit = mix(lit, vec3(lit.g), smoothstep(.45, .85, u)); // no pink on the right edge
      float side = clamp(px.x - left, 0., 1.) * clamp(right - px.x, 0., 1.);
      float base = 1199. - 24. * curve;
      float a = side * clamp(v * TALL / 1.5, 0., 1.) * clamp(base - px.y, 0., 1.);
      a *= smoothstep(0., .02, min(turn, 1. - turn)); // melts into the photo at rest
      gl_FragColor = vec4(min(ink * lit, 1.) * a, a);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  const at = name => gl.getUniformLocation(program, name);
  const turnAt = at('turn'), sizeAt = at('size');
  let ready = false, last = 0;

  const draw = turn => {
    last = turn;
    if (!ready || gl.isContextLost()) return;
    const height = Math.min(1200, Math.round(photo.offsetHeight * 1.16 * Math.min(devicePixelRatio, 2)));
    if (canvas.height !== height) {
      canvas.height = height;
      canvas.width = Math.round(height * .62);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.uniform2f(sizeAt, canvas.width, canvas.height);
    gl.uniform1f(turnAt, turn);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  Promise.all(['wrap', 'light'].map(async (name, unit) => {
    const image = new Image();
    image.src = `images/cup-${name}.webp`;
    await image.decode();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.uniform1i(at(unit ? 'light' : 'print'), unit);
  })).then(() => {
    canvas.className = 'cup-turn';
    photo.after(canvas);
    ready = true;
    draw(last);
  }).catch(() => {}); // e.g. opened straight from disk: the plain photo still travels
  return draw;
}
