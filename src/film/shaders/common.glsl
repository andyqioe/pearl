const float PI = 3.14159265;
const float MAX_PATH_NM = 2000.0;

uniform vec3 u_gold;
uniform vec3 u_ember;

/* The three hash functions are from "Hash without Sine" by David Hoskins, MIT license: https://www.shadertoy.com/view/4djSRW */
float hash_cell(vec2 cell) {
  vec3 seed = fract(vec3(cell.xyx) * 0.1031);
  seed += dot(seed, seed.yzx + 33.33);
  return fract((seed.x + seed.y) * seed.z);
}

vec2 hash_pair(vec2 cell) {
  vec3 seed = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
  seed += dot(seed, seed.yzx + 33.33);
  return fract((seed.xx + seed.yz) * seed.zy);
}

float hash_solid(vec3 cell) {
  vec3 seed = fract(cell * 0.1031);
  seed += dot(seed, seed.zyx + 31.32);
  return fract((seed.x + seed.y) * seed.z);
}

/* Smooth 3D noise, 0 to 1. */
float noise_solid(vec3 point) {
  vec3 cell = floor(point);
  vec3 blend = fract(point);
  blend = blend * blend * blend * (blend * (blend * 6.0 - 15.0) + 10.0);
  vec2 step = vec2(0.0, 1.0);
  vec4 near = vec4(
    hash_solid(cell + step.xxx), hash_solid(cell + step.yxx),
    hash_solid(cell + step.xyx), hash_solid(cell + step.yyx));
  vec4 far = vec4(
    hash_solid(cell + step.xxy), hash_solid(cell + step.yxy),
    hash_solid(cell + step.xyy), hash_solid(cell + step.yyy));
  vec4 slab = mix(near, far, blend.z);
  vec2 row = mix(slab.xz, slab.yw, blend.x);
  return mix(row.x, row.y, blend.y);
}

float measure_luma(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

/* Color of a thin film for one path difference. */
vec3 read_spectrum(sampler2D table, float path_nm) {
  return texture(table, vec2(path_nm / MAX_PATH_NM, 0.5)).rgb;
}

/* The two colors of the pearl: aqua at 0, coral at 1. Between them they mix to grey. */
vec3 read_pearl(sampler2D table, float share) {
  return mix(read_spectrum(table, 735.0), read_spectrum(table, 962.0), share);
}

/* Four taps make a smooth cubic filter, so a small image has no blocks when it is large. */
vec3 sample_cubic(sampler2D source, vec2 spot) {
  vec2 size = vec2(textureSize(source, 0));
  vec2 texel = spot * size - 0.5;
  vec2 part = fract(texel);
  vec2 base = floor(texel) + 0.5;
  vec2 part2 = part * part;
  vec2 part3 = part2 * part;
  vec2 low = (1.0 - part) * (1.0 - part) * (1.0 - part) / 6.0;
  vec2 mid = (3.0 * part3 - 6.0 * part2 + 4.0) / 6.0;
  vec2 high = part3 / 6.0;
  vec2 left_share = low + mid;
  vec2 right_share = 1.0 - left_share;
  vec2 left_spot = (base - 1.0 + mid / left_share) / size;
  vec2 right_spot = (base + 1.0 + high / right_share) / size;
  vec3 top = texture(source, left_spot).rgb * left_share.x
           + texture(source, vec2(right_spot.x, left_spot.y)).rgb * right_share.x;
  vec3 bottom = texture(source, vec2(left_spot.x, right_spot.y)).rgb * left_share.x
              + texture(source, right_spot).rgb * right_share.x;
  return top * left_share.y + bottom * right_share.y;
}

/* Mix in the veil until the color reaches the luminance limit. Then ink has its contrast. */
vec3 guard_luma(vec3 color, vec3 veil, float limit, float is_night) {
  float luma = measure_luma(color);
  float gap = is_night > 0.5 ? luma - limit : limit - luma;
  if (gap <= 0.0) return color;
  float room = abs(measure_luma(veil) - luma);
  return mix(color, veil, clamp(gap / max(room, 1e-4), 0.0, 1.0));
}

/* Linear light to screen color, with a soft shoulder and a small dither: interleaved gradient noise (Jorge Jimenez, SIGGRAPH 2014). */
vec3 encode_screen(vec3 color, vec2 pixel) {
  vec3 soft = color / (1.0 + max(color - 0.85, 0.0) * 0.9);
  vec3 low = soft * 12.92;
  vec3 high = 1.055 * pow(max(soft, 0.0), vec3(1.0 / 2.4)) - 0.055;
  float grain = fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715)))) - 0.5;
  return mix(high, low, lessThan(soft, vec3(0.0031308))) + grain / 255.0;
}
