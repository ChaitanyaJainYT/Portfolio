import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();

for (const reduce of [true, false]) {
  const p = await b.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForTimeout(800);
  const out = await p.evaluate(() => {
    const btn = document.querySelector('[aria-label="Pause autoplay"], [aria-label="Resume autoplay"]');
    const wrap = btn?.closest("div.absolute");
    const strip = document.querySelector("#featured .h-1 > div");
    const dots = document.querySelector('[aria-label="Choose featured slide"]');
    const railLabel = [...document.querySelectorAll("#featured span")].find((s) =>
      /Autoplay \(6s\)|^Paused$/.test(s.textContent?.trim() ?? ""),
    );
    const disp = (el) => (el ? getComputedStyle(el).display : "missing");
    return {
      pauseBtn: disp(wrap),
      progressFill: disp(strip),
      dots: disp(dots),
      railLabel: disp(railLabel),
    };
  });
  console.log(`reduce=${reduce} → ${JSON.stringify(out)}`);
  await p.close();
}
await b.close();
