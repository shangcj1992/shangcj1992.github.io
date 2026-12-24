export const AURORA_SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const AURORA_SKY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uAuroraColor1;
  uniform vec3 uAuroraColor2;
  varying vec3 vWorldDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);

    // 通透的深邃宝蓝 -> 冰湖蓝夜空渐变（告别死黑暗淡）
    float upFactor = pow(clamp(dir.y + 0.12, 0.0, 1.0), 0.62);
    vec3 sky = mix(uHorizonColor, uTopColor, upFactor);

    // 地平线冰蓝大气辉光，衬托远景雪山轮廓
    float horizonGlow = exp(-abs(dir.y - 0.02) * 7.5);
    sky += mix(uAuroraColor2, vec3(0.45, 0.78, 1.0), 0.45) * horizonGlow * 0.36;

    // 流动极光幕帘（更舒展明亮的层次）
    if (dir.y > -0.05) {
      float angle = atan(dir.z, dir.x);
      vec2 uv1 = vec2(angle * 2.0 + uTime * 0.04, dir.y * 3.0 - uTime * 0.03);
      float band1 = fbm(uv1 + fbm(uv1 * 1.35));
      float curtain1 = smoothstep(0.36, 0.80, band1) * smoothstep(-0.02, 0.24, dir.y) * smoothstep(0.92, 0.22, dir.y);

      vec2 uv2 = vec2(angle * 1.5 - uTime * 0.03, dir.y * 3.8 + uTime * 0.02);
      float band2 = fbm(uv2 + vec2(3.1, 1.7));
      float curtain2 = smoothstep(0.42, 0.82, band2) * smoothstep(0.04, 0.32, dir.y) * smoothstep(0.88, 0.18, dir.y);

      float streaks = 0.72 + 0.28 * sin(angle * 24.0 + band1 * 7.0 + uTime * 0.55);

      sky += uAuroraColor1 * curtain1 * streaks * 0.92;
      sky += uAuroraColor2 * curtain2 * streaks * 0.78;
    }

    // 璀璨繁星与银河微光
    vec2 starUv = vec2(atan(dir.z, dir.x) * 48.0, dir.y * 48.0);
    vec2 grid = floor(starUv);
    vec2 local = fract(starUv) - 0.5;
    float rnd = hash(grid);
    if (rnd > 0.94 && dir.y > 0.02) {
      float dist = length(local);
      float twinkle = 0.58 + 0.42 * sin(uTime * 2.4 + rnd * 100.0);
      float star = smoothstep(0.22, 0.0, dist) * twinkle;
      sky += vec3(0.92, 0.97, 1.0) * star * 1.15;
    }

    sky = mix(sky, uHorizonColor * 0.75, smoothstep(0.02, -0.35, dir.y));
    gl_FragColor = vec4(sky, 1.0);
  }
`;

export const TREE_PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;

  attribute vec3 aBloomPos;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aIsLight;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vIsLight;

  void main() {
    float localDelay = fract(aPhase * 0.37) * 0.2;
    float t = clamp((uMorph - localDelay) / (1.0 - localDelay), 0.0, 1.0);
    float ease = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;

    float swirlAngle = sin(ease * 3.14159265) * 1.2 * (0.4 + aIsLight * 0.7);
    vec3 targetPos = mix(position, aBloomPos, ease);

    float c = cos(swirlAngle);
    float s = sin(swirlAngle);
    targetPos.xz = mat2(c, -s, s, c) * targetPos.xz;

    float floatAmp = mix(0.015, 0.22, ease);
    targetPos.x += sin(uTime * 1.1 + aPhase) * floatAmp;
    targetPos.y += cos(uTime * 0.9 + aPhase * 1.3) * floatAmp;
    targetPos.z += sin(uTime * 0.8 + aPhase * 0.7) * floatAmp;

    vec4 mvPosition = modelViewMatrix * vec4(targetPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.75 + 0.28 * sin(uTime * (2.2 + aIsLight * 2.0) + aPhase * 6.28);
    float bloomScale = mix(1.0, 1.45, ease);
    // 静谧态保持细腻灯珠，绽放态适当放大形成璀璨星海
    float pointSize = aSize * uPixelRatio * twinkle * bloomScale * (175.0 / max(1.0, -mvPosition.z));
    gl_PointSize = clamp(pointSize, 1.8, 16.0);

    vColor = aColor * (0.95 + aIsLight * 0.35 + ease * 0.25);
    vAlpha = mix(0.78, 0.88, ease);
    vIsLight = aIsLight;
  }
`;

export const TREE_PARTICLE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vIsLight;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // 清晰锐利的光点边缘，减少大面积半透明光雾叠加
    float core = smoothstep(0.5, 0.14, d);
    float hotCenter = smoothstep(0.18, 0.0, d);
    vec3 finalCol = vColor + vec3(1.0, 0.96, 0.85) * hotCenter * (0.25 + vIsLight * 0.3);

    gl_FragColor = vec4(finalCol, core * vAlpha);
  }
`;

export const GROUND_GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const GROUND_GLOW_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform vec3 uGlowColor;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    if (r > 1.0) discard;

    // 柔和暖金色地光，不刺眼
    float baseGlow = exp(-r * r * 6.0);
    float ringRadius = mix(0.66, 0.84, uMorph);
    float ring = smoothstep(0.03, 0.0, abs(r - ringRadius)) * (0.25 + 0.1 * sin(uTime * 1.8));

    float alpha = clamp(baseGlow * mix(0.45, 0.28, uMorph) + ring * 0.3, 0.0, 0.75);
    vec3 col = mix(uGlowColor, vec3(1.0, 0.86, 0.6), baseGlow * 0.35);

    gl_FragColor = vec4(col, alpha);
  }
`;
