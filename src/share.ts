import { PortfolioMetrics } from './types';
import { formatUsd } from './finance';

/**
 * Renders a crisp 16-bit style Share Card PNG (600x420) containing the
 * Investor Archetype badge, IRR, MOIC, and fund highlights, and triggers a download.
 */
export async function sharePortfolioCard(
  metrics: PortfolioMetrics,
  fundName = 'Pixel Capital',
): Promise<boolean> {
  const W = 600;
  const H = 420;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.imageSmoothingEnabled = false;

  // Outer dark walnut frame
  ctx.fillStyle = '#1b1317';
  ctx.fillRect(0, 0, W, H);

  // Cream pixel card interior
  ctx.fillStyle = '#f6eedb';
  ctx.fillRect(14, 14, W - 28, H - 28);

  // Pixel inner bevel border
  ctx.strokeStyle = '#3a2a24';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  ctx.strokeStyle = '#d4c3a1';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Top Masthead Banner
  ctx.fillStyle = '#231917';
  ctx.fillRect(28, 28, W - 56, 54);
  ctx.strokeStyle = '#e5a93c';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, W - 56, 54);

  const cleanFund = (fundName.trim() || 'Pixel Capital').toUpperCase();
  ctx.fillStyle = '#f6d57a';
  ctx.font = '700 13px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${cleanFund}  •  ${formatUsd(metrics.startingFundM)} FUND`, W / 2, 50);

  ctx.fillStyle = '#fff6e0';
  ctx.font = '400 11px "Silkscreen", monospace';
  ctx.fillText(
    `PITCH ROOM  •  ${metrics.dealsInvestedCount} DEALS BACKED  •  ${metrics.hitRatePct}% HIT RATE`,
    W / 2,
    70,
  );

  // Archetype Badge Plate
  const arch = metrics.archetype;
  ctx.fillStyle = '#ede0c4';
  ctx.fillRect(28, 96, W - 56, 126);
  ctx.strokeStyle = arch.colour;
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 96, W - 56, 126);

  // Badge Icon Box
  ctx.fillStyle = arch.colour;
  ctx.fillRect(44, 118, 72, 72);
  ctx.strokeStyle = '#231917';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 118, 72, 72);

  ctx.font = '36px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(arch.icon, 80, 156);
  ctx.textBaseline = 'alphabetic';

  // Archetype Title + One-Line Description + Top 2 Style Scores
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5c4b44';
  ctx.font = '700 10px "Silkscreen", monospace';
  ctx.fillText(
    `INVESTOR ARCHETYPE  •  ${arch.resultLabel.toUpperCase()}`,
    132,
    120,
  );

  const upperTitle = arch.title.toUpperCase();
  const titleFontSize =
    upperTitle.length > 26 ? 14 : upperTitle.length > 20 ? 16 : 19;
  ctx.fillStyle = '#231917';
  ctx.font = `700 ${titleFontSize}px "Silkscreen", monospace`;
  ctx.fillText(upperTitle, 132, 144);

  // Wrap one-line description cleanly across up to 2 short lines
  ctx.fillStyle = '#4a3b34';
  ctx.font = '400 11px "Silkscreen", monospace';
  wrapText(ctx, arch.description, 132, 165, W - 176, 15);

  // Compact Top-2 style summary at bottom of badge plate
  const top2Summary = arch.topStyles
    .slice(0, 2)
    .map((s) => `${s.shortName.toUpperCase()} ${s.score}`)
    .join('  •  ');
  ctx.fillStyle = '#2d8a8a';
  ctx.font = '700 10px "Silkscreen", monospace';
  ctx.fillText(`TOP STYLES: ${top2Summary}`, 132, 208);

  // Big IRR + MOIC Hero Tiles
  const tileY = 236;
  const tileW = (W - 70) / 2;
  const tileH = 98;

  // IRR Tile
  ctx.fillStyle = '#231917';
  ctx.fillRect(28, tileY, tileW, tileH);
  ctx.strokeStyle = '#e5a93c';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, tileY, tileW, tileH);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e6d6bd';
  ctx.font = '700 12px "Silkscreen", monospace';
  ctx.fillText('PORTFOLIO IRR', 28 + tileW / 2, tileY + 28);

  ctx.fillStyle = metrics.irrPct >= 0 ? '#7bed9f' : '#ff6b6b';
  ctx.font = '400 26px "PressStart2P", "Silkscreen", monospace';
  ctx.fillText(`${metrics.irrPct.toFixed(1)}%`, 28 + tileW / 2, tileY + 72);

  // MOIC Tile
  const tile2X = 42 + tileW;
  ctx.fillStyle = '#231917';
  ctx.fillRect(tile2X, tileY, tileW, tileH);
  ctx.strokeStyle = '#2d8a8a';
  ctx.lineWidth = 3;
  ctx.strokeRect(tile2X, tileY, tileW, tileH);

  ctx.fillStyle = '#e6d6bd';
  ctx.font = '700 12px "Silkscreen", monospace';
  ctx.fillText('FUND MOIC', tile2X + tileW / 2, tileY + 28);

  ctx.fillStyle = metrics.moic >= 1 ? '#ffe08a' : '#ff6b6b';
  ctx.font = '400 26px "PressStart2P", "Silkscreen", monospace';
  ctx.fillText(`${metrics.moic.toFixed(2)}x`, tile2X + tileW / 2, tileY + 72);

  // Footer Summary Strip
  ctx.fillStyle = '#ede0c4';
  ctx.fillRect(28, 346, W - 56, 46);
  ctx.strokeStyle = '#8a7558';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 346, W - 56, 46);

  ctx.fillStyle = '#231917';
  ctx.font = '700 12px "Silkscreen", monospace';
  ctx.textAlign = 'center';
  const bestText = metrics.bestCall
    ? `BEST: ${metrics.bestCall.deal.realName} (${metrics.bestCall.effectiveMultiple}x)`
    : 'NO DEALS BACKED';
  ctx.fillText(
    `${formatUsd(metrics.startingFundM)} -> ${formatUsd(metrics.totalReturnedM)}  •  ${bestText}`,
    W / 2,
    374,
  );

  const filename = `pitch-room-${arch.id}.png`;

  try {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!blob) return false;

    // Trigger direct PNG download (works reliably across desktop & mobile browsers)
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
  }
}
