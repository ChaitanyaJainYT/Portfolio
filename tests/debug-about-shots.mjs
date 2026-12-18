import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();

async function shot(path, file, width) {
  // ScrollReveal keeps its SSR `opacity: 0` until the IntersectionObserver
  // fires, and a full-page capture never scrolls — walk the page first so
  // every whileInView section has revealed (once: true keeps it revealed).
  // reducedMotion keeps the zeroed transition timing deterministic.
  const p = await b.newPage({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(400);
  await p.screenshot({ path: file, fullPage: true });
  console.log(`${file} — ${errors.length ? `ERRORS: ${errors.join(" | ")}` : "clean"}`);
  await p.close();
}

await shot("/about/", "tests/artifacts/phase7-about-360.png", 360);
await shot("/about/", "tests/artifacts/phase7-about-1280.png", 1280);
await shot("/", "tests/artifacts/phase7-home-1280.png", 1280);
await b.close();
