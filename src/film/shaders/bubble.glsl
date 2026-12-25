/* Bubbles that the film carries. */

struct Look {
  vec3 body;
  vec3 light;
};

/* How the film moves at one point. */
struct Flow {
  mat2 back;      /* leads from the film to the picture, so that a bubble stays round */
  float stretch;  /* 1 is a film at rest */
};

Flow measure_flow(vec2 point, vec2 flat_point) {
  mat2 change = mat2(dFdx(point) / dFdx(flat_point.x), dFdy(point) / dFdy(flat_point.y));
  float area = max(abs(determinant(change)), 1e-3);
  float spread = max(0.5 * (dot(change[0], change[0]) + dot(change[1], change[1])) / area, 1.0);
  return Flow(inverse(change), sqrt(spread + sqrt(spread * spread - 1.0)));
}

/* One layer of bubbles. quantity is 0 to 1, heat turns rose bubbles to gold. */
Look blow_bubbles(Look look, Flow flow, vec2 point, float size, float quantity, float heat, vec2 sun, vec3 shade) {
  vec2 cell = floor(point / size);
  for (int turn = 0; turn < 9; turn++) {
    vec2 near = cell + vec2(turn % 3 - 1, turn / 3 - 1);
    vec2 jitter = hash_pair(near);
    float chance = hash_cell(near + 41.0);
    float grown = smoothstep(chance, chance + 0.25, quantity * 1.25) / flow.stretch;
    float room = size * mix(0.30, 0.62, jitter.x * jitter.y + 0.2) * grown;
    vec2 local = flow.back * (point - (near + 0.5 + (jitter - 0.5) * 0.7) * size) / max(room, 1e-5);
    float ring = length(local);
    if (ring > 1.05) continue;
    float inside = (1.0 - smoothstep(0.92, 1.05, ring)) * step(1e-4, room);
    float edge = inside * smoothstep(0.62, 0.98, ring);
    float face = dot(local / max(ring, 1e-3), sun);
    vec2 spot = local - sun * 0.42;
    float glint = exp(-dot(spot, spot) * 22.0) * inside;
    float back = pow(max(-face, 0.0), 2.0);
    look.body *= 1.0 - edge * 0.38 * (0.5 - 0.5 * face);
    look.body = mix(look.body, u_ember * shade, edge * smoothstep(-0.2, 0.9, face) * 0.55);
    look.light += (edge * back * 0.35 + glint * (0.35 + chance)) * mix(u_ember, u_gold, heat) * (0.35 + heat * 3.0);
  }
  return look;
}
