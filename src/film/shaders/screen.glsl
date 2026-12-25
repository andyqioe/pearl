/* One triangle that covers the target. v_point is in CSS px, y points down. */
out vec2 v_point;
uniform vec2 u_size;

void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  v_point = vec2(corner.x, 1.0 - corner.y) * u_size;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
