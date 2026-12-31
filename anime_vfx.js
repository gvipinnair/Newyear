/**
 * anime_vfx.js
 * Drop-in Canvas anime title and post-processing VFX helpers for newyear2027.
 *
 * Both functions draw directly into the supplied 2D context. Call them from
 * your existing animation loop; timeSec should be elapsed seconds.
 */

const clamp01 = (value) => Math.max(0, Math.min(1, Number(value) || 0));

const SEASON_PALETTES = {
  winter: ["160, 205, 255", "205, 225, 255"],
  spring: ["255, 190, 225", "255, 225, 240"],
  summer: ["145, 225, 255", "205, 245, 255"],
  autumn: ["255, 190, 115", "255, 225, 175"],
};

/**
 * Draws a softly animated, rainbow-gradient title.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width Canvas drawing-buffer width.
 * @param {number} height Canvas drawing-buffer height.
 * @param {number} progress Animation progress (0..1).
 */
export function drawRainbowIntro(ctx, width, height, progress) {
  if (!ctx || width <= 0 || height <= 0) return;

  const t = clamp01(progress);
  // Smooth fade at both ends, with a gentle entrance.
  const fadeIn = clamp01(t * 4);
  const fadeOut = clamp01((1 - t) * 4);
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.001) return;

  const easeOut = 1 - Math.pow(1 - fadeIn, 3);
  const fontSize = Math.max(28, Math.min(68, Math.round(width * 0.05)));
  const y = height * 0.5 + (1 - easeOut) * 18;
  const pulse = 1 + Math.sin(t * Math.PI * 2) * 0.012;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(width / 2, y);
  ctx.scale(pulse, pulse);

  const grad = ctx.createLinearGradient(-width * 0.28, 0, width * 0.28, 0);
  grad.addColorStop(0, "#ff7eb6");
  grad.addColorStop(0.2, "#ffd166");
  grad.addColorStop(0.4, "#72efdd");
  grad.addColorStop(0.6, "#64dfdf");
  grad.addColorStop(0.8, "#b5179e");
  grad.addColorStop(1, "#ff9f1c");

  ctx.font = `600 ${fontSize}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  // Soft outer bloom, then a crisp gradient foreground.
  ctx.shadowColor = "rgba(255, 220, 255, 0.72)";
  ctx.shadowBlur = Math.max(12, fontSize * 0.38);
  ctx.fillStyle = grad;
  ctx.fillText("For you Chippy", 0, 0);

  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(1, fontSize * 0.018);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
  ctx.strokeText("For you Chippy", 0, 0);
  ctx.restore();
}

/**
 * Adds cinematic edge shading and a slowly pulsing seasonal light bloom.
 * Draw this after the scene, before any UI that should remain unaffected.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width Canvas drawing-buffer width.
 * @param {number} height Canvas drawing-buffer height.
 * @param {number} timeSec Elapsed animation time in seconds.
 * @param {"winter"|"spring"|"summer"|"autumn"} season
 */
export function applyAnimePostFX(ctx, width, height, timeSec, season = "winter") {
  if (!ctx || width <= 0 || height <= 0) return;

  const time = Number.isFinite(timeSec) ? timeSec : 0;
  const [primary, secondary] = SEASON_PALETTES[season] || SEASON_PALETTES.winter;

  ctx.save();

  // Cinematic vignette: transparent in the center, gently dark at the edges.
  const outerRadius = Math.hypot(width, height) * 0.68;
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * 0.18,
    width * 0.5,
    height * 0.5,
    outerRadius
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(0.68, "rgba(5, 8, 20, 0.12)");
  vignette.addColorStop(1, "rgba(8, 10, 24, 0.48)");
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  // Atmospheric bloom. Screen blending brightens highlights without
  // covering the underlying scene with a flat translucent layer.
  const pulse = 0.16 + 0.035 * Math.sin(time * 1.15);
  const bloomX = width * (0.68 + Math.sin(time * 0.12) * 0.018);
  const bloomY = height * 0.22;
  const bloomRadius = Math.max(width, height) * 0.42;

  ctx.globalCompositeOperation = "screen";
  const glow = ctx.createRadialGradient(
    bloomX, bloomY, 0,
    bloomX, bloomY, bloomRadius
  );
  glow.addColorStop(0, `rgba(${primary}, ${pulse.toFixed(3)})`);
  glow.addColorStop(0.48, `rgba(${secondary}, ${(pulse * 0.42).toFixed(3)})`);
  glow.addColorStop(1, `rgba(${primary}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}
