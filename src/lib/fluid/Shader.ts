const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const precision = `
precision highp float;
precision mediump sampler2D;
`;

export default {
  splat: [
    vertexShader,
    `
${precision}
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform float radius;
uniform vec3 color;
uniform vec2 point;
varying vec2 vUv;

void main() {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}
`
  ],
  advection: [
    vertexShader,
    `
${precision}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
varying vec2 vUv;

void main() {
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  vec2 coord = vUv - dt * velocity * texelSize;
  vec3 result = texture2D(uSource, coord).rgb;
  gl_FragColor = vec4(dissipation * result, 1.0);
}
`
  ],
  divergence: [
    vertexShader,
    `
${precision}
uniform sampler2D uVelocity;
uniform vec2 texelSize;
varying vec2 vUv;

vec2 sampleVelocity(vec2 uv) {
  vec2 clamped = clamp(uv, 0.0, 1.0);
  return texture2D(uVelocity, clamped).xy;
}

void main() {
  float left = sampleVelocity(vUv - vec2(texelSize.x, 0.0)).x;
  float right = sampleVelocity(vUv + vec2(texelSize.x, 0.0)).x;
  float bottom = sampleVelocity(vUv - vec2(0.0, texelSize.y)).y;
  float top = sampleVelocity(vUv + vec2(0.0, texelSize.y)).y;
  float div = 0.5 * (right - left + top - bottom);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`
  ],
  curl: [
    vertexShader,
    `
${precision}
uniform sampler2D uVelocity;
uniform vec2 texelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uVelocity, clamp(vUv - vec2(texelSize.x, 0.0), 0.0, 1.0)).y;
  float right = texture2D(uVelocity, clamp(vUv + vec2(texelSize.x, 0.0), 0.0, 1.0)).y;
  float bottom = texture2D(uVelocity, clamp(vUv - vec2(0.0, texelSize.y), 0.0, 1.0)).x;
  float top = texture2D(uVelocity, clamp(vUv + vec2(0.0, texelSize.y), 0.0, 1.0)).x;
  float vort = right - left - top + bottom;
  gl_FragColor = vec4(vort, 0.0, 0.0, 1.0);
}
`
  ],
  vorticity: [
    vertexShader,
    `
${precision}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 texelSize;
uniform float curlStrength;
uniform float dt;
varying vec2 vUv;

void main() {
  float left = abs(texture2D(uCurl, clamp(vUv - vec2(texelSize.x, 0.0), 0.0, 1.0)).x);
  float right = abs(texture2D(uCurl, clamp(vUv + vec2(texelSize.x, 0.0), 0.0, 1.0)).x);
  float bottom = abs(texture2D(uCurl, clamp(vUv - vec2(0.0, texelSize.y), 0.0, 1.0)).x);
  float top = abs(texture2D(uCurl, clamp(vUv + vec2(0.0, texelSize.y), 0.0, 1.0)).x);
  float center = texture2D(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(top - bottom, right - left);
  force = normalize(force + 0.0001) * curlStrength * center;

  vec2 velocity = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(velocity + force * dt, 0.0, 1.0);
}
`
  ],
  pressure: [
    vertexShader,
    `
${precision}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 texelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uPressure, clamp(vUv - vec2(texelSize.x, 0.0), 0.0, 1.0)).x;
  float right = texture2D(uPressure, clamp(vUv + vec2(texelSize.x, 0.0), 0.0, 1.0)).x;
  float bottom = texture2D(uPressure, clamp(vUv - vec2(0.0, texelSize.y), 0.0, 1.0)).x;
  float top = texture2D(uPressure, clamp(vUv + vec2(0.0, texelSize.y), 0.0, 1.0)).x;
  float divergence = texture2D(uDivergence, vUv).x;
  float pressure = (left + right + bottom + top - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`
  ],
  gradientSubtract: [
    vertexShader,
    `
${precision}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 texelSize;
varying vec2 vUv;

void main() {
  float left = texture2D(uPressure, clamp(vUv - vec2(texelSize.x, 0.0), 0.0, 1.0)).x;
  float right = texture2D(uPressure, clamp(vUv + vec2(texelSize.x, 0.0), 0.0, 1.0)).x;
  float bottom = texture2D(uPressure, clamp(vUv - vec2(0.0, texelSize.y), 0.0, 1.0)).x;
  float top = texture2D(uPressure, clamp(vUv + vec2(0.0, texelSize.y), 0.0, 1.0)).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity -= vec2(right - left, top - bottom);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`
  ],
  clear: [
    vertexShader,
    `
${precision}
uniform sampler2D uTexture;
uniform float value;
varying vec2 vUv;

void main() {
  gl_FragColor = value * texture2D(uTexture, vUv);
}
`
  ],
  display: [
    vertexShader,
    `
precision highp float;
uniform sampler2D uTexture;
uniform float threshold;
uniform float edgeSoftness;
uniform vec3 inkColor;
varying vec2 vUv;

void main() {
  float d = clamp(length(texture2D(uTexture, vUv).rgb), 0.0, 1.0);
  float alpha = edgeSoftness > 0.0
    ? smoothstep(threshold - edgeSoftness * 0.5, threshold + edgeSoftness * 0.5, d)
    : step(threshold, d);
  gl_FragColor = vec4(inkColor, alpha);
}
`
  ]
};
