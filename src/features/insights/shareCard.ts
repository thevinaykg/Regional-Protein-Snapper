import type { WeekSummary } from "./stats";
import { weekdayLetter } from "./stats";

const W = 1080;
const H = 1350;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Frosted pane drawn the way the app draws it: translucent white, a bright edge, a soft float shadow. */
function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, inset = false) {
  ctx.save();
  if (!inset) {
    ctx.shadowColor = "rgba(24,52,40,0.28)";
    ctx.shadowBlur = 56;
    ctx.shadowOffsetY = 26;
    ctx.fillStyle = "rgba(255,255,255,0.58)";
    roundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 3;
    roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r);
    ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(19,35,28,0.08)";
    roundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    roundRect(ctx, x + 1, y + 1, w - 2, h - 2, r);
    ctx.stroke();
  }
  ctx.restore();
}

/** The same four-light scene (peach, sky, rose, periwinkle) as the app background, so the panes have something to float over. */
function scene(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#eceff5";
  ctx.fillRect(0, 0, W, H);
  const blob = (cx: number, cy: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  };
  blob(W * 0.95, 60, 900, "#ffcfa8", 0.85);
  blob(40, H * 0.98, 1000, "#9ccbff", 0.8);
  blob(0, H * 0.45, 560, "#ffb6c8", 0.5);
  blob(W, H * 0.9, 620, "#b8c6ff", 0.5);
}

/** Render the weekly summary as a 1080x1350 PNG, ready for the share sheet. */
export async function renderShareCard(summary: WeekSummary, target: number, streak: number): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  const font = "ui-rounded, 'SF Pro Rounded', system-ui, -apple-system, 'Segoe UI', sans-serif";

  scene(ctx);

  ctx.fillStyle = "#10171f";
  ctx.font = `800 64px ${font}`;
  ctx.fillText("ProteinSnap", 90, 150);
  ctx.fillStyle = "#475260";
  ctx.font = `600 36px ${font}`;
  ctx.fillText("My week in protein", 90, 205);

  // Hero stat
  panel(ctx, 90, 260, W - 180, 330, 56);
  ctx.fillStyle = "#0a7552";
  ctx.font = `800 170px ${font}`;
  const avg = `${Math.round(summary.avgProtein)}g`;
  ctx.fillText(avg, 150, 460);
  ctx.fillStyle = "#475260";
  ctx.font = `600 38px ${font}`;
  ctx.fillText("average protein per day", 150, 520);
  ctx.textAlign = "right";
  ctx.fillStyle = "#10171f";
  ctx.font = `800 96px ${font}`;
  ctx.fillText(`${summary.hitDays}/7`, W - 150, 440);
  ctx.fillStyle = "#475260";
  ctx.font = `600 34px ${font}`;
  ctx.fillText(`days over ${target}g`, W - 150, 500);
  ctx.textAlign = "left";

  // Bars
  const bx = 90;
  const by = 650;
  const bw = W - 180;
  const bh = 460;
  panel(ctx, bx, by, bw, bh, 56);
  const top = Math.max(target * 1.25, ...summary.days.map((d) => d.protein));
  const colW = (bw - 120) / 7;
  const chartTop = by + 60;
  const chartH = bh - 150;
  summary.days.forEach((d, i) => {
    const x = bx + 60 + i * colW + 10;
    const w = colW - 20;
    panel(ctx, x, chartTop, w, chartH, w / 2, true);
    const h = d.protein > 0 ? Math.max(24, (d.protein / top) * (chartH - 12)) : 0;
    if (h) {
      const g = ctx.createLinearGradient(0, chartTop + chartH, 0, chartTop + chartH - h);
      g.addColorStop(0, d.hit ? "#137354" : "#7d9186");
      g.addColorStop(1, d.hit ? "#23a67c" : "#9bada2");
      ctx.fillStyle = g;
      roundRect(ctx, x + 6, chartTop + chartH - 6 - h, w - 12, h, (w - 12) / 2);
      ctx.fill();
    }
    ctx.fillStyle = "#475260";
    ctx.font = `700 34px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(weekdayLetter(d.day), x + w / 2, by + bh - 36);
  });
  ctx.textAlign = "left";
  // Target line
  const ty = chartTop + chartH - (target / top) * (chartH - 12) - 6;
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = "rgba(71,82,96,0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + 40, ty);
  ctx.lineTo(bx + bw - 40, ty);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#10171f";
  ctx.font = `800 48px ${font}`;
  ctx.fillText(streak > 0 ? `${streak}-day streak` : "Building the habit", 90, 1210);
  ctx.fillStyle = "#475260";
  ctx.font = `600 32px ${font}`;
  ctx.fillText("Logged in seconds with ProteinSnap", 90, 1262);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("export failed"))), "image/png"),
  );
}

/** Share through the native sheet when files are supported, otherwise download the PNG. */
export async function shareWeek(summary: WeekSummary, target: number, streak: number): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await renderShareCard(summary, target, streak);
  const file = new File([blob], "proteinsnap-week.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "My week in protein" });
      return "shared";
    } catch (err) {
      if ((err as Error).name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "proteinsnap-week.png";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}
