import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();
for (const path of ["/404.html", "/projects/does-not-exist/", "/nope/", "/404.html?x=1"]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  let got = false;
  p.on("pageerror", (e) => {
    got = true;
    console.log(`PAGEERROR [${path}] ${e.message.slice(0, 160)}`);
  });
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.waitForTimeout(1000);
  if (!got) console.log(`clean [${path}]`);
  await p.close();
}
await b.close();
