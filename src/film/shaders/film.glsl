/* The sharp part of the film: rainbows, lines of light, bubbles and the burst. It lies on the sheets. */
in vec2 v_point;
out vec4 o_color;

uniform sampler2D u_spectrum;
uniform sampler2D u_sheets;
uniform float u_warmth;
uniform float u_bubbles;
uniform float u_calm;
uniform vec3 u_shade;
uniform vec3 u_lamp;
uniform float u_limit;
uniform float u_glare;
uniform float u_is_night;
uniform vec3 u_veil;
uniform vec3 u_pearl;

/* A crease has no back half, so a larger angle has no light. */
const float FRONT_ANGLE = 1.5;

/* Ribbon width, ribbon light, line light, light length. */
const vec4 LAMPS[CREASE_COUNT] = vec4[CREASE_COUNT](
  vec4(0.040, 0.62, 0.62, 0.30),
  vec4(0.030, 0.10, 0.42, 0.50),
  vec4(0.060, 0.08, 0.00, 0.20),
  vec4(0.040, 0.05, 0.00, 0.20),
  vec4(0.070, 0.26, 0.40, 0.26),
  vec4(0.050, 0.05, 0.05, 0.40),
  vec4(0.055, 0.20, 0.30, 0.50));

/* Rainbow width, strength, side of the crease, start distance. */
const vec4 BANDS[CREASE_COUNT] = vec4[CREASE_COUNT](
  vec4(0.040, 0.35, -1.0, 0.20),
  vec4(0.045, 0.45, 1.0, 0.18),
  vec4(0.230, 1.00, -1.0, 0.12),
  vec4(0.050, 0.00, 1.0, 0.30),
  vec4(0.130, 0.90, 1.0, 0.14),
  vec4(0.110, 0.75, 1.0, 0.04),
  vec4(0.050, 0.25, 1.0, 0.20));

/* How much each crease carries bubbles, and how far they go. */
const vec2 FOAMS[CREASE_COUNT] = vec2[CREASE_COUNT](
  vec2(0.55, 0.16), vec2(0.30, 0.14), vec2(0.10, 0.10), vec2(0.80, 0.48),
  vec2(1.10, 0.34), vec2(0.30, 0.12), vec2(1.10, 0.42));

/* Farther from the crease than this there is no color and no light. */
float find_limit(int index, float reach) {
  float rainbow = BANDS[index].x * (0.30 + min(reach, 0.55)) * 1.82;
  float ribbon = LAMPS[index].x * (0.45 + 0.9 * exp(-reach * 6.0)) * 1.9;
  return max(rainbow, ribbon);
}

/* Path difference across a rainbow: coral, gold, a short green, then a wide aqua. */
float pick_path(float span) {
  return 1000.0 - 95.0 * smoothstep(0.0, 0.30, span)
                - 185.0 * smoothstep(0.20, 0.50, span)
                - 110.0 * smoothstep(0.55, 1.05, span);
}

/* Rainbow: coral at the crease, aqua away from it. */
vec3 paint_rainbow(vec3 body, int index, Crease crease, float gleam) {
  vec4 band = BANDS[index];
  float width = band.x * (0.30 + min(crease.reach, 0.55)) * (0.75 + 0.5 * gleam);
  float span = crease.side * band.z / width;
  bool is_outside = span < -0.30 || span > 1.45;
  if (is_outside || crease.reach < band.w) return body;
  float comb = noise_solid(vec3(crease.reach * 105.0 + crease.side * 60.0, crease.side * 9.0, float(index) * 3.1));
  float shown = span + (comb - 0.5) * 0.06 + (gleam - 0.5) * 0.20;
  float cover = smoothstep(-0.12, 0.20, shown) * (1.0 - smoothstep(0.40, 1.30, shown));
  float rise = smoothstep(band.w, band.w + 0.22, crease.reach) * exp(-crease.reach * 0.9);
  float strength = cover * band.y * rise * (0.45 + 0.75 * gleam) * (1.0 - 0.75 * u_calm);
  vec3 rainbow = read_spectrum(u_spectrum, pick_path(shown)) * (0.72 + 0.46 * comb) * u_shade;
  return mix(body, mix(rainbow, u_pearl, 0.25), clamp(strength, 0.0, 0.88));
}

/* A ribbon of light, with threads, that ends in one line. */
vec3 light_ribbon(int index, Crease crease, float gleam) {
  vec4 lamp = LAMPS[index];
  float room = lamp.x * (0.45 + 0.9 * exp(-crease.reach * 6.0));
  float across = crease.side / room;
  if (abs(across) > 1.9) return vec3(0.0);
  float thread = noise_solid(vec3(across * 5.0 + 3.0, crease.reach * 2.2 - u_time * 0.05, float(index) * 3.1));
  float ribbon = exp(-across * across * 2.0) * (0.35 + 1.1 * smoothstep(0.35, 0.8, thread));
  float fade = exp(-crease.reach / lamp.w) * smoothstep(0.0, 0.05, crease.reach);
  float line = exp(-abs(crease.side) / (0.0022 + 0.0020 * crease.reach)) * exp(-crease.reach / (lamp.w * 1.8));
  vec3 light = u_gold * ribbon * lamp.y * fade * (0.45 + 1.1 * u_warmth);
  light += mix(u_gold, vec3(1.0), 0.25) * line * lamp.z * (0.15 + 1.5 * gleam * gleam);
  return light * (1.0 - 0.85 * u_calm);
}

/* Bubbles sit on the creases, in patches. */
float measure_foam(int index, Crease crease) {
  vec2 foam = FOAMS[index];
  float width = 0.024 + 0.040 * exp(-crease.reach * 6.0);
  bool is_bare = abs(crease.side) > width * 2.2 || crease.reach > foam.y * 1.7;
  if (is_bare) return 0.0;
  float patches = smoothstep(0.35, 0.65, noise_solid(vec3(crease.reach * 9.0, float(index) * 5.0, 1.0)));
  float along = exp(-pow(crease.reach / foam.y, 3.0)) * mix(patches, 1.0, exp(-crease.reach * 7.0));
  float across = exp(-pow(crease.side / width, 2.0));
  return foam.x * across * along * 2.0 * u_bubbles * (1.0 - u_calm);
}

/* Three sizes of bubbles. Near the burst they turn to gold. */
Look add_foam(Look look, vec2 point, vec2 flat_point, float foam) {
  Flow flow = measure_flow(point, flat_point);
  if (foam < 0.02) return look;
  float heat = exp(-length(point) * 7.0);
  vec2 sun = normalize(-flat_point + 1e-4);
  look = blow_bubbles(look, flow, point, 0.034, foam * 0.85 * (1.0 - heat), heat, sun, u_shade);
  look = blow_bubbles(look, flow, point + 3.0, 0.019, foam, heat, sun, u_shade);
  return blow_bubbles(look, flow, point + 6.0, 0.011, foam * (0.5 + heat), heat, sun, u_shade);
}

/* A rough edge for the burst. Far from the burst nobody can see it. */
vec2 tear_point(vec2 flat_point) {
  if (length(flat_point) > 0.25) return flat_point;
  vec3 seed = vec3(flat_point * 55.0, u_time * 0.2);
  return flat_point + (vec2(noise_solid(seed), noise_solid(seed + 9.0)) - 0.5) * 0.022;
}

/* The burst is a short slanted streak, not a disc. */
vec3 light_burst(vec2 flat_point) {
  vec2 torn = tear_point(flat_point);
  vec2 streak = vec2(dot(torn, vec2(0.50, 0.866)), dot(torn, vec2(-0.866, 0.50)));
  float core = exp(-dot(streak * vec2(24.0, 70.0), streak * vec2(24.0, 70.0)));
  float halo = exp(-length(streak * vec2(0.80, 1.30)) * mix(11.0, 6.5, u_warmth));
  vec3 white_gold = mix(u_gold, vec3(1.0), 0.4);
  return u_ember * halo * (0.30 + 0.50 * u_warmth) * (1.0 - 0.6 * u_calm) + white_gold * core * 2.2 * (1.0 - u_calm);
}

void main() {
  vec2 flat_point = (v_point - u_burst) / u_unit;
  vec2 point = bend_point(flat_point);
  vec2 spot = vec2(v_point.x / u_size.x, 1.0 - v_point.y / u_size.y);
  Look look = Look(sample_cubic(u_sheets, spot), vec3(0.0));
  float foam = 0.0;
  for (int index = 0; index < CREASE_COUNT; index++) {
    Crease crease = find_crease(index, point);
    if (abs(crease.turn) > FRONT_ANGLE) continue;
    foam = max(foam, measure_foam(index, crease));
    if (abs(crease.side) > find_limit(index, crease.reach)) continue;
    float gleam = noise_solid(vec3(crease.reach * 7.0 - u_time * 0.12, float(index) * 3.1, u_time * 0.05));
    look.body = paint_rainbow(look.body, index, crease, gleam);
    look.light += light_ribbon(index, crease, gleam);
  }
  look = add_foam(look, point, flat_point, min(foam, 1.3));
  look.light += light_burst(flat_point);

  vec3 shown = look.body + look.light * u_lamp;
  float glare = u_is_night * u_glare * exp(-length(point) * 5.0);
  vec3 legible = guard_luma(shown, u_veil, u_limit + glare, u_is_night);
  o_color = vec4(encode_screen(legible, gl_FragCoord.xy), 1.0);
}
