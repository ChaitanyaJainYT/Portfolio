import { chromium } from "playwright";

/**
 * Command palette gate (plan §8.3, Phase 8):
 *  - ⌘/Ctrl+K opens the dialog with the input focused
 *  - Fuse search ("azure") matches projects and announces the count (role=status)
 *  - Arrow keys move aria-activedescendant; Enter navigates to the project
 *  - `/` opens from the page but NOT while a search input is focused
 *  - the Navbar search button opens via the `arcade:open-search` event
 *  - Esc closes and restores focus to the trigger
 *  - empty query lists quick actions; Switch theme flips data-theme
 *  - recents persist in localStorage after a pick
 *  - mobile 360 renders as a bottom sheet; console stays clean
 *
 *   BASE_URL=http://localhost:4173 node tests/debug-palette.mjs
 */

const BASE = process.env.BASE_URL ?? "http://localhost:4173";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });

let failed = 0;
const check = (cond, label) => {
  console.log(`  ${cond ? "✓" : "✗"} ${label}`);
  if (!cond) failed++;
};

const consoleErrors = [];
p.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text());
});
p.on("pageerror", (e) => consoleErrors.push(String(e)));

const dialog = () => p.locator('[role="dialog"][aria-label="Command palette"]');
const isOpen = async () => (await dialog().count()) > 0;
const optionTexts = () =>
  p.locator('#palette-list [role="option"]').allTextContents();
const activeDesc = () =>
  p.evaluate(() => document.activeElement?.getAttribute("aria-activedescendant") ?? null);
const activeText = () =>
  p.evaluate(() => {
    const id = document.activeElement?.getAttribute("aria-activedescendant");
    return id ? (document.getElementById(id)?.textContent ?? null) : null;
  });
const openPalette = async () => {
  await p.keyboard.press("ControlOrMeta+K");
  await dialog().waitFor({ state: "visible", timeout: 5000 });
};

await p.goto(BASE + "/", { waitUntil: "load" });
await p.waitForTimeout(2500); // hydrate

/* 1 — Ctrl+K opens, input focused, dialog labelled */
await p.keyboard.press("ControlOrMeta+K");
await dialog().waitFor({ state: "visible", timeout: 5000 });
check(true, "Ctrl+K opens the palette");
const focusOk = await p.evaluate(() => {
  const el = document.activeElement;
  return el?.getAttribute("role") === "combobox" && el.getAttribute("aria-label")?.includes("Search");
});
check(focusOk, "search input receives focus (role=combobox)");
const modalAttrs = await dialog().evaluate((d) => ({
  modal: d.getAttribute("aria-modal"),
  label: d.getAttribute("aria-label"),
}));
check(modalAttrs.modal === "true" && modalAttrs.label === "Command palette", "aria-modal + aria-label present");

/* 2 — empty query shows quick actions */
const empty = await optionTexts();
const emptyJoined = empty.join("|");
check(emptyJoined.includes("Go to Library"), "quick action: Go to Library");
check(emptyJoined.includes("Switch theme"), "quick action: Switch theme");
check(emptyJoined.includes("Email me"), "quick action: Email me");
check(emptyJoined.includes("Open GitHub"), "quick action: Open GitHub");
check(emptyJoined.includes("Open Resume"), "quick action: Open Resume");
check(empty.length >= 8, `empty query lists actions + all projects (${empty.length} options)`);

/* 3 — Fuse search on "azure" + live result count */
await p.keyboard.type("azure");
await p.waitForTimeout(200);
const hits = await optionTexts();
check(
  hits.some((t) => t.includes("Azure Monitoring Dashboard")),
  `query "azure" matches projects (${hits.length}: ${hits.slice(0, 3).join(" / ").slice(0, 80)}…)`,
);
const status = await p.locator('[role="status"]').last().textContent();
check(/\d+ results?/.test(status ?? ""), `result count announced (${JSON.stringify(status)})`);
check(
  hits[0]?.includes("Azure Monitoring Dashboard") ?? false,
  `title matches rank first (got: ${hits[0]?.split("\n")[0] ?? hits[0]?.slice(0, 40)})`,
);

/* 4 — Arrow keys move the active option, Enter navigates */
const first = await activeText();
check(first !== null, `first result is active (${JSON.stringify(first)})`);
const before = await activeDesc();
await p.keyboard.press("ArrowDown");
const after = await activeDesc();
check(before !== after, `ArrowDown moves aria-activedescendant (${before} → ${after})`);
// walk to the Azure project deterministically (wrap-aware), then Enter
let landed = false;
for (let i = 0; i < 10; i++) {
  if ((await activeText())?.includes("Azure")) {
    landed = true;
    break;
  }
  await p.keyboard.press("ArrowDown");
}
check(landed, "arrow keys reach the Azure project option");
await p.keyboard.press("Enter");
await p.waitForURL(/\/projects\/azure-monitoring-dashboard\/?$/, { timeout: 10000 });
check(true, "Enter navigates to /projects/azure-monitoring-dashboard/");
check(!(await isOpen()), "palette closes after selection");

/* 5 — recents persisted after the pick */
const recents = await p.evaluate(() => localStorage.getItem("arcade-palette-recents"));
check((recents ?? "").includes("azure-monitoring-dashboard"), `recents saved (${recents})`);
await openPalette();
const recentGroup = await p.locator("#palette-list").textContent();
check(recentGroup?.includes("Recent"), "reopening shows the Recent group");
await p.keyboard.press("Escape");
await p.waitForTimeout(200);
check(!(await isOpen()), "Escape closes the palette");

/* 6 — Esc restores focus to the trigger (Navbar search button) */
const searchBtn = p.locator('header button[aria-label^="Open search"]');
await searchBtn.click();
await dialog().waitFor({ state: "visible", timeout: 5000 });
check(true, "Navbar search button opens the palette (arcade:open-search)");
await p.keyboard.press("Escape");
await p.waitForTimeout(200);
const restored = await p.evaluate(() =>
  (document.activeElement?.getAttribute("aria-label") ?? "").includes("Open search"),
);
check(restored, "focus restored to the search button after Esc");

/* 7 — Switch theme flips data-theme (then cycle back) */
const theme0 = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
await openPalette();
await p.locator('[role="option"]:has-text("Switch theme")').first().click();
await p.waitForTimeout(200);
const theme1 = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
check(theme1 !== theme0 && theme1 !== null, `Switch theme changes data-theme (${theme0} → ${theme1})`);
// cycle back to the original theme (3 themes in the loop)
for (let i = 0; i < 2; i++) {
  await openPalette();
  await p.locator('[role="option"]:has-text("Switch theme")').first().click();
  await p.waitForTimeout(150);
}
const themeBack = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
check(themeBack === theme0, `theme cycled back to ${theme0}`);

/* 8 — `/` opens from the page… */
await p.goto(BASE + "/", { waitUntil: "load" });
await p.waitForTimeout(2000);
await p.evaluate(() => document.body.focus());
await p.keyboard.press("/");
await p.waitForTimeout(300);
check(await isOpen(), "`/` opens the palette when a non-editable element is focused");
await p.keyboard.press("Escape");
await p.waitForTimeout(200);

/* 9 — `/` on the library page goes to the library's own search (Phase 5
      handler claims the key first), and never fires while a search input
      is focused. */
await p.goto(BASE + "/projects/", { waitUntil: "load" });
await p.waitForTimeout(2000);
await p.evaluate(() => document.body.focus());
await p.keyboard.press("/");
await p.waitForTimeout(300);
check(!(await isOpen()), "library page: `/` does NOT open the palette (library search owns it)");
const libraryFocused = await p.evaluate(
  () => document.activeElement?.getAttribute("type") === "search",
);
check(libraryFocused, "`/` focused the library's search field instead");

// …also after a client-side navigation (listener mount order differs)
await p.goto(BASE + "/", { waitUntil: "load" });
await p.waitForTimeout(2000);
await p.locator('nav[aria-label="Primary"] a[href*="/projects"]').first().click();
await p.waitForURL(/\/projects\//, { timeout: 10000 });
await p.waitForTimeout(1500);
await p.evaluate(() => document.body.focus());
await p.keyboard.press("/");
await p.waitForTimeout(300);
check(!(await isOpen()), "after client-side nav to library: `/` still does NOT open the palette");
await p.keyboard.press("Escape");

const visibleInputs = p.locator('input[type="search"]:visible');
const inputCount = await visibleInputs.count();
check(inputCount >= 1, `visible search inputs on the library page (${inputCount})`);
for (let i = 0; i < inputCount; i++) {
  await visibleInputs.nth(i).click();
  await p.keyboard.press("/");
  await p.waitForTimeout(300);
  const opened = await isOpen();
  check(!opened, `input[type=search] #${i}: "/" types instead of opening the palette`);
  if (opened) await p.keyboard.press("Escape");
  await visibleInputs.nth(i).fill(""); // undo the typed "/"
}

/* 10 — mobile 360: bottom sheet */
const m = await b.newPage({ viewport: { width: 360, height: 740 } });
const mobileErrors = [];
m.on("console", (x) => {
  if (x.type() === "error") mobileErrors.push(x.text());
});
m.on("pageerror", (e) => mobileErrors.push(String(e)));
await m.goto(BASE + "/", { waitUntil: "load" });
await m.waitForTimeout(2000);
await m.evaluate(() => window.dispatchEvent(new CustomEvent("arcade:open-search")));
await m.locator('[role="dialog"][aria-label="Command palette"]').waitFor({ state: "visible", timeout: 5000 });
const box = await m.locator('[role="dialog"][aria-label="Command palette"]').boundingBox();
check(
  !!box && Math.abs(box.y + box.height - 740) <= 2,
  `mobile: sheet anchored to the bottom edge (top=${box?.y?.toFixed(0)}, h=${box?.height?.toFixed(0)})`,
);
check(box && box.width <= 360, `mobile: full-width sheet (w=${box?.width?.toFixed(0)})`);
await m.keyboard.press("Escape");
await m.close();

/* 11 — clean console */
const noise = consoleErrors.filter(
  (e) => !e.includes("favicon") && !e.includes("Download the React DevTools"),
);
check(noise.length === 0, `desktop console clean (${noise.slice(0, 2).join(" | ") || "no errors"})`);
check(mobileErrors.length === 0, `mobile console clean (${mobileErrors.slice(0, 2).join(" | ") || "no errors"})`);

await b.close();

if (failed > 0) {
  console.log(`\n✘ ${failed} check(s) failed`);
  process.exit(1);
}
console.log("\n✔ command palette check passed");
