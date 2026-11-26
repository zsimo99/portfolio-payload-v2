/**
 * All five scene formations are bound permanently as attributes (aF0..aF4), so changing
 * scenes is just two int uniforms — no buffer uploads, no frame hitches.
 *
 * Each formation attribute packs xyz + (role + kind * 2):
 *   kind 0 = world point, 1 = rigid (carried by the formation's matrix),
 *   2 = wave floor, 3 = rigid violet accent, 4 = rigid halftone dot (size follows tone on an
 *   even grid, no size jitter). role 0 = particle hidden in that formation.
 */
export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform int uFrom;
  uniform int uTo;
  uniform float uMorph;
  uniform mat4 uMatFrom;
  uniform mat4 uMatTo;
  uniform vec3 uShiftFrom;
  uniform vec3 uShiftTo;
  uniform float uPixelRatio;
  uniform float uProjScale;
  uniform float uAspect;
  uniform float uFocus;
  uniform float uMotion;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uOpacity;
  uniform float uGlint;
  uniform float uDotSize;

  attribute float aIntroParam;
  attribute vec4 aF0;
  attribute vec4 aF1;
  attribute vec4 aF2;
  attribute vec4 aF3;
  attribute vec4 aF4;
  attribute vec4 aSeed; // x: stagger, y: size, z: phase, w: tint

  varying float vAlpha;
  varying float vSoft;
  varying float vAccent;
  varying float vTint;
  varying float vCore;
  varying float vHalftone;

  vec4 formationAt(int id) {
    if (id == 0) return aF0;
    if (id == 1) return aF1;
    if (id == 2) return aF2;
    if (id == 3) return aF3;
    return aF4;
  }

  float waveField(vec2 xz, float t) {
    return sin(xz.x * 0.42 + t * 0.85) * cos(xz.y * 0.36 - t * 0.55) * 0.3
         + sin(xz.x * 0.83 - xz.y * 0.52 + t * 1.15) * 0.11;
  }

  void resolvePoint(vec4 raw, mat4 m, vec3 shift, out vec3 p, out float role, out float accent, out float rigid, out float halftone) {
    float kind = floor(raw.w * 0.5);
    role = raw.w - kind * 2.0;
    halftone = step(3.5, kind);
    float isAccent = step(2.5, kind) * (1.0 - halftone);
    rigid = step(0.5, kind) * (1.0 - step(1.5, kind)) + isAccent + halftone;
    float wave = step(1.5, kind) * (1.0 - step(2.5, kind));
    accent = isAccent;
    p = mix(raw.xyz, (m * vec4(raw.xyz, 1.0)).xyz, rigid);
    p.y += waveField(p.xz, uTime) * wave * uMotion;
    p += shift;
  }

  void main() {
    vec4 rawA = formationAt(uFrom);
    vec4 rawB = formationAt(uTo);

    vec3 pA; float roleA; float accentA; float rigidA; float halftoneA;
    vec3 pB; float roleB; float accentB; float rigidB; float halftoneB;
    resolvePoint(rawA, uMatFrom, uShiftFrom, pA, roleA, accentA, rigidA, halftoneA);
    resolvePoint(rawB, uMatTo, uShiftTo, pB, roleB, accentB, rigidB, halftoneB);

    float visA = step(0.001, roleA);
    float visB = step(0.001, roleB);

    // Particles unused by one of the two formations fade in/out in place with a slight drift
    vec3 drift = (fract(vec3(aSeed.z * 1.7, aSeed.z * 3.1, aSeed.z * 5.3)) - 0.5) * 0.8;
    pA = mix(pB + drift, pA, visA);
    pB = mix(pA + drift, pB, visB);

    // ---- Hero intro: floor rises, monogram strokes are drawn in order ----
    float isHero = uFrom == 0 ? 1.0 : 0.0;
    // Max delay (0.68) + flight window (0.32) = 1.0, so every particle lands by uIntro = 1
    float introDelay = mix(0.08 + aIntroParam * 0.4, 0.12 + aIntroParam * 0.46, rigidA) + aSeed.x * 0.1;
    float introLocal = mix(1.0, clamp((uIntro - introDelay) / 0.32, 0.0, 1.0), isHero);
    float introEase = 1.0 - pow(1.0 - introLocal, 3.0);
    vec3 introOffset = position;
    float swirl = (1.0 - introEase) * 1.8 * rigidA;
    float cs = cos(swirl);
    float sn = sin(swirl);
    introOffset.xz = vec2(cs * introOffset.x - sn * introOffset.z, sn * introOffset.x + cs * introOffset.z);
    pA += introOffset * (1.0 - introEase) * isHero;
    float introFade = mix(1.0, smoothstep(0.0, 0.45, introLocal), isHero);

    // ---- Scene morph: coherent left→right sweep with per-particle variation ----
    float spatial = clamp(pA.x / 16.0 + 0.5 + pA.y * 0.025, 0.0, 1.0);
    float order = mix(aSeed.x, spatial, 0.55);
    float span = 0.42;
    float lt = clamp((uMorph - order * (1.0 - span)) / span, 0.0, 1.0);
    float e = lt * lt * lt * (lt * (lt * 6.0 - 15.0) + 10.0);
    float bell = sin(lt * 3.14159265);

    vec3 pos = mix(pA, pB, e);

    // Low-frequency current while in flight (reads as a flow, not as noise) + a lift toward camera
    vec3 q = pos * 0.22;
    vec3 flow = vec3(
      sin(q.y * 1.7 + uTime * 0.5 + aSeed.z * 0.35),
      cos(q.x * 1.3 - uTime * 0.4 + aSeed.z * 0.25),
      sin((q.x + q.y) * 1.1 + uTime * 0.3)
    );
    pos += (flow * 0.28 + vec3(0.0, 0.0, 0.6)) * bell * uMotion;

    // ---- Visibility / role blending ----
    // Particles leaving the scene fade out early in their flight, newcomers fade in late,
    // so the in-between never doubles up into a saturated blob
    float outFade = 1.0 - smoothstep(0.0, 0.55, lt);
    float inFade = smoothstep(0.45, 1.0, lt);
    float wA = visA * mix(outFade, 1.0 - e, visB);
    float wB = visB * mix(inFade, e, visA);
    float vis = wA + wB;
    float role = (roleA * wA + roleB * wB) / max(0.0001, vis);
    float accent = (accentA * wA + accentB * wB) / max(0.0001, vis);
    float rigidMix = (rigidA * wA + rigidB * wB) / max(0.0001, vis);
    float halftoneMix = (halftoneA * wA + halftoneB * wB) / max(0.0001, vis);

    // Specular glint sweeping diagonally across the hero monogram
    float glintCoord = rawA.x * 0.8 + rawA.y * 0.6;
    float glint = exp(-pow((glintCoord - uGlint) * 3.0, 2.0)) * rigidA * (1.0 - accentA) * isHero * (1.0 - e);
    role = min(1.0, role + glint * 0.55);

    // ---- Projection + screen-space pointer field ----
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / max(0.0001, clip.w);
    vec2 dn = (ndc - uPointer) * vec2(uAspect, 1.0);
    float influence = exp(-dot(dn, dn) * 26.0) * uPointerActive * uMotion;
    vec2 pushDir = dn / max(0.0001, length(dn));
    mv.xy += pushDir * influence * 0.28 * (-mv.z / 11.0);
    mv.z += influence * 0.35;
    gl_Position = projectionMatrix * mv;

    float viewZ = max(0.6, -mv.z);
    float coc = smoothstep(0.8, 9.0, abs(viewZ - uFocus));
    float glowSize = mix(0.05, 0.11, role) * aSeed.y * (1.0 + accent * 0.45) * (1.0 + glint * 0.35);
    // Halftone: dot area follows tone (size ~ sqrt), uniform grid → no per-particle size jitter
    float halftoneSize = uDotSize * (0.15 + 0.85 * sqrt(role));
    float worldSize = mix(glowSize, halftoneSize, halftoneMix);
    // In flight, particles shrink into fine stardust so transitions read as streams, not blobs
    float px = worldSize * uProjScale / viewZ * (1.0 + coc * 1.25) * (1.0 - bell * 0.3);

    // Sub-2px points are drawn at 2px with reduced alpha to avoid shimmering
    float tinyFade = clamp(px / 2.0, 0.15, 1.0);
    gl_PointSize = clamp(px, 2.0, 26.0) * uPixelRatio;

    float nearFade = smoothstep(1.5, 4.0, viewZ);
    float farFade = 1.0 - smoothstep(24.0, 40.0, viewZ);
    float depthCue = mix(1.0, 0.42, smoothstep(-0.3, 2.4, viewZ - uFocus) * rigidMix);
    float twinkle = 1.0 - (0.12 + 0.12 * sin(uTime * (1.1 + aSeed.w * 1.6) + aSeed.z * 6.0))
                  * uMotion * (1.0 - 0.75 * halftoneMix);

    float baseAlpha = mix(mix(0.2, 0.82, role), mix(0.35, 0.95, role), halftoneMix);
    vAlpha = vis * introFade * baseAlpha * uOpacity * nearFade * farFade * depthCue
           * twinkle * tinyFade * (1.0 - bell * 0.35) / (1.0 + coc * 1.6);
    vSoft = coc;
    vAccent = accent;
    vTint = aSeed.w;
    vCore = 0.75 + role * 0.45;
    vHalftone = halftoneMix;
  }
`
