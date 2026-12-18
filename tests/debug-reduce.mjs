import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();

for (const path of ["/", "/projects/", "/about/", "/projects/ai-incident-analyzer/"]) {
  const p = await b.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
  p.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text().slice(0, 120)}`));
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.waitForTimeout(1800);
  console.log(`${path} → ${errors.length ? errors.join(" || ") : "clean"}`);
  await p.close();
}
await b.close();
