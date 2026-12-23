// A transferred canvas presents directly. Only the latest scroll coordinates
// cross threads on an animation frame, never the pixels of the frame.
let canvas, gl, program, texture, curl, dark, rimColor, rimWidth, vertex, fragment, portrait;
function compile(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return program;
}

  function upload(image) {
    // The 2D composite already contains display-ready sRGB values.
    if (texture) gl.deleteTexture(texture);
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);

    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    const levels = 1 + Math.floor(Math.log2(Math.max(image.width, image.height)));
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, image.width, image.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);

  }

self.onmessage = ({data}) => {
  if (data.canvas) {
    ({canvas,vertex,fragment,portrait} = data);
    gl = canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,antialias:false,premultipliedAlpha:true});
    if (!gl) throw Error('No WebGL2');
    canvas.addEventListener('webglcontextlost', () => self.postMessage('lost'));
    program = compile(gl);
    curl = gl.getUniformLocation(program,'uCurl');
    dark = gl.getUniformLocation(program,'uDark');
    rimColor = gl.getUniformLocation(program,'uRim');
    rimWidth = gl.getUniformLocation(program,'uRimW');
    gl.uniform1f(gl.getUniformLocation(program,'uCorner'), data.portrait ? 1 : 2);
    return;
  }
  if (data.bitmap) {
    const {bitmap,w,h,cw,ch,ratio} = data;
    upload(bitmap);
    bitmap.close();
    canvas.width = Math.round(cw*ratio);
    canvas.height = Math.round(ch*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(gl.getUniformLocation(program,'uCanvas'), cw, ch);
    gl.uniform2f(gl.getUniformLocation(program,'uSize'), w, h);
  }
  gl.uniform4f(curl, data.x, data.y, data.vh, data.amount);
  const blue = data.mode === 'blueprint';
  gl.uniform1f(dark, data.mode === 'dark' ? 1 : 0);
  if (blue) gl.uniform3f(rimColor,52/255,77/255,187/255);
  else gl.uniform3f(rimColor,1,1,1);
  // Match the resting frame: project covers have no white rim.
  gl.uniform1f(rimWidth,blue ? 1 : portrait ? 2 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.flush();
  self.postMessage(data.bitmap ? data.revision : 'frame');
};
