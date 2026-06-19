import fs from "node:fs/promises";
import path from "node:path";

function addText(ctx, slide, options) {
  return ctx.addText(slide, {
    typeface: ctx.fonts.body,
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
    ...options,
  });
}

async function loadLogos(ctx) {
  const manifestPath = path.join(ctx.workspaceDir, "assets", "logos", "manifest.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  return manifest.filter((logo) => logo.path);
}

export async function slide02(presentation, ctx) {
  const slide = presentation.slides.add();
  const logos = await loadLogos(ctx);

  ctx.addShape(slide, {
    x: 0,
    y: 0,
    width: ctx.W,
    height: ctx.H,
    fill: "#F8F4EA",
    line: ctx.line("#00000000", 0),
  });

  ctx.addShape(slide, {
    x: 0,
    y: 0,
    width: 18,
    height: ctx.H,
    fill: "#C0392B",
    line: ctx.line("#00000000", 0),
  });

  addText(ctx, slide, {
    x: 60,
    y: 44,
    width: 240,
    height: 20,
    text: "RISK TAKERS MEDIA KIT",
    fontSize: 12,
    color: "#C0392B",
    bold: true,
  });

  addText(ctx, slide, {
    x: 60,
    y: 88,
    width: 1040,
    height: 70,
    text: "Companies represented in the audience",
    fontSize: 38,
    color: "#111111",
    bold: true,
    typeface: "Aptos Display",
  });

  addText(ctx, slide, {
    x: 60,
    y: 154,
    width: 610,
    height: 36,
    text: "A sample of employer and organization names found across normalized Risk Takers attendee exports.",
    fontSize: 18,
    color: "#3A3834",
  });

  const gridX = 60;
  const gridY = 238;
  const cardW = 255;
  const cardH = 82;
  const gapX = 28;
  const gapY = 24;

  for (let index = 0; index < Math.min(16, logos.length); index += 1) {
    const logo = logos[index];
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = gridX + col * (cardW + gapX);
    const y = gridY + row * (cardH + gapY);

    ctx.addShape(slide, {
      x,
      y,
      width: cardW,
      height: cardH,
      fill: "#FFFFFF",
      line: { style: "solid", fill: "#DED6C8", width: 1 },
    });

    await ctx.addImage(slide, {
      x: x + 22,
      y: y + 20,
      width: 42,
      height: 42,
      path: logo.path,
      fit: "contain",
      alt: `${logo.name} logo`,
    });

    addText(ctx, slide, {
      x: x + 78,
      y: y + 25,
      width: cardW - 98,
      height: 32,
      text: logo.name,
      fontSize: logo.name.length > 18 ? 14 : 17,
      color: "#111111",
      bold: true,
      valign: "mid",
    });
  }

  ctx.addShape(slide, {
    x: 60,
    y: 648,
    width: 1090,
    height: 1,
    fill: "#DED6C8",
    line: ctx.line("#00000000", 0),
  });

  addText(ctx, slide, {
    x: 60,
    y: 662,
    width: 720,
    height: 18,
    text: "Logo icons shown from public website favicons; company names come from normalized attendee exports.",
    fontSize: 9.5,
    color: "#77736B",
  });

  return slide;
}
