const averageSignups = 488;
const averageViews = 1123;

const segments = [
  { label: "Executive / C-suite / Founder", value: 381, color: "#C0392B" },
  { label: "AI / data / technical builder", value: 216, color: "#1E6F78" },
  { label: "Security leadership / practitioner", value: 158, color: "#D99A2B" },
  { label: "Governance / risk / compliance", value: 64, color: "#4B5F8F" },
  { label: "Marketing / GTM / revenue", value: 43, color: "#7A8B4D" },
  { label: "Advisor / consultant / investor", value: 32, color: "#8C5A4A" },
  { label: "Other / unknown", value: 242, color: "#B9B2A6" },
];

const totalForMix = segments.reduce((sum, item) => sum + item.value, 0);

function pct(value) {
  return `${Math.round((value / totalForMix) * 100)}%`;
}

function addText(ctx, slide, options) {
  return ctx.addText(slide, {
    typeface: ctx.fonts.body,
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
    ...options,
  });
}

function metricBlock(ctx, slide, x, y, value, label, accent) {
  ctx.addShape(slide, {
    x,
    y,
    width: 274,
    height: 154,
    fill: "#FFFFFF",
    line: { style: "solid", fill: "#DED6C8", width: 1 },
  });
  ctx.addShape(slide, {
    x,
    y,
    width: 7,
    height: 154,
    fill: accent,
    line: ctx.line("#00000000", 0),
  });
  addText(ctx, slide, {
    x: x + 24,
    y: y + 28,
    width: 220,
    height: 54,
    text: value.toLocaleString(),
    fontSize: 48,
    bold: true,
    color: "#111111",
    typeface: "Aptos Display",
  });
  addText(ctx, slide, {
    x: x + 26,
    y: y + 92,
    width: 216,
    height: 48,
    text: label,
    fontSize: 18,
    bold: true,
    color: "#3A3834",
  });
}

export async function slide01(presentation, ctx) {
  const slide = presentation.slides.add();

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
    width: 580,
    height: 108,
    text: "Advertise with Risk Takers",
    fontSize: 52,
    color: "#111111",
    bold: true,
    typeface: "Aptos Display",
  });

  addText(ctx, slide, {
    x: 60,
    y: 208,
    width: 548,
    height: 62,
    text: "Reach a B2B audience paying attention to AI, cybersecurity, governance, and operational risk through live events and post-event distribution.",
    fontSize: 20,
    color: "#3A3834",
  });

  metricBlock(ctx, slide, 60, 326, averageSignups, "average signups per event", "#C0392B");
  metricBlock(ctx, slide, 364, 326, averageViews, "average views post event", "#1E6F78");

  ctx.addShape(slide, {
    x: 714,
    y: 58,
    width: 424,
    height: 530,
    fill: "#FFFFFF",
    line: { style: "solid", fill: "#DED6C8", width: 1 },
  });

  addText(ctx, slide, {
    x: 746,
    y: 88,
    width: 250,
    height: 24,
    text: "Audience role mix",
    fontSize: 20,
    color: "#111111",
    bold: true,
  });

  await ctx.addImage(slide, {
    x: 744,
    y: 136,
    width: 276,
    height: 276,
    path: `${ctx.workspaceDir}/assets/audience-role-mix-pie.png`,
    fit: "contain",
    alt: "Pie chart of Risk Takers attendee role mix",
  });

  segments.forEach((item, index) => {
    const y = 132 + index * 54;
    ctx.addShape(slide, {
      x: 1016,
      y,
      width: 12,
      height: 12,
      fill: item.color,
      line: ctx.line("#00000000", 0),
    });
    addText(ctx, slide, {
      x: 1038,
      y: y - 4,
      width: 44,
      height: 18,
      text: pct(item.value),
      fontSize: 15,
      color: "#111111",
      bold: true,
    });
    addText(ctx, slide, {
      x: 1082,
      y: y - 3,
      width: 100,
      height: 34,
      text: item.label,
      fontSize: 10.5,
      color: "#3A3834",
    });
  });

  addText(ctx, slide, {
    x: 60,
    y: 628,
    width: 620,
    height: 34,
    text: "Built for sponsors who want credible association with practical conversations, not generic webinar inventory.",
    fontSize: 18,
    color: "#111111",
    bold: true,
  });

  return slide;
}
