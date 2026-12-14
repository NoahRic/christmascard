import { THEME_META } from '../data/presets';
import type { BackInkMode, ThemeId } from '../types';

export interface ThemeDrawContext {
  ctx: CanvasRenderingContext2D;
  trimW: number; // px (without bleed)
  trimH: number; // px (without bleed)
  bleedPx: number;
  borderPx: number;
  dpi: number;
}

function traceHollyLeafPath(
  ctx: CanvasRenderingContext2D,
  length: number,
  halfWidth: number
) {
  ctx.beginPath();
  ctx.moveTo(0, 0);

  // Upper margin: 3 sharp spine tips with deep concave holly scallops
  ctx.quadraticCurveTo(
    length * 0.11,
    -halfWidth * 0.28,
    length * 0.24,
    -halfWidth * 0.78
  );
  ctx.quadraticCurveTo(
    length * 0.39,
    -halfWidth * 0.34,
    length * 0.53,
    -halfWidth * 1.0
  );
  ctx.quadraticCurveTo(
    length * 0.67,
    -halfWidth * 0.3,
    length * 0.79,
    -halfWidth * 0.74
  );
  ctx.quadraticCurveTo(
    length * 0.87,
    -halfWidth * 0.2,
    length,
    0
  );

  // Lower margin: symmetric 3 sharp spine tips back to base
  ctx.quadraticCurveTo(
    length * 0.87,
    halfWidth * 0.2,
    length * 0.79,
    halfWidth * 0.74
  );
  ctx.quadraticCurveTo(
    length * 0.67,
    halfWidth * 0.3,
    length * 0.53,
    halfWidth * 1.0
  );
  ctx.quadraticCurveTo(
    length * 0.39,
    halfWidth * 0.34,
    length * 0.24,
    halfWidth * 0.78
  );
  ctx.quadraticCurveTo(
    length * 0.11,
    halfWidth * 0.28,
    0,
    0
  );
  ctx.closePath();
}

function drawHollyLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  length: number,
  halfWidth: number,
  darkGreen = '#194A2E',
  lightGreen = '#2E6F46'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Short woody stem
  ctx.strokeStyle = '#143822';
  ctx.lineWidth = Math.max(0.9, halfWidth * 0.11);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-length * 0.08, 0);
  ctx.lineTo(length * 0.04, 0);
  ctx.stroke();

  // Base deep-green leaf fill
  traceHollyLeafPath(ctx, length, halfWidth);
  const baseGrad = ctx.createLinearGradient(0, 0, length, 0);
  baseGrad.addColorStop(0, darkGreen);
  baseGrad.addColorStop(1, '#143B24');
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // Glossy two-tone upper-half highlight clipped to leaf silhouette
  ctx.save();
  traceHollyLeafPath(ctx, length, halfWidth);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(0, -halfWidth, length, 0);
  topGrad.addColorStop(0, lightGreen);
  topGrad.addColorStop(1, '#225937');
  ctx.fillStyle = topGrad;
  ctx.fillRect(-2, -halfWidth * 1.2, length + 4, halfWidth * 1.2);
  ctx.restore();

  // Crisp dark botanical outline so spine tips stay razor-sharp
  traceHollyLeafPath(ctx, length, halfWidth);
  ctx.strokeStyle = '#0F301C';
  ctx.lineWidth = Math.max(0.65, halfWidth * 0.065);
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 3;
  ctx.stroke();

  // Pale sage central midrib vein
  ctx.strokeStyle = 'rgba(218, 238, 216, 0.72)';
  ctx.lineWidth = Math.max(0.6, halfWidth * 0.065);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(length * 0.02, 0);
  ctx.lineTo(length * 0.91, 0);
  ctx.stroke();

  // Delicate curved lateral veins toward each spine pair
  ctx.strokeStyle = 'rgba(218, 238, 216, 0.42)';
  ctx.lineWidth = Math.max(0.45, halfWidth * 0.042);
  const veins: Array<[number, number, number]> = [
    [0.14, 0.23, 0.64],
    [0.36, 0.51, 0.82],
    [0.62, 0.76, 0.58],
  ];
  for (const [startT, endT, yRatio] of veins) {
    const sx = length * startT;
    const ex = length * endT;
    const cx = length * ((startT + endT) * 0.52);
    const ey = halfWidth * yRatio;

    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.quadraticCurveTo(cx, -ey * 0.35, ex, -ey);
    ctx.moveTo(sx, 0);
    ctx.quadraticCurveTo(cx, ey * 0.35, ex, ey);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHollyBerry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  ctx.save();

  // Soft shadow to lift berry off the green leaves
  ctx.fillStyle = 'rgba(14, 34, 21, 0.28)';
  ctx.beginPath();
  ctx.arc(x + radius * 0.14, y + radius * 0.16, radius * 1.02, 0, Math.PI * 2);
  ctx.fill();

  // Glossy crimson gradient body
  const grad = ctx.createRadialGradient(
    x - radius * 0.32,
    y - radius * 0.32,
    radius * 0.1,
    x,
    y,
    radius
  );
  grad.addColorStop(0, '#E34244');
  grad.addColorStop(0.55, '#B21E26');
  grad.addColorStop(1, '#731017');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#681016';
  ctx.lineWidth = Math.max(0.5, radius * 0.11);
  ctx.stroke();

  // Specular highlight dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
  ctx.beginPath();
  ctx.arc(
    x - radius * 0.3,
    y - radius * 0.3,
    radius * 0.24,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Tiny dark calyx dot
  ctx.fillStyle = 'rgba(42, 9, 12, 0.65)';
  ctx.beginPath();
  ctx.arc(
    x + radius * 0.32,
    y + radius * 0.32,
    radius * 0.13,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

function drawSubtlePineTuft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  length: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  ctx.lineWidth = Math.max(0.75, length * 0.028);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.stroke();

  const steps = 6;
  ctx.lineWidth = Math.max(0.6, length * 0.018);
  for (let i = 1; i <= steps; i++) {
    const t = (i / (steps + 0.6)) * length;
    const nLen = length * (0.21 - (i / steps) * 0.08);
    ctx.beginPath();
    ctx.moveTo(t, 0);
    ctx.lineTo(t + nLen * 0.5, -nLen);
    ctx.moveTo(t, 0);
    ctx.lineTo(t + nLen * 0.5, nLen);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHollyCorner(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  scalePx: number,
  includePineAccent = true
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(flipX, flipY);

  // Delicate pine-needle sprigs tucked gently behind the holly leaves
  if (includePineAccent) {
    drawSubtlePineTuft(
      ctx,
      scalePx * 0.12,
      scalePx * 0.04,
      0.24,
      scalePx * 1.4,
      'rgba(43, 88, 60, 0.5)'
    );
    drawSubtlePineTuft(
      ctx,
      scalePx * 0.04,
      scalePx * 0.12,
      Math.PI / 2 - 0.24,
      scalePx * 1.4,
      'rgba(43, 88, 60, 0.5)'
    );
  }

  // Smaller 3rd diagonal holly leaf tucked neatly into the corner bend
  drawHollyLeaf(
    ctx,
    scalePx * 0.08,
    scalePx * 0.08,
    Math.PI * 0.25,
    scalePx * 0.84,
    scalePx * 0.25,
    '#164128',
    '#255E3B'
  );

  // Main horizontal holly leaf hugging the top/bottom border edge
  drawHollyLeaf(
    ctx,
    scalePx * 0.1,
    scalePx * 0.01,
    0.065,
    scalePx * 2.1,
    scalePx * 0.42
  );

  // Main vertical holly leaf hugging the left/right border edge
  drawHollyLeaf(
    ctx,
    scalePx * 0.01,
    scalePx * 0.1,
    Math.PI / 2 - 0.065,
    scalePx * 2.1,
    scalePx * 0.42
  );

  // Glossy 3-berry holly cluster nestled at the stem junction
  const r = Math.max(2.1, scalePx * 0.155);
  drawHollyBerry(ctx, scalePx * 0.23, scalePx * 0.05, r);
  drawHollyBerry(ctx, scalePx * 0.05, scalePx * 0.23, r);
  drawHollyBerry(ctx, scalePx * 0.03, scalePx * 0.03, r * 1.04);

  ctx.restore();
}

function drawHollyEdgeAccent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angleRad: number,
  scalePx: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);

  drawHollyLeaf(ctx, scalePx * 0.05, 0, 0, scalePx * 1.2, scalePx * 0.27);
  drawHollyLeaf(
    ctx,
    -scalePx * 0.05,
    0,
    Math.PI,
    scalePx * 1.2,
    scalePx * 0.27
  );

  const r = Math.max(1.8, scalePx * 0.115);
  drawHollyBerry(ctx, -r * 0.72, r * 0.48, r);
  drawHollyBerry(ctx, r * 0.72, r * 0.48, r);
  drawHollyBerry(ctx, 0, -r * 0.58, r * 1.03);

  ctx.restore();
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.8, radius * 0.075);

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    // Two chevrons on each arm
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(-radius * 0.2, -radius * 0.72);
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(radius * 0.2, -radius * 0.72);
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(-radius * 0.13, -radius * 0.91);
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(radius * 0.13, -radius * 0.91);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = radius * 0.24;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const a = (i * Math.PI) / 4;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? (i % 4 === 0 ? radius : radius * 0.68) : radius * 0.22;
    const a = (i * Math.PI) / 8;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrescentMoon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  bgColor: string,
  angleRad = -0.4
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(radius * 0.36, -radius * 0.14, radius * 0.84, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  height: number,
  width: number,
  fillColor: string,
  strokeColor?: string
) {
  ctx.save();
  ctx.translate(baseX, baseY);

  // Trunk
  const trunkH = height * 0.14;
  const trunkW = width * 0.16;
  ctx.fillStyle = '#5D4028';
  ctx.fillRect(-trunkW / 2, -trunkH, trunkW, trunkH);

  // Three layered bough tiers
  const tiers = [
    { topY: -height, botY: -height * 0.56, halfW: width * 0.28 },
    { topY: -height * 0.72, botY: -height * 0.32, halfW: width * 0.42 },
    { topY: -height * 0.46, botY: -trunkH * 0.85, halfW: width * 0.5 },
  ];
  ctx.fillStyle = fillColor;
  for (const t of tiers) {
    ctx.beginPath();
    ctx.moveTo(0, t.topY);
    ctx.lineTo(t.halfW, t.botY);
    ctx.quadraticCurveTo(0, t.botY - height * 0.04, -t.halfW, t.botY);
    ctx.closePath();
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = Math.max(0.5, width * 0.025);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMistletoeLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  length: number,
  halfWidth: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    length * 0.25,
    -halfWidth * 0.95,
    length * 0.78,
    -halfWidth * 1.1,
    length,
    0
  );
  ctx.bezierCurveTo(
    length * 0.78,
    halfWidth * 1.1,
    length * 0.25,
    halfWidth * 0.95,
    0,
    0
  );
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -halfWidth, length, halfWidth);
  grad.addColorStop(0, '#5A7E64');
  grad.addColorStop(0.55, '#6E9377');
  grad.addColorStop(1, '#4C6E56');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#3D5B46';
  ctx.lineWidth = Math.max(0.5, halfWidth * 0.08);
  ctx.stroke();

  // Soft center vein
  ctx.strokeStyle = 'rgba(232, 242, 232, 0.55)';
  ctx.lineWidth = Math.max(0.45, halfWidth * 0.07);
  ctx.beginPath();
  ctx.moveTo(length * 0.06, 0);
  ctx.lineTo(length * 0.84, 0);
  ctx.stroke();

  ctx.restore();
}

function drawPearlBerry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  ctx.save();
  ctx.fillStyle = 'rgba(55, 76, 62, 0.22)';
  ctx.beginPath();
  ctx.arc(x + radius * 0.14, y + radius * 0.16, radius, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(
    x - radius * 0.3,
    y - radius * 0.3,
    radius * 0.08,
    x,
    y,
    radius
  );
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.65, '#ECEAE2');
  grad.addColorStop(1, '#C7C9BD');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(92, 114, 98, 0.55)';
  ctx.lineWidth = Math.max(0.45, radius * 0.11);
  ctx.stroke();

  // Tiny dark berry crown dot
  ctx.fillStyle = 'rgba(65, 78, 68, 0.65)';
  ctx.beginPath();
  ctx.arc(x + radius * 0.28, y + radius * 0.28, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTinyBow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  size: number,
  color: string,
  edgeColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Ribbon tails
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.1, size * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-size * 0.18, size * 0.45, -size * 0.34, size * 0.78);
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.18, size * 0.45, size * 0.34, size * 0.78);
  ctx.stroke();

  // Left and right loops
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      dir * size * 0.45,
      -size * 0.55,
      dir * size * 0.95,
      -size * 0.2,
      dir * size * 0.78,
      size * 0.18
    );
    ctx.bezierCurveTo(
      dir * size * 0.55,
      size * 0.38,
      dir * size * 0.22,
      size * 0.18,
      0,
      0
    );
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = Math.max(0.5, size * 0.06);
    ctx.stroke();
  }

  // Center knot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = Math.max(0.5, size * 0.06);
  ctx.stroke();
  ctx.restore();
}

function drawMistletoeCorner(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  scalePx: number
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(flipX, flipY);

  // Forked woody sage stems hugging the two edges
  ctx.strokeStyle = '#4B6B54';
  ctx.lineWidth = Math.max(0.9, scalePx * 0.055);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(scalePx * 0.9, scalePx * 0.06, scalePx * 1.95, scalePx * 0.14);
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(scalePx * 0.06, scalePx * 0.9, scalePx * 0.14, scalePx * 1.95);
  ctx.stroke();

  // Horizontal arm paired leaves
  drawMistletoeLeaf(ctx, scalePx * 0.48, scalePx * 0.03, -0.34, scalePx * 0.82, scalePx * 0.22);
  drawMistletoeLeaf(ctx, scalePx * 0.52, scalePx * 0.06, 0.36, scalePx * 0.78, scalePx * 0.21);
  drawMistletoeLeaf(ctx, scalePx * 1.22, scalePx * 0.09, -0.26, scalePx * 0.85, scalePx * 0.22);
  drawMistletoeLeaf(ctx, scalePx * 1.24, scalePx * 0.11, 0.32, scalePx * 0.76, scalePx * 0.2);

  // Vertical arm paired leaves
  drawMistletoeLeaf(ctx, scalePx * 0.03, scalePx * 0.48, Math.PI / 2 + 0.34, scalePx * 0.82, scalePx * 0.22);
  drawMistletoeLeaf(ctx, scalePx * 0.06, scalePx * 0.52, Math.PI / 2 - 0.36, scalePx * 0.78, scalePx * 0.21);
  drawMistletoeLeaf(ctx, scalePx * 0.09, scalePx * 1.22, Math.PI / 2 + 0.26, scalePx * 0.85, scalePx * 0.22);
  drawMistletoeLeaf(ctx, scalePx * 0.11, scalePx * 1.24, Math.PI / 2 - 0.32, scalePx * 0.76, scalePx * 0.2);

  // Pearl mistletoe berry clusters
  const r = Math.max(1.8, scalePx * 0.125);
  drawPearlBerry(ctx, scalePx * 0.54, scalePx * 0.05, r);
  drawPearlBerry(ctx, scalePx * 0.68, scalePx * 0.13, r * 0.9);
  drawPearlBerry(ctx, scalePx * 1.28, scalePx * 0.1, r * 0.92);
  drawPearlBerry(ctx, scalePx * 0.05, scalePx * 0.54, r);
  drawPearlBerry(ctx, scalePx * 0.13, scalePx * 0.68, r * 0.9);
  drawPearlBerry(ctx, scalePx * 0.1, scalePx * 1.28, r * 0.92);

  // Delicate crimson ribbon bow at the corner knot
  drawTinyBow(ctx, scalePx * 0.1, scalePx * 0.1, -Math.PI / 4, scalePx * 0.36, '#B02F36', '#7A1D22');

  ctx.restore();
}

function drawBerryBranchCorner(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  scalePx: number
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(flipX, flipY);

  // Slender curving winter twigs along horizontal & vertical margins
  ctx.strokeStyle = '#5C3B34';
  ctx.lineWidth = Math.max(0.95, scalePx * 0.052);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(scalePx * 0.02, scalePx * 0.02);
  ctx.quadraticCurveTo(scalePx * 1.05, scalePx * 0.04, scalePx * 2.25, scalePx * 0.14);
  ctx.moveTo(scalePx * 0.02, scalePx * 0.02);
  ctx.quadraticCurveTo(scalePx * 0.04, scalePx * 1.05, scalePx * 0.14, scalePx * 2.25);
  ctx.stroke();

  // Small sage winter leaves along twigs
  const smallLeaf = (lx: number, ly: number, a: number, len: number) => {
    drawMistletoeLeaf(ctx, lx, ly, a, len, len * 0.28);
  };
  smallLeaf(scalePx * 0.32, scalePx * 0.04, 0.35, scalePx * 0.55);
  smallLeaf(scalePx * 0.95, scalePx * 0.06, -0.32, scalePx * 0.58);
  smallLeaf(scalePx * 1.58, scalePx * 0.1, 0.28, scalePx * 0.52);
  smallLeaf(scalePx * 0.04, scalePx * 0.32, Math.PI / 2 - 0.35, scalePx * 0.55);
  smallLeaf(scalePx * 0.06, scalePx * 0.95, Math.PI / 2 + 0.32, scalePx * 0.58);
  smallLeaf(scalePx * 0.1, scalePx * 1.58, Math.PI / 2 - 0.28, scalePx * 0.52);

  // Cranberry clusters along both branches + frosted blush buds
  const r = Math.max(1.8, scalePx * 0.125);
  const redPts: Array<[number, number, number]> = [
    [0.08, 0.08, 1.05],
    [0.24, 0.04, 0.95],
    [0.04, 0.24, 0.95],
    [0.64, 0.02, 0.92],
    [0.78, 0.14, 0.96],
    [1.32, 0.04, 0.88],
    [1.46, 0.16, 0.85],
    [1.96, 0.09, 0.8],
    [0.02, 0.64, 0.92],
    [0.14, 0.78, 0.96],
    [0.04, 1.32, 0.88],
    [0.16, 1.46, 0.85],
    [0.09, 1.96, 0.8],
  ];
  for (const [bx, by, mult] of redPts) {
    drawHollyBerry(ctx, bx * scalePx, by * scalePx, r * mult);
  }

  // Frosted snow-dusted buds
  ctx.fillStyle = '#F7ECEC';
  ctx.strokeStyle = 'rgba(140, 29, 46, 0.45)';
  ctx.lineWidth = Math.max(0.4, r * 0.12);
  const frostPts: Array<[number, number]> = [
    [0.48, 0.15],
    [1.14, 0.14],
    [1.76, 0.04],
    [0.15, 0.48],
    [0.14, 1.14],
    [0.04, 1.76],
  ];
  for (const [fx, fy] of frostPts) {
    ctx.beginPath();
    ctx.arc(fx * scalePx, fy * scalePx, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawPoinsettiaPetal(
  ctx: CanvasRenderingContext2D,
  angleRad: number,
  length: number,
  halfWidth: number,
  baseColor: string,
  tipColor: string,
  veinColor: string
) {
  ctx.save();
  ctx.rotate(angleRad);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    length * 0.25,
    -halfWidth,
    length * 0.7,
    -halfWidth * 0.85,
    length,
    0
  );
  ctx.bezierCurveTo(
    length * 0.7,
    halfWidth * 0.85,
    length * 0.25,
    halfWidth,
    0,
    0
  );
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, baseColor);
  grad.addColorStop(1, tipColor);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(65, 10, 14, 0.45)';
  ctx.lineWidth = Math.max(0.45, halfWidth * 0.06);
  ctx.stroke();

  ctx.strokeStyle = veinColor;
  ctx.lineWidth = Math.max(0.45, halfWidth * 0.06);
  ctx.beginPath();
  ctx.moveTo(length * 0.08, 0);
  ctx.lineTo(length * 0.82, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPoinsettiaCorner(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  scalePx: number
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(flipX, flipY);

  // Deep green foliage leaves peeking along the two edges
  drawPoinsettiaPetal(ctx, 0.08, scalePx * 1.85, scalePx * 0.36, '#143D26', '#245E3C', 'rgba(180,220,190,0.45)');
  drawPoinsettiaPetal(ctx, Math.PI / 2 - 0.08, scalePx * 1.85, scalePx * 0.36, '#143D26', '#245E3C', 'rgba(180,220,190,0.45)');

  // Outer crimson bracts
  const outerAngles = [-0.08, 0.28, 0.68, 1.08, 1.48, 1.65];
  for (const a of outerAngles) {
    const isEdge = a < 0.2 || a > 1.35;
    const len = isEdge ? scalePx * 1.38 : scalePx * 0.86;
    drawPoinsettiaPetal(
      ctx,
      a,
      len,
      len * 0.3,
      '#9B1520',
      '#C92832',
      'rgba(255, 196, 178, 0.42)'
    );
  }

  // Inner bright scarlet bracts
  const innerAngles = [0.06, 0.46, 0.86, 1.26, 1.52];
  for (const a of innerAngles) {
    const isEdge = a < 0.2 || a > 1.35;
    const len = isEdge ? scalePx * 0.96 : scalePx * 0.64;
    drawPoinsettiaPetal(
      ctx,
      a,
      len,
      len * 0.28,
      '#B81E28',
      '#E84245',
      'rgba(255, 224, 190, 0.5)'
    );
  }

  // Golden stamen cluster at center
  const r = Math.max(1.4, scalePx * 0.085);
  const dots: Array<[number, number]> = [
    [0, 0],
    [r * 1.5, 0],
    [0, r * 1.5],
    [r * 1.15, r * 1.15],
    [-r * 0.9, r * 0.7],
    [r * 0.7, -r * 0.9],
  ];
  for (const [dx, dy] of dots) {
    ctx.fillStyle = '#F3D27A';
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9C6D1E';
    ctx.lineWidth = Math.max(0.35, r * 0.18);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBauble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  topAnchorY: number,
  colorLight: string,
  colorMid: string,
  colorDark: string,
  stripeColor?: string
) {
  ctx.save();

  // Fine gold hanging cord
  ctx.strokeStyle = '#C49A45';
  ctx.lineWidth = Math.max(0.65, radius * 0.08);
  ctx.beginPath();
  ctx.moveTo(cx, topAnchorY);
  ctx.lineTo(cx, cy - radius * 1.08);
  ctx.stroke();

  // Crown cap
  const capW = radius * 0.44;
  const capH = radius * 0.26;
  ctx.fillStyle = '#D4AF5A';
  ctx.strokeStyle = '#8F6B24';
  ctx.lineWidth = Math.max(0.45, radius * 0.06);
  ctx.fillRect(cx - capW / 2, cy - radius - capH * 0.7, capW, capH);
  ctx.strokeRect(cx - capW / 2, cy - radius - capH * 0.7, capW, capH);

  // Hanging loop
  ctx.beginPath();
  ctx.arc(cx, cy - radius - capH * 0.8, radius * 0.14, 0, Math.PI * 2);
  ctx.stroke();

  // Glossy sphere
  const grad = ctx.createRadialGradient(
    cx - radius * 0.34,
    cy - radius * 0.34,
    radius * 0.08,
    cx,
    cy,
    radius
  );
  grad.addColorStop(0, colorLight);
  grad.addColorStop(0.55, colorMid);
  grad.addColorStop(1, colorDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Optional decorative gold band clipped to sphere
  if (stripeColor) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = Math.max(0.8, radius * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.stroke();
    ctx.restore();
  }

  // Crisp edge + specular crescent
  ctx.strokeStyle = colorDark;
  ctx.lineWidth = Math.max(0.45, radius * 0.06);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(
    cx - radius * 0.32,
    cy - radius * 0.32,
    radius * 0.22,
    radius * 0.13,
    -Math.PI / 4,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

function drawFairyBulb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  radius: number,
  glowHex: string,
  coreHex: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  // Soft warm radial halo
  const halo = ctx.createRadialGradient(0, radius * 0.6, 0, 0, radius * 0.6, radius * 3.1);
  halo.addColorStop(0, glowHex);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, radius * 0.6, radius * 3.1, 0, Math.PI * 2);
  ctx.fill();

  // Socket cap
  ctx.fillStyle = '#2B3B35';
  ctx.fillRect(-radius * 0.42, -radius * 0.35, radius * 0.84, radius * 0.55);

  // Teardrop glass bulb
  ctx.fillStyle = coreHex;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.36, radius * 0.18);
  ctx.bezierCurveTo(
    -radius * 0.92,
    radius * 0.95,
    -radius * 0.52,
    radius * 1.75,
    0,
    radius * 1.85
  );
  ctx.bezierCurveTo(
    radius * 0.52,
    radius * 1.75,
    radius * 0.92,
    radius * 0.95,
    radius * 0.36,
    radius * 0.18
  );
  ctx.closePath();
  ctx.fill();

  // Hot filament highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.beginPath();
  ctx.arc(-radius * 0.16, radius * 0.95, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSelbuStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, radius * 0.16);
  ctx.lineCap = 'square';

  // 8-point Nordic knit star
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    const len = i % 2 === 0 ? radius : radius * 0.78;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Tiny center diamond
  ctx.fillStyle = color;
  ctx.beginPath();
  const d = radius * 0.34;
  ctx.moveTo(0, -d);
  ctx.lineTo(d, 0);
  ctx.lineTo(0, d);
  ctx.lineTo(-d, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawArtDecoCorner(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  flipX: 1 | -1,
  flipY: 1 | -1,
  size: number,
  gold: string
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = gold;
  ctx.fillStyle = gold;

  // Stepped geometric corner brackets
  ctx.lineWidth = Math.max(0.9, size * 0.036);
  ctx.beginPath();
  ctx.moveTo(0, size * 1.65);
  ctx.lineTo(0, 0);
  ctx.lineTo(size * 1.65, 0);
  ctx.stroke();

  ctx.lineWidth = Math.max(0.6, size * 0.022);
  ctx.beginPath();
  ctx.moveTo(size * 0.18, size * 1.45);
  ctx.lineTo(size * 0.18, size * 0.18);
  ctx.lineTo(size * 1.45, size * 0.18);
  ctx.stroke();

  // Art Deco sunburst fan arcs & rays
  const fanR = size * 0.62;
  ctx.beginPath();
  ctx.arc(0, 0, fanR, 0, Math.PI / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, fanR * 0.56, 0, Math.PI / 2);
  ctx.stroke();

  const rays = 5;
  for (let i = 1; i < rays; i++) {
    const a = (i / rays) * (Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * fanR * 0.16, Math.sin(a) * fanR * 0.16);
    ctx.lineTo(Math.cos(a) * fanR, Math.sin(a) * fanR);
    ctx.stroke();
  }

  // Tiny gold diamond accents along arms
  const d = size * 0.09;
  const pts: Array<[number, number]> = [
    [size * 1.05, size * 0.09],
    [size * 0.09, size * 1.05],
  ];
  for (const [dx, dy] of pts) {
    ctx.beginPath();
    ctx.moveTo(dx, dy - d);
    ctx.lineTo(dx + d, dy);
    ctx.lineTo(dx, dy + d);
    ctx.lineTo(dx - d, dy);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawFrontThemeFrame({
  ctx,
  trimW,
  trimH,
  bleedPx,
  borderPx,
  dpi,
  themeId,
}: ThemeDrawContext & { themeId: ThemeId }): void {
  const meta = THEME_META[themeId];
  const fullX = -bleedPx;
  const fullY = -bleedPx;
  const fullW = trimW + bleedPx * 2;
  const fullH = trimH + bleedPx * 2;
  const pxPt = dpi / 72;

  // Base background extending across bleed
  ctx.fillStyle = meta.bgColor;
  ctx.fillRect(fullX, fullY, fullW, fullH);

  if (themeId === 'pine-holly') {
    const inset = Math.max(borderPx * 0.34, 0.05 * dpi);
    ctx.strokeStyle = '#2B533D';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    ctx.strokeStyle = 'rgba(158, 42, 43, 0.45)';
    ctx.lineWidth = Math.max(0.8, 0.55 * pxPt);
    const inner = inset + 0.03 * dpi;
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    const hollyScale = Math.max(0.14 * dpi, Math.min(0.34 * dpi, borderPx));
    const cornerOffset = Math.max(0.055 * dpi, inset * 1.16);
    drawHollyCorner(ctx, cornerOffset, cornerOffset, 1, 1, hollyScale, true);
    drawHollyCorner(ctx, trimW - cornerOffset, cornerOffset, -1, 1, hollyScale, true);
    drawHollyCorner(ctx, cornerOffset, trimH - cornerOffset, 1, -1, hollyScale, true);
    drawHollyCorner(ctx, trimW - cornerOffset, trimH - cornerOffset, -1, -1, hollyScale, true);

    if (trimH > hollyScale * 7.5) {
      drawHollyEdgeAccent(ctx, cornerOffset, trimH / 2, Math.PI / 2, hollyScale);
      drawHollyEdgeAccent(ctx, trimW - cornerOffset, trimH / 2, Math.PI / 2, hollyScale);
    }
    return;
  }

  if (themeId === 'candy-cane') {
    const matInset = Math.max(borderPx * 0.58, 0.09 * dpi);
    // Clip outer stripe frame around full bleed perimeter
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // 45-degree candy cane stripes
    const diag = Math.hypot(fullW, fullH);
    const stripePitch = Math.max(0.11 * dpi, borderPx * 0.7);
    ctx.translate(trimW / 2, trimH / 2);
    ctx.rotate(Math.PI / 4);
    for (let x = -diag; x < diag; x += stripePitch) {
      ctx.fillStyle = '#B2262A';
      ctx.fillRect(x, -diag, stripePitch * 0.42, diag * 2);
      ctx.fillStyle = '#EED4D0';
      ctx.fillRect(x + stripePitch * 0.48, -diag, stripePitch * 0.14, diag * 2);
    }
    ctx.restore();

    // Inner crisp forest pin-line around ivory mat
    ctx.strokeStyle = '#1B4332';
    ctx.lineWidth = Math.max(1, 1.0 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    return;
  }

  if (themeId === 'cream-gold') {
    const outerInset = Math.max(borderPx * 0.35, 0.055 * dpi);
    const innerInset = outerInset + 0.035 * dpi;
    ctx.strokeStyle = '#B58E3E';
    ctx.lineWidth = Math.max(1.1, 1.0 * pxPt);
    ctx.strokeRect(outerInset, outerInset, trimW - outerInset * 2, trimH - outerInset * 2);

    ctx.lineWidth = Math.max(0.7, 0.55 * pxPt);
    ctx.strokeRect(innerInset, innerInset, trimW - innerInset * 2, trimH - innerInset * 2);

    // Corner filigree squares + 4-point gold stars
    const boxSize = Math.max(0.08 * dpi, borderPx * 0.36);
    const corners = [
      [outerInset, outerInset],
      [trimW - outerInset - boxSize, outerInset],
      [outerInset, trimH - outerInset - boxSize],
      [trimW - outerInset - boxSize, trimH - outerInset - boxSize],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#FBF8F1';
      ctx.fillRect(cx, cy, boxSize, boxSize);
      ctx.strokeStyle = '#B58E3E';
      ctx.lineWidth = Math.max(0.8, 0.65 * pxPt);
      ctx.strokeRect(cx, cy, boxSize, boxSize);
      drawFourPointStar(ctx, cx + boxSize / 2, cy + boxSize / 2, boxSize * 0.34, '#B58E3E');
    }
    return;
  }

  if (themeId === 'winter-navy') {
    const inset = Math.max(borderPx * 0.36, 0.055 * dpi);
    ctx.strokeStyle = 'rgba(214, 226, 238, 0.72)';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const flakeR = Math.max(0.11 * dpi, Math.min(0.24 * dpi, borderPx * 0.85));
    const offset = inset + flakeR * 0.32;
    drawSnowflake(ctx, offset, offset, flakeR, 'rgba(229, 239, 249, 0.85)');
    drawSnowflake(ctx, trimW - offset, offset, flakeR, 'rgba(229, 239, 249, 0.85)');
    drawSnowflake(ctx, offset, trimH - offset, flakeR, 'rgba(229, 239, 249, 0.85)');
    drawSnowflake(ctx, trimW - offset, trimH - offset, flakeR, 'rgba(229, 239, 249, 0.85)');

    // Tiny subtle silver snow dots in corners
    ctx.fillStyle = 'rgba(214, 226, 238, 0.45)';
    const dotPts = [
      [offset + flakeR * 1.4, offset * 0.72],
      [trimW - offset - flakeR * 1.4, offset * 0.72],
      [offset * 0.72, offset + flakeR * 1.4],
      [trimW - offset * 0.72, offset + flakeR * 1.4],
      [offset + flakeR * 1.4, trimH - offset * 0.72],
      [trimW - offset - flakeR * 1.4, trimH - offset * 0.72],
    ];
    for (const [dx, dy] of dotPts) {
      ctx.beginPath();
      ctx.arc(dx, dy, Math.max(1, 0.015 * dpi), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (themeId === 'tartan-plaid') {
    const matInset = Math.max(borderPx * 0.64, 0.1 * dpi);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    // Deep pine base
    ctx.fillStyle = '#173A28';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Woven tartan bands
    const pitch = Math.max(0.32 * dpi, borderPx * 1.8);
    for (let x = -pitch; x < fullW + pitch; x += pitch) {
      ctx.fillStyle = 'rgba(143, 29, 34, 0.68)';
      ctx.fillRect(x, fullY, pitch * 0.34, fullH);
      ctx.fillStyle = 'rgba(18, 36, 58, 0.42)';
      ctx.fillRect(x + pitch * 0.52, fullY, pitch * 0.22, fullH);
      ctx.fillStyle = 'rgba(212, 178, 106, 0.78)';
      ctx.fillRect(x + pitch * 0.16, fullY, Math.max(1.2, 0.014 * dpi), fullH);
    }
    for (let y = -pitch; y < fullH + pitch; y += pitch) {
      ctx.fillStyle = 'rgba(143, 29, 34, 0.52)';
      ctx.fillRect(fullX, y, fullW, pitch * 0.34);
      ctx.fillStyle = 'rgba(18, 36, 58, 0.38)';
      ctx.fillRect(fullX, y + pitch * 0.52, fullW, pitch * 0.22);
      ctx.fillStyle = 'rgba(212, 178, 106, 0.72)';
      ctx.fillRect(fullX, y + pitch * 0.16, fullW, Math.max(1.2, 0.014 * dpi));
    }
    ctx.restore();

    // Inner fine gold trim on warm ivory mat
    ctx.strokeStyle = '#B58E3E';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    return;
  }

  if (themeId === 'evergreen-forest') {
    const inset = Math.max(borderPx * 0.34, 0.05 * dpi);
    const inner = inset + 0.028 * dpi;
    ctx.strokeStyle = 'rgba(212, 176, 106, 0.82)';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);
    ctx.strokeStyle = 'rgba(212, 176, 106, 0.42)';
    ctx.lineWidth = Math.max(0.6, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    // Subtle starry gold bursts & pine sprigs in top corners
    const s = Math.max(0.14 * dpi, Math.min(0.32 * dpi, borderPx));
    const cx = Math.max(0.06 * dpi, inset * 1.2);
    drawSubtlePineTuft(ctx, cx, cx, 0.08, s * 1.9, 'rgba(212, 176, 106, 0.55)');
    drawSubtlePineTuft(ctx, cx, cx, Math.PI / 2 - 0.08, s * 1.9, 'rgba(212, 176, 106, 0.55)');
    drawSubtlePineTuft(ctx, trimW - cx, cx, Math.PI - 0.08, s * 1.9, 'rgba(212, 176, 106, 0.55)');
    drawSubtlePineTuft(ctx, trimW - cx, cx, Math.PI / 2 + 0.08, s * 1.9, 'rgba(212, 176, 106, 0.55)');

    drawEightPointStar(ctx, cx + s * 0.04, cx + s * 0.04, s * 0.32, '#DFBE74');
    drawEightPointStar(ctx, trimW - cx - s * 0.04, cx + s * 0.04, s * 0.32, '#DFBE74');

    // Silhouetted evergreen pine trees framing the bottom corners
    const treeH = s * 1.65;
    const treeW = s * 0.72;
    const baseY = trimH - inset * 0.45;
    drawPineTree(ctx, cx + treeW * 0.05, baseY, treeH, treeW, '#25583D', 'rgba(212, 176, 106, 0.45)');
    drawPineTree(ctx, cx + treeW * 0.75, baseY, treeH * 0.62, treeW * 0.65, '#1D4731', 'rgba(212, 176, 106, 0.35)');
    drawPineTree(ctx, trimW - cx - treeW * 0.05, baseY, treeH, treeW, '#25583D', 'rgba(212, 176, 106, 0.45)');
    drawPineTree(ctx, trimW - cx - treeW * 0.75, baseY, treeH * 0.62, treeW * 0.65, '#1D4731', 'rgba(212, 176, 106, 0.35)');
    drawFourPointStar(ctx, cx + treeW * 0.05, baseY - treeH - s * 0.06, s * 0.16, '#E6C87E');
    drawFourPointStar(ctx, trimW - cx - treeW * 0.05, baseY - treeH - s * 0.06, s * 0.16, '#E6C87E');
    return;
  }

  if (themeId === 'mistletoe-ivory') {
    const inset = Math.max(borderPx * 0.35, 0.055 * dpi);
    ctx.strokeStyle = '#60826A';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const inner = inset + 0.028 * dpi;
    ctx.strokeStyle = 'rgba(181, 142, 62, 0.42)';
    ctx.lineWidth = Math.max(0.7, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    const s = Math.max(0.14 * dpi, Math.min(0.32 * dpi, borderPx));
    const offset = Math.max(0.055 * dpi, inset * 1.12);
    drawMistletoeCorner(ctx, offset, offset, 1, 1, s);
    drawMistletoeCorner(ctx, trimW - offset, offset, -1, 1, s);
    drawMistletoeCorner(ctx, offset, trimH - offset, 1, -1, s);
    drawMistletoeCorner(ctx, trimW - offset, trimH - offset, -1, -1, s);

    // Delicate side midpoint mistletoe pair
    if (trimH > s * 8) {
      for (const sx of [offset, trimW - offset]) {
        drawMistletoeLeaf(ctx, sx, trimH / 2, -Math.PI / 2, s * 0.82, s * 0.18);
        drawMistletoeLeaf(ctx, sx, trimH / 2, Math.PI / 2, s * 0.82, s * 0.18);
        const r = Math.max(1.6, s * 0.1);
        drawPearlBerry(ctx, sx - r * 0.65, trimH / 2, r);
        drawPearlBerry(ctx, sx + r * 0.65, trimH / 2, r);
        drawPearlBerry(ctx, sx, trimH / 2 - r * 0.65, r * 1.05);
      }
    }
    return;
  }

  if (themeId === 'winter-berries') {
    const inset = Math.max(borderPx * 0.35, 0.055 * dpi);
    ctx.strokeStyle = '#8C1D2E';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const inner = inset + 0.028 * dpi;
    ctx.strokeStyle = 'rgba(92, 59, 52, 0.32)';
    ctx.lineWidth = Math.max(0.65, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    const s = Math.max(0.14 * dpi, Math.min(0.32 * dpi, borderPx));
    const offset = Math.max(0.055 * dpi, inset * 1.12);
    drawBerryBranchCorner(ctx, offset, offset, 1, 1, s);
    drawBerryBranchCorner(ctx, trimW - offset, offset, -1, 1, s);
    drawBerryBranchCorner(ctx, offset, trimH - offset, 1, -1, s);
    drawBerryBranchCorner(ctx, trimW - offset, trimH - offset, -1, -1, s);
    return;
  }

  if (themeId === 'poinsettia-crimson') {
    const inset = Math.max(borderPx * 0.36, 0.055 * dpi);
    ctx.strokeStyle = 'rgba(223, 190, 118, 0.85)';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const inner = inset + 0.028 * dpi;
    ctx.strokeStyle = 'rgba(223, 190, 118, 0.4)';
    ctx.lineWidth = Math.max(0.6, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    const s = Math.max(0.14 * dpi, Math.min(0.32 * dpi, borderPx));
    const offset = Math.max(0.055 * dpi, inset * 1.15);
    drawPoinsettiaCorner(ctx, offset, offset, 1, 1, s);
    drawPoinsettiaCorner(ctx, trimW - offset, offset, -1, 1, s);
    drawPoinsettiaCorner(ctx, offset, trimH - offset, 1, -1, s);
    drawPoinsettiaCorner(ctx, trimW - offset, trimH - offset, -1, -1, s);
    return;
  }

  if (themeId === 'ornament-garland') {
    const inset = Math.max(borderPx * 0.34, 0.05 * dpi);
    ctx.strokeStyle = '#C89E48';
    ctx.lineWidth = Math.max(1, 0.95 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const inner = inset + 0.03 * dpi;
    ctx.strokeStyle = 'rgba(37, 61, 48, 0.55)';
    ctx.lineWidth = Math.max(0.7, 0.55 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    // Hanging glass baubles in top-left & top-right corners (clear of centered header & photos)
    const s = Math.max(0.14 * dpi, Math.min(0.32 * dpi, borderPx));
    const rBig = s * 0.34;
    const rSm = s * 0.25;
    const leftX1 = inset + s * 0.55;
    const leftX2 = inset + s * 1.18;
    const rightX1 = trimW - inset - s * 0.55;
    const rightX2 = trimW - inset - s * 1.18;

    drawBauble(ctx, leftX1, inset + s * 1.15, rBig, inset, '#F05B5F', '#B3242A', '#6D1116', '#E4C373');
    drawBauble(ctx, leftX2, inset + s * 0.72, rSm, inset, '#4D8E6B', '#235B3E', '#113422', '#DFBE74');
    drawBauble(ctx, rightX1, inset + s * 1.15, rBig, inset, '#F05B5F', '#B3242A', '#6D1116', '#E4C373');
    drawBauble(ctx, rightX2, inset + s * 0.72, rSm, inset, '#F2D88B', '#C89E48', '#86621C');

    // Bottom corner delicate gold swag & tiny ornament beads
    for (const [cx, fx] of [
      [inset, 1],
      [trimW - inset, -1],
    ] as Array<[number, 1 | -1]>) {
      ctx.save();
      ctx.translate(cx, trimH - inset);
      ctx.scale(fx, -1);
      ctx.strokeStyle = '#C89E48';
      ctx.lineWidth = Math.max(0.9, 0.75 * pxPt);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.85);
      ctx.quadraticCurveTo(s * 0.2, s * 0.2, s * 0.85, 0);
      ctx.stroke();
      drawFourPointStar(ctx, s * 0.26, s * 0.26, s * 0.18, '#B3242A');
      ctx.fillStyle = '#C89E48';
      ctx.beginPath();
      ctx.arc(s * 0.56, s * 0.14, Math.max(1.5, s * 0.065), 0, Math.PI * 2);
      ctx.arc(s * 0.14, s * 0.56, Math.max(1.5, s * 0.065), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (themeId === 'string-lights') {
    const wireInset = Math.max(borderPx * 0.34, 0.055 * dpi);
    const innerRule = Math.max(borderPx * 0.72, wireInset + 0.05 * dpi);
    ctx.strokeStyle = 'rgba(244, 201, 93, 0.32)';
    ctx.lineWidth = Math.max(0.7, 0.55 * pxPt);
    ctx.strokeRect(innerRule, innerRule, trimW - innerRule * 2, trimH - innerRule * 2);

    const bulbR = Math.max(2.6, Math.min(borderPx * 0.16, 0.042 * dpi));
    const palette: Array<[string, string]> = [
      ['rgba(255, 214, 102, 0.55)', '#FFD166'],
      ['rgba(239, 71, 111, 0.52)', '#F25C69'],
      ['rgba(72, 199, 126, 0.5)', '#4FD18B'],
      ['rgba(114, 196, 245, 0.52)', '#7ACBF8'],
    ];

    // Draw dark looping fairy-light cord along all 4 sides + bulbs at dips
    const drawSideStrand = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      nx: number,
      ny: number,
      offsetIdx: number
    ) => {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const loops = Math.max(4, Math.round(dist / (0.58 * dpi)));
      const sag = Math.min(borderPx * 0.24, 0.055 * dpi);
      const bulbAngle = Math.atan2(ny, nx) - Math.PI / 2;

      ctx.strokeStyle = '#0B1614';
      ctx.lineWidth = Math.max(1, 0.85 * pxPt);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 0; i < loops; i++) {
        const tMid = (i + 0.5) / loops;
        const tEnd = (i + 1) / loops;
        const mx = x1 + (x2 - x1) * tMid + nx * sag;
        const my = y1 + (y2 - y1) * tMid + ny * sag;
        const ex = x1 + (x2 - x1) * tEnd;
        const ey = y1 + (y2 - y1) * tEnd;
        ctx.quadraticCurveTo(mx, my, ex, ey);
      }
      ctx.stroke();

      for (let i = 0; i < loops; i++) {
        const tMid = (i + 0.5) / loops;
        const bx = x1 + (x2 - x1) * tMid + nx * sag * 0.52;
        const by = y1 + (y2 - y1) * tMid + ny * sag * 0.52;
        const [glow, core] = palette[(i + offsetIdx) % palette.length];
        drawFairyBulb(ctx, bx, by, bulbAngle, bulbR, glow, core);
      }
    };

    drawSideStrand(wireInset, wireInset, trimW - wireInset, wireInset, 0, 1, 0);
    drawSideStrand(trimW - wireInset, wireInset, trimW - wireInset, trimH - wireInset, -1, 0, 1);
    drawSideStrand(trimW - wireInset, trimH - wireInset, wireInset, trimH - wireInset, 0, -1, 2);
    drawSideStrand(wireInset, trimH - wireInset, wireInset, wireInset, 1, 0, 3);
    return;
  }

  if (themeId === 'classic-ribbon') {
    const matInset = Math.max(borderPx * 0.6, 0.095 * dpi);
    // Satin crimson ribbon band around perimeter
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    const grad = ctx.createLinearGradient(0, 0, trimW, trimH);
    grad.addColorStop(0, '#961920');
    grad.addColorStop(0.35, '#B7252E');
    grad.addColorStop(0.65, '#8F161D');
    grad.addColorStop(1, '#B0222A');
    ctx.fillStyle = grad;
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Subtle satin center sheen strip inside the ribbon band
    const midInset = matInset * 0.5;
    ctx.strokeStyle = 'rgba(255, 224, 214, 0.18)';
    ctx.lineWidth = Math.max(2, matInset * 0.24);
    ctx.strokeRect(midInset, midInset, trimW - midInset * 2, trimH - midInset * 2);
    ctx.restore();

    // Metallic gold stitched piping along inner & outer ribbon edges
    const outerGold = Math.max(0.025 * dpi, matInset * 0.16);
    const innerGold = matInset - Math.max(0.018 * dpi, matInset * 0.12);
    ctx.strokeStyle = '#D5AD58';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);

    ctx.save();
    ctx.setLineDash([Math.max(2, 0.03 * dpi), Math.max(1.5, 0.02 * dpi)]);
    ctx.strokeStyle = 'rgba(232, 198, 120, 0.85)';
    ctx.lineWidth = Math.max(0.7, 0.55 * pxPt);
    ctx.strokeRect(outerGold, outerGold, trimW - outerGold * 2, trimH - outerGold * 2);
    ctx.strokeRect(innerGold, innerGold, trimW - innerGold * 2, trimH - innerGold * 2);
    ctx.restore();

    // Crisp champagne-gold gift-wrap bows pinned at all 4 corners
    const bowSize = Math.max(0.11 * dpi, Math.min(0.2 * dpi, borderPx * 0.68));
    const bOff = matInset * 0.62;
    drawTinyBow(ctx, bOff, bOff, -Math.PI / 4, bowSize, '#E5C270', '#8A611C');
    drawTinyBow(ctx, trimW - bOff, bOff, Math.PI / 4, bowSize, '#E5C270', '#8A611C');
    drawTinyBow(ctx, bOff, trimH - bOff, (-3 * Math.PI) / 4, bowSize, '#E5C270', '#8A611C');
    drawTinyBow(ctx, trimW - bOff, trimH - bOff, (3 * Math.PI) / 4, bowSize, '#E5C270', '#8A611C');
    return;
  }

  if (themeId === 'gingerbread-kraft') {
    const matInset = Math.max(borderPx * 0.66, 0.105 * dpi);
    // Warm kraft paper outer border
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    ctx.fillStyle = '#C59663';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Deterministic kraft paper fibers
    const step = Math.max(4, Math.round(0.055 * dpi));
    for (let y = fullY; y < fullY + fullH; y += step) {
      for (let x = fullX; x < fullX + fullW; x += step) {
        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        if (frac > 0.72) {
          ctx.fillStyle = frac > 0.87 ? 'rgba(90, 52, 24, 0.16)' : 'rgba(255, 244, 224, 0.16)';
          ctx.fillRect(x, y, Math.max(1, 0.015 * dpi), Math.max(1, 0.008 * dpi));
        }
      }
    }
    ctx.restore();

    // White royal-icing stitched border line on the kraft frame
    const stitchInset = matInset * 0.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 252, 246, 0.92)';
    ctx.lineWidth = Math.max(1.1, 1.0 * pxPt);
    ctx.lineCap = 'round';
    ctx.setLineDash([Math.max(3, 0.048 * dpi), Math.max(2.5, 0.036 * dpi)]);
    ctx.strokeRect(stitchInset, stitchInset, trimW - stitchInset * 2, trimH - stitchInset * 2);
    ctx.restore();

    // Scalloped royal-icing lace dots hugging the inner cream mat edge
    const dotStep = Math.max(0.08 * dpi, matInset * 0.56);
    const dotR = Math.max(1.4, dotStep * 0.2);
    ctx.fillStyle = '#FFFDF9';
    for (let x = matInset; x <= trimW - matInset + 0.5; x += dotStep) {
      ctx.beginPath();
      ctx.arc(x, matInset, dotR, 0, Math.PI * 2);
      ctx.arc(x, trimH - matInset, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = matInset; y <= trimH - matInset + 0.5; y += dotStep) {
      ctx.beginPath();
      ctx.arc(matInset, y, dotR, 0, Math.PI * 2);
      ctx.arc(trimW - matInset, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny white icing snowflakes in the 4 kraft corners
    const flakeR = Math.max(0.055 * dpi, matInset * 0.34);
    const fOff = matInset * 0.5;
    drawSnowflake(ctx, fOff, fOff, flakeR, '#FFFDF9');
    drawSnowflake(ctx, trimW - fOff, fOff, flakeR, '#FFFDF9');
    drawSnowflake(ctx, fOff, trimH - fOff, flakeR, '#FFFDF9');
    drawSnowflake(ctx, trimW - fOff, trimH - fOff, flakeR, '#FFFDF9');
    return;
  }

  if (themeId === 'buffalo-plaid') {
    const matInset = Math.max(borderPx * 0.64, 0.1 * dpi);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    // Classic red-and-black buffalo check squares
    const cell = Math.max(0.14 * dpi, borderPx * 0.72);
    ctx.fillStyle = '#A81E24';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Horizontal & vertical black bands at 50% opacity create authentic dark-crimson crosshatch intersections
    for (let x = Math.floor(fullX / cell) * cell; x < fullX + fullW + cell; x += cell * 2) {
      ctx.fillStyle = 'rgba(20, 16, 16, 0.52)';
      ctx.fillRect(x, fullY, cell, fullH);
    }
    for (let y = Math.floor(fullY / cell) * cell; y < fullY + fullH + cell; y += cell * 2) {
      ctx.fillStyle = 'rgba(20, 16, 16, 0.52)';
      ctx.fillRect(fullX, y, fullW, cell);
    }
    // Deepen pure black intersections
    ctx.fillStyle = '#181515';
    for (let x = Math.floor(fullX / cell) * cell; x < fullX + fullW + cell; x += cell * 2) {
      for (let y = Math.floor(fullY / cell) * cell; y < fullY + fullH + cell; y += cell * 2) {
        ctx.fillRect(x, y, cell, cell);
      }
    }
    ctx.restore();

    // Crisp black & crimson inner trim around white photo mat
    ctx.strokeStyle = '#1B1818';
    ctx.lineWidth = Math.max(1.2, 1.1 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);

    const inner = matInset + 0.024 * dpi;
    ctx.strokeStyle = 'rgba(168, 30, 36, 0.55)';
    ctx.lineWidth = Math.max(0.6, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
    return;
  }

  if (themeId === 'nordic-knit') {
    const matInset = Math.max(borderPx * 0.68, 0.11 * dpi);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    // Deep Nordic red knit background
    ctx.fillStyle = '#9B1E24';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Cream knit stitch rail lines
    const railOuter = Math.max(0.022 * dpi, matInset * 0.16);
    const railInner = matInset - Math.max(0.022 * dpi, matInset * 0.16);
    ctx.strokeStyle = 'rgba(251, 246, 236, 0.85)';
    ctx.lineWidth = Math.max(0.85, 0.75 * pxPt);
    ctx.setLineDash([Math.max(2, 0.025 * dpi), Math.max(1.5, 0.02 * dpi)]);
    ctx.strokeRect(railOuter, railOuter, trimW - railOuter * 2, trimH - railOuter * 2);
    ctx.strokeRect(railInner, railInner, trimW - railInner * 2, trimH - railInner * 2);
    ctx.setLineDash([]);

    // Repeating Selbu knit stars & diamonds marching around all 4 border bands
    const bandMid = matInset * 0.5;
    const starR = Math.max(0.042 * dpi, matInset * 0.28);
    const pitch = starR * 3.4;

    const drawBandMotifs = (x1: number, y1: number, x2: number, y2: number) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const count = Math.max(2, Math.floor(len / pitch));
      for (let i = 0; i <= count; i++) {
        const t = count === 0 ? 0.5 : i / count;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        if (i % 2 === 0) {
          drawSelbuStar(ctx, px, py, starR, '#FBF6EC');
        } else {
          drawFourPointStar(ctx, px, py, starR * 0.62, 'rgba(251, 246, 236, 0.85)');
        }
      }
    };

    drawBandMotifs(bandMid, bandMid, trimW - bandMid, bandMid);
    drawBandMotifs(bandMid, trimH - bandMid, trimW - bandMid, trimH - bandMid);
    drawBandMotifs(bandMid, bandMid + pitch, bandMid, trimH - bandMid - pitch);
    drawBandMotifs(trimW - bandMid, bandMid + pitch, trimW - bandMid, trimH - bandMid - pitch);
    ctx.restore();

    // Inner clean crimson rule
    ctx.strokeStyle = '#7E151B';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    return;
  }

  if (themeId === 'birch-woodland') {
    const matInset = Math.max(borderPx * 0.64, 0.1 * dpi);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    // Warm silver-white birch bark gradient
    const bgGrad = ctx.createLinearGradient(0, 0, trimW, 0);
    bgGrad.addColorStop(0, '#E3DDD2');
    bgGrad.addColorStop(0.18, '#F2EFE9');
    bgGrad.addColorStop(0.5, '#EAE4DA');
    bgGrad.addColorStop(0.82, '#F2EFE9');
    bgGrad.addColorStop(1, '#DFD8CC');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(fullX, fullY, fullW, fullH);

    // Organic horizontal birch lenticel bark streaks (deterministic)
    const rowStep = Math.max(3, 0.036 * dpi);
    for (let y = fullY; y < fullY + fullH; y += rowStep) {
      const h1 = Math.sin(y * 0.37) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const h2 = Math.sin(y * 1.13 + 4.2) * 23421.631;
      const r2 = h2 - Math.floor(h2);

      // Left/right and top/bottom bark dashes
      const dashCount = 6;
      for (let d = 0; d < dashCount; d++) {
        const seed = Math.sin(y * 0.91 + d * 19.7) * 19131.7;
        const frac = seed - Math.floor(seed);
        if (frac > 0.35) {
          const dx = fullX + ((d + r1 * 0.85) / dashCount) * fullW;
          const dw = (0.04 + frac * 0.14) * dpi;
          const dh = Math.max(0.7, (0.006 + r2 * 0.011) * dpi);
          ctx.fillStyle =
            frac > 0.78
              ? 'rgba(56, 48, 42, 0.52)'
              : 'rgba(116, 104, 92, 0.34)';
          ctx.fillRect(dx, y, dw, dh);
        }
      }
    }
    ctx.restore();

    // Inner woodland pine-green rule + delicate pine corners
    ctx.strokeStyle = '#2B533D';
    ctx.lineWidth = Math.max(1, 0.9 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);

    const s = Math.max(0.12 * dpi, Math.min(0.24 * dpi, borderPx * 0.85));
    const off = matInset * 0.56;
    drawSubtlePineTuft(ctx, off, off, 0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, off, off, Math.PI / 2 - 0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, trimW - off, off, Math.PI - 0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, trimW - off, off, Math.PI / 2 + 0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, off, trimH - off, -0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, off, trimH - off, -Math.PI / 2 + 0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, trimW - off, trimH - off, Math.PI + 0.08, s * 1.6, '#284E39');
    drawSubtlePineTuft(ctx, trimW - off, trimH - off, -Math.PI / 2 - 0.08, s * 1.6, '#284E39');
    return;
  }

  if (themeId === 'frost-glacier') {
    const matInset = Math.max(borderPx * 0.62, 0.095 * dpi);
    ctx.save();
    ctx.beginPath();
    ctx.rect(fullX, fullY, fullW, fullH);
    ctx.rect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);
    ctx.clip('evenodd');

    // Soft glacial watercolor frost wash
    const frostGrad = ctx.createLinearGradient(0, 0, trimW, trimH);
    frostGrad.addColorStop(0, '#C6DFEE');
    frostGrad.addColorStop(0.5, '#E4F1FA');
    frostGrad.addColorStop(1, '#C9E1F2');
    ctx.fillStyle = frostGrad;
    ctx.fillRect(fullX, fullY, fullW, fullH);
    ctx.restore();

    // Crisp silver-blue double hairline
    ctx.strokeStyle = '#7AA0C2';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.strokeRect(matInset, matInset, trimW - matInset * 2, trimH - matInset * 2);

    const outerLine = matInset * 0.35;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(0.7, 0.55 * pxPt);
    ctx.strokeRect(outerLine, outerLine, trimW - outerLine * 2, trimH - outerLine * 2);

    // Crisp crystalline snowflakes in 4 corners + sparkling diamond ice crystals
    const flakeR = Math.max(0.08 * dpi, Math.min(0.16 * dpi, borderPx * 0.54));
    const fOff = Math.max(0.06 * dpi, matInset * 0.62);
    drawSnowflake(ctx, fOff, fOff, flakeR, '#FFFFFF');
    drawSnowflake(ctx, trimW - fOff, fOff, flakeR, '#FFFFFF');
    drawSnowflake(ctx, fOff, trimH - fOff, flakeR, '#FFFFFF');
    drawSnowflake(ctx, trimW - fOff, trimH - fOff, flakeR, '#FFFFFF');

    // Delicate glacier-blue secondary flakes along edges
    drawSnowflake(ctx, fOff, trimH / 2, flakeR * 0.68, 'rgba(72, 114, 152, 0.65)');
    drawSnowflake(ctx, trimW - fOff, trimH / 2, flakeR * 0.68, 'rgba(72, 114, 152, 0.65)');
    drawFourPointStar(ctx, fOff + flakeR * 1.45, fOff * 0.75, flakeR * 0.35, '#5B86AD');
    drawFourPointStar(ctx, trimW - fOff - flakeR * 1.45, fOff * 0.75, flakeR * 0.35, '#5B86AD');
    drawFourPointStar(ctx, fOff + flakeR * 1.45, trimH - fOff * 0.75, flakeR * 0.35, '#5B86AD');
    drawFourPointStar(ctx, trimW - fOff - flakeR * 1.45, trimH - fOff * 0.75, flakeR * 0.35, '#5B86AD');
    return;
  }

  if (themeId === 'starry-midnight') {
    const inset = Math.max(borderPx * 0.36, 0.055 * dpi);
    const arcR = Math.max(0.08 * dpi, Math.min(0.16 * dpi, borderPx * 0.52));

    // Refined antique-gold hairline frame with concave quarter-circle corner notches
    ctx.strokeStyle = 'rgba(224, 190, 112, 0.78)';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.beginPath();
    ctx.moveTo(inset + arcR, inset);
    ctx.lineTo(trimW - inset - arcR, inset);
    ctx.arc(trimW - inset, inset, arcR, Math.PI, Math.PI / 2, true);
    ctx.lineTo(trimW - inset, trimH - inset - arcR);
    ctx.arc(trimW - inset, trimH - inset, arcR, -Math.PI / 2, Math.PI, true);
    ctx.lineTo(inset + arcR, trimH - inset);
    ctx.arc(inset, trimH - inset, arcR, 0, -Math.PI / 2, true);
    ctx.lineTo(inset, inset + arcR);
    ctx.arc(inset, inset, arcR, Math.PI / 2, 0, true);
    ctx.closePath();
    ctx.stroke();

    // Radiant golden 8-point starbursts tucked into the 4 corner notches
    const starR = Math.max(0.075 * dpi, Math.min(0.16 * dpi, borderPx * 0.56));
    const sOff = inset + starR * 0.16;
    drawEightPointStar(ctx, sOff, sOff, starR, '#E4C272');
    drawEightPointStar(ctx, trimW - sOff, sOff, starR, '#E4C272');
    drawEightPointStar(ctx, sOff, trimH - sOff, starR, '#E4C272');
    drawEightPointStar(ctx, trimW - sOff, trimH - sOff, starR, '#E4C272');

    // Delicate crescent moon beside top-left corner & sparkling stars along edges
    drawCrescentMoon(ctx, sOff + starR * 2.1, inset * 0.95, starR * 0.54, '#E8CA7E', '#0E182B', -0.45);
    drawFourPointStar(ctx, trimW - sOff - starR * 2.1, inset * 0.95, starR * 0.48, '#E8CA7E');
    drawFourPointStar(ctx, inset * 0.92, trimH / 2, starR * 0.52, 'rgba(228, 194, 114, 0.85)');
    drawFourPointStar(ctx, trimW - inset * 0.92, trimH / 2, starR * 0.52, 'rgba(228, 194, 114, 0.85)');

    // Fine gold stardust dots
    ctx.fillStyle = 'rgba(232, 202, 126, 0.58)';
    const dust: Array<[number, number, number]> = [
      [sOff + starR * 1.25, sOff * 0.72, 1.3],
      [trimW - sOff - starR * 1.25, sOff * 0.72, 1.3],
      [sOff * 0.72, sOff + starR * 1.35, 1.2],
      [trimW - sOff * 0.72, sOff + starR * 1.35, 1.2],
      [sOff + starR * 1.35, trimH - sOff * 0.72, 1.2],
      [trimW - sOff - starR * 1.35, trimH - sOff * 0.72, 1.2],
      [sOff * 0.72, trimH - sOff - starR * 1.35, 1.1],
      [trimW - sOff * 0.72, trimH - sOff - starR * 1.35, 1.1],
    ];
    for (const [dx, dy, mult] of dust) {
      ctx.beginPath();
      ctx.arc(dx, dy, Math.max(0.9, 0.011 * dpi * mult), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (themeId === 'art-deco-gala') {
    const inset = Math.max(borderPx * 0.34, 0.05 * dpi);
    const gold = '#D5B263';
    const decoSize = Math.max(0.14 * dpi, Math.min(0.3 * dpi, borderPx * 1.05));

    // Outer & inner metallic Art Deco frame lines
    ctx.strokeStyle = 'rgba(213, 178, 99, 0.72)';
    ctx.lineWidth = Math.max(1, 0.85 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

    const inner = inset + decoSize * 0.18;
    ctx.strokeStyle = 'rgba(213, 178, 99, 0.38)';
    ctx.lineWidth = Math.max(0.65, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);

    // 4 gilded Art Deco corner sunburst fans
    drawArtDecoCorner(ctx, inset, inset, 1, 1, decoSize, gold);
    drawArtDecoCorner(ctx, trimW - inset, inset, -1, 1, decoSize, gold);
    drawArtDecoCorner(ctx, inset, trimH - inset, 1, -1, decoSize, gold);
    drawArtDecoCorner(ctx, trimW - inset, trimH - inset, -1, -1, decoSize, gold);

    // Geometric diamond clasps at left & right midpoints
    const claspR = Math.max(2.5, decoSize * 0.14);
    for (const mx of [inset + decoSize * 0.09, trimW - inset - decoSize * 0.09]) {
      ctx.fillStyle = '#181A1E';
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(0.8, 0.65 * pxPt);
      ctx.beginPath();
      ctx.moveTo(mx, trimH / 2 - claspR * 1.4);
      ctx.lineTo(mx + claspR, trimH / 2);
      ctx.lineTo(mx, trimH / 2 + claspR * 1.4);
      ctx.lineTo(mx - claspR, trimH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  // minimalist
  const inset = Math.max(borderPx * 0.42, 0.06 * dpi);
  ctx.strokeStyle = '#D7D2C8';
  ctx.lineWidth = Math.max(0.9, 0.75 * pxPt);
  ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);
}

export function drawBackThemeFrame({
  ctx,
  trimW,
  trimH,
  bleedPx,
  borderPx,
  dpi,
  themeId,
  backInkMode,
}: ThemeDrawContext & { themeId: ThemeId; backInkMode: BackInkMode }): void {
  const fullX = -bleedPx;
  const fullY = -bleedPx;
  const fullW = trimW + bleedPx * 2;
  const fullH = trimH + bleedPx * 2;
  const pxPt = dpi / 72;

  if (backInkMode === 'bw-ink-saver') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(fullX, fullY, fullW, fullH);

    const inset = Math.max(borderPx * 0.38, 0.06 * dpi);
    ctx.strokeStyle = '#CFCFCF';
    ctx.lineWidth = Math.max(0.8, 0.65 * pxPt);
    ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);
    return;
  }

  const meta = THEME_META[themeId];
  ctx.fillStyle = meta.backBgColor;
  ctx.fillRect(fullX, fullY, fullW, fullH);

  const inset = Math.max(borderPx * 0.36, 0.06 * dpi);
  ctx.strokeStyle = meta.backBorderColor;
  ctx.lineWidth = Math.max(0.9, 0.85 * pxPt);
  ctx.strokeRect(inset, inset, trimW - inset * 2, trimH - inset * 2);

  // Delicate subtle corner accent on back
  if (themeId === 'pine-holly') {
    const backHollyScale = Math.max(0.11 * dpi, Math.min(0.16 * dpi, borderPx * 0.65));
    const cornerOffset = Math.max(0.05 * dpi, inset * 0.96);
    drawHollyCorner(ctx, cornerOffset, cornerOffset, 1, 1, backHollyScale, false);
    drawHollyCorner(ctx, trimW - cornerOffset, trimH - cornerOffset, -1, -1, backHollyScale, false);
  } else if (themeId === 'mistletoe-ivory') {
    const s = Math.max(0.1 * dpi, Math.min(0.15 * dpi, borderPx * 0.6));
    const off = Math.max(0.05 * dpi, inset * 0.96);
    drawMistletoeCorner(ctx, off, off, 1, 1, s);
    drawMistletoeCorner(ctx, trimW - off, trimH - off, -1, -1, s);
  } else if (themeId === 'winter-berries') {
    const s = Math.max(0.085 * dpi, Math.min(0.125 * dpi, borderPx * 0.5));
    const off = Math.max(0.045 * dpi, inset * 0.9);
    drawBerryBranchCorner(ctx, off, off, 1, 1, s);
    drawBerryBranchCorner(ctx, trimW - off, trimH - off, -1, -1, s);
  } else if (themeId === 'poinsettia-crimson') {
    const s = Math.max(0.1 * dpi, Math.min(0.14 * dpi, borderPx * 0.56));
    const off = Math.max(0.05 * dpi, inset * 0.96);
    drawPoinsettiaCorner(ctx, off, off, 1, 1, s);
    drawPoinsettiaCorner(ctx, trimW - off, trimH - off, -1, -1, s);
  } else if (themeId === 'evergreen-forest') {
    const inner = inset + 0.025 * dpi;
    ctx.strokeStyle = 'rgba(212, 176, 106, 0.65)';
    ctx.lineWidth = Math.max(0.6, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
    drawFourPointStar(ctx, inset + 0.06 * dpi, inset + 0.06 * dpi, 0.044 * dpi, '#B58E3E');
    drawFourPointStar(ctx, trimW - inset - 0.06 * dpi, trimH - inset - 0.06 * dpi, 0.044 * dpi, '#B58E3E');
  } else if (themeId === 'winter-navy' || themeId === 'frost-glacier') {
    const flakeColor =
      themeId === 'frost-glacier'
        ? 'rgba(91, 134, 173, 0.52)'
        : 'rgba(44, 70, 104, 0.45)';
    drawSnowflake(ctx, inset + 0.058 * dpi, inset + 0.058 * dpi, 0.052 * dpi, flakeColor);
    drawSnowflake(ctx, trimW - inset - 0.058 * dpi, trimH - inset - 0.058 * dpi, 0.052 * dpi, flakeColor);
  } else if (themeId === 'starry-midnight') {
    drawEightPointStar(ctx, inset + 0.09 * dpi, inset + 0.09 * dpi, 0.06 * dpi, '#C5A049');
    drawEightPointStar(ctx, trimW - inset - 0.09 * dpi, trimH - inset - 0.09 * dpi, 0.06 * dpi, '#C5A049');
  } else if (themeId === 'cream-gold' || themeId === 'ornament-garland') {
    drawFourPointStar(ctx, inset + 0.09 * dpi, inset + 0.09 * dpi, 0.055 * dpi, '#B58E3E');
    drawFourPointStar(ctx, trimW - inset - 0.09 * dpi, trimH - inset - 0.09 * dpi, 0.055 * dpi, '#B58E3E');
  } else if (themeId === 'art-deco-gala') {
    const decoSize = Math.max(0.11 * dpi, borderPx * 0.52);
    drawArtDecoCorner(ctx, inset, inset, 1, 1, decoSize, '#B59245');
    drawArtDecoCorner(ctx, trimW - inset, trimH - inset, -1, -1, decoSize, '#B59245');
  } else if (themeId === 'nordic-knit') {
    drawSelbuStar(ctx, inset + 0.09 * dpi, inset + 0.09 * dpi, 0.055 * dpi, 'rgba(155, 30, 36, 0.72)');
    drawSelbuStar(ctx, trimW - inset - 0.09 * dpi, trimH - inset - 0.09 * dpi, 0.055 * dpi, 'rgba(155, 30, 36, 0.72)');
  } else if (themeId === 'gingerbread-kraft') {
    const inner = inset + 0.025 * dpi;
    ctx.save();
    ctx.setLineDash([Math.max(2.5, 0.04 * dpi), Math.max(2, 0.03 * dpi)]);
    ctx.strokeStyle = '#C59663';
    ctx.lineWidth = Math.max(0.7, 0.6 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
    ctx.restore();
  } else if (themeId === 'candy-cane' || themeId === 'birch-woodland') {
    const inner = inset + 0.025 * dpi;
    ctx.strokeStyle = '#1B4332';
    ctx.lineWidth = Math.max(0.6, 0.45 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
  } else if (themeId === 'tartan-plaid' || themeId === 'classic-ribbon' || themeId === 'string-lights') {
    const inner = inset + 0.025 * dpi;
    ctx.strokeStyle = '#B58E3E';
    ctx.lineWidth = Math.max(0.6, 0.55 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
  } else if (themeId === 'buffalo-plaid') {
    const inner = inset + 0.025 * dpi;
    ctx.strokeStyle = '#1B1818';
    ctx.lineWidth = Math.max(0.6, 0.5 * pxPt);
    ctx.strokeRect(inner, inner, trimW - inner * 2, trimH - inner * 2);
  }
}
