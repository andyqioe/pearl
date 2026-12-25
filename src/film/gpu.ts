/** Small WebGL2 layer: programs, textures and one render target. */

/** Float uniforms by name: a number or a vector. */
export type Uniforms = Readonly<Record<string, number | readonly number[]>>;

export interface Program {
  readonly gl_program: WebGLProgram;
  readonly shaders: readonly WebGLShader[];
  readonly spots: Map<string, WebGLUniformLocation>;
}

export interface RenderTarget {
  readonly frame: WebGLFramebuffer;
  readonly texture: WebGLTexture;
  width: number;
  height: number;
}

interface PixelFormat {
  readonly storage: number;
  readonly type: number;
}

const _HEAD = "#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n";

function _compile_shader(gl: WebGL2RenderingContext, stage: number, code: string): WebGLShader {
  const shader = gl.createShader(stage)!;
  gl.shaderSource(shader, _HEAD + code);
  gl.compileShader(shader);
  return shader;
}

/** Start to compile and link. The browser can do this work beside the page. */
export function start_program(gl: WebGL2RenderingContext, vertex_code: string, pixel_code: string): Program {
  const gl_program = gl.createProgram()!;
  const shaders = [
    _compile_shader(gl, gl.VERTEX_SHADER, vertex_code),
    _compile_shader(gl, gl.FRAGMENT_SHADER, pixel_code),
  ];
  shaders.forEach((shader) => gl.attachShader(gl_program, shader));
  gl.linkProgram(gl_program);
  return { gl_program, shaders, spots: new Map() };
}

/** Is the link done? A browser that cannot tell gives true, and then finish_program waits. */
export function is_linked(gl: WebGL2RenderingContext, program: Program): boolean {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  return !parallel || Boolean(gl.getProgramParameter(program.gl_program, parallel.COMPLETION_STATUS_KHR));
}

/** Check the link, and find the uniforms. */
export function finish_program(gl: WebGL2RenderingContext, { gl_program, shaders, spots }: Program): void {
  if (!gl.getProgramParameter(gl_program, gl.LINK_STATUS)) {
    const notes = shaders.map((shader) => gl.getShaderInfoLog(shader)).join("\n");
    throw new Error(`Pearl shader did not link.\n${gl.getProgramInfoLog(gl_program)}\n${notes}`);
  }
  shaders.forEach((shader) => gl.deleteShader(shader));
  const count = gl.getProgramParameter(gl_program, gl.ACTIVE_UNIFORMS) as number;
  for (let index = 0; index < count; index++) {
    const { name } = gl.getActiveUniform(gl_program, index)!;
    spots.set(name, gl.getUniformLocation(gl_program, name)!);
  }
}

function _set_vector(gl: WebGL2RenderingContext, spot: WebGLUniformLocation, vector: readonly number[]): void {
  switch (vector.length) {
    case 2:
      return gl.uniform2fv(spot, vector);
    case 3:
      return gl.uniform3fv(spot, vector);
    default:
      throw new Error(`Pearl has no uniform with ${vector.length} parts.`);
  }
}

/** Use a program and set its float uniforms. A uniform that the shader does not use is ignored. */
export function use_program(gl: WebGL2RenderingContext, program: Program, uniforms: Uniforms): void {
  gl.useProgram(program.gl_program);
  for (const [name, value] of Object.entries(uniforms)) {
    const spot = program.spots.get(name);
    if (!spot) continue;
    typeof value === "number" ? gl.uniform1f(spot, value) : _set_vector(gl, spot, value);
  }
}

/** Connect each sampler of a program to a texture unit. */
export function bind_samplers(gl: WebGL2RenderingContext, program: Program, units: Readonly<Record<string, number>>): void {
  gl.useProgram(program.gl_program);
  for (const [name, unit] of Object.entries(units)) {
    gl.uniform1i(program.spots.get(name) ?? null, unit);
  }
}

export function bind_texture(gl: WebGL2RenderingContext, unit: number, texture: WebGLTexture): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
}

function _create_texture(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

/** One row of colors that a shader reads by position. It stays bound for the upload. */
export function create_table(gl: WebGL2RenderingContext, width: number): void {
  _create_texture(gl);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, 1);
}

export function create_target(gl: WebGL2RenderingContext): RenderTarget {
  return { frame: gl.createFramebuffer()!, texture: _create_texture(gl), width: 0, height: 0 };
}

function _pick_format(gl: WebGL2RenderingContext): PixelFormat {
  const has_floats = gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
  return has_floats
    ? { storage: gl.RGBA16F, type: gl.HALF_FLOAT }
    : { storage: gl.SRGB8_ALPHA8, type: gl.UNSIGNED_BYTE };
}

/** Change the size of a target. The old content is lost. */
export function resize_target(gl: WebGL2RenderingContext, target: RenderTarget, width: number, height: number): void {
  if (target.width === width && target.height === height) return;
  const format = _pick_format(gl);
  gl.bindTexture(gl.TEXTURE_2D, target.texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, format.storage, width, height, 0, gl.RGBA, format.type, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
  target.width = width;
  target.height = height;
}
