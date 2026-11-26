export const particleFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vSoft;
  varying float vAccent;
  varying float vTint;
  varying float vCore;
  varying float vHalftone;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    // DIGITAL MATTER palette: #FFFFFF core, #B8A6FF lavender / #8066FF violet corona
    vec3 white = vec3(1.0);
    vec3 lavender = vec3(0.722, 0.651, 1.0);
    vec3 violet = vec3(0.502, 0.400, 1.0);

    // In focus: hot core + soft corona. Out of focus: even creamy disc.
    float core = exp(-r * r * 14.0);
    float corona = exp(-r * r * 3.8) * 0.5;
    float sharp = min(1.0, core + corona);
    float soft = smoothstep(1.0, 0.2, r) * 0.5;
    float intensity = mix(sharp, soft, vSoft);
    // Halftone portrait: solid soft-edged discs (dot area carries the tone) instead of glows
    float disc = smoothstep(1.0, 0.62, r);
    intensity = mix(intensity, min(1.0, disc * 0.85 + core * 0.3), vHalftone);

    vec3 halo = mix(lavender, violet, vTint * 0.7);
    vec3 color = mix(halo, white, clamp(core * vCore, 0.0, 1.0));
    color = mix(color, mix(violet, lavender, core * 0.7), vAccent);
    // Halftone tone ramp: violet shadows → lavender mid-tones → white highlights
    float tone = clamp((vCore - 0.75) / 0.45, 0.0, 1.0);
    vec3 halftoneColor = mix(mix(violet, lavender, smoothstep(0.0, 0.45, tone)), white, smoothstep(0.4, 1.0, tone) * 0.9);
    color = mix(color, halftoneColor, vHalftone);

    float alpha = intensity * vAlpha;
    if (alpha < 0.004) discard;

    // AdditiveBlending multiplies rgb by alpha
    gl_FragColor = vec4(color, alpha);
  }
`
