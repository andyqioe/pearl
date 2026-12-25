/* Geometry of the film: lines (creases) that leave the burst, with sheets of film between them. */
uniform float u_time;
uniform vec2 u_size;
uniform vec2 u_burst;
uniform float u_unit;

const int CREASE_COUNT = 7;

const int EDDY_COUNT = 6;
const float EDDY_RATE = 0.025;  /* lives in one second of the film */
const float EDDY_TURN = 2.5;    /* radians in the middle */
const vec2 GOAL_STEP = vec2(0.7548777, 0.5698403);  /* the R2 sequence */

/* Direction and bend in radians, then the start point. y points down. */
const vec4 CREASES[CREASE_COUNT] = vec4[CREASE_COUNT](
  vec4(1.36, -0.10, 0.045, 0.055),
  vec4(2.30, -0.12, -0.005, 0.030),
  vec4(2.62, 0.04, -0.045, 0.010),
  vec4(3.18, 0.06, -0.030, -0.010),
  vec4(4.02, 0.95, -0.020, -0.030),
  vec4(5.48, 0.12, 0.000, -0.020),
  vec4(5.97, -0.22, 0.030, 0.030));

struct Crease {
  float turn;    /* angle to the crease, in radians */
  float side;    /* distance to the crease, with a sign for the side */
  float reach;   /* distance to its start */
};

float wrap_angle(float angle) {
  return mod(angle + PI, 2.0 * PI) - PI;
}

/* Way of one eddy: from the burst through a point of the picture. Its steps spread these points evenly. */
vec2 aim_eddy(float number) {
  vec2 goal = fract(number * GOAL_STEP + 0.5) * u_size - u_burst;
  return goal / max(length(goal), 1.0);
}

/*
 * Eddies leave the burst one after the other. Each one turns the film around its middle, grows,
 * and goes out of the picture. It starts and ends without a turn, so nobody sees it jump back.
 */
vec2 stir_point(vec2 point) {
  for (int index = 0; index < EDDY_COUNT; index++) {
    float age = u_time * EDDY_RATE + float(index) / float(EDDY_COUNT);
    float life = fract(age);
    vec2 way = aim_eddy(floor(age) * float(EDDY_COUNT) + float(index));
    vec2 local = point - way * mix(0.10, 1.45, life);
    float room = 0.10 + 0.34 * life;
    float grip = smoothstep(0.0, 0.25, life) * (1.0 - smoothstep(0.80, 1.0, life));
    float side = index % 2 == 0 ? 1.0 : -1.0;
    float turn = side * EDDY_TURN * grip * exp(-dot(local, local) / (room * room));
    point += mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * local - local;
  }
  return point;
}

/* The film flows, so no crease stays straight. */
vec2 bend_point(vec2 flat_point) {
  vec2 point = stir_point(flat_point);
  float grip = smoothstep(0.03, 0.55, length(point));
  vec3 slow = vec3(point * 1.9, u_time * 0.020);
  vec3 fine = vec3(point * 7.0, u_time * 0.035);
  vec2 wide = vec2(noise_solid(slow), noise_solid(slow + 19.7)) - 0.5;
  vec2 tight = vec2(noise_solid(fine), noise_solid(fine + 7.3)) - 0.5;
  return point + (wide * 0.34 + tight * 0.045) * grip;
}

Crease find_crease(int index, vec2 point) {
  vec4 shape = CREASES[index];
  vec2 local = point - shape.zw;
  float reach = length(local);
  float turn = wrap_angle(atan(local.y, local.x) - shape.x - shape.y * reach);
  float side = cos(turn) > 0.0 ? reach * sin(turn) : sign(turn) * reach;
  return Crease(turn, side, reach);
}
