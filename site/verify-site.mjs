import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.NODE_PATH = [
  "C:/Users/Cary/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.60.0/node_modules",
  "C:/Users/Cary/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright-core@1.60.0/node_modules",
].join(";");
const require = createRequire(
  "C:/Users/Cary/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright@1.60.0/node_modules/playwright/package.json"
);
const { chromium } = require("playwright");
const htmlPath = path.join(__dirname, "index.html");
const outDir = path.join(__dirname, "preview");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
async function scrollToSelector(selector) {
  await page.evaluate((target) => {
    const el = document.querySelector(target);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 82;
    window.scrollTo(0, Math.max(0, y));
  }, selector);
}
await page.goto(`file:///${htmlPath.replaceAll("\\", "/")}`, { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(outDir, "desktop-home.png"), fullPage: false });
await scrollToSelector("#company");
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-company.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showPage("home", "company"));
await page.evaluate(() => window.TengqiSite.renderProfile("team"));
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(outDir, "desktop-company-team.png"), fullPage: false });
const teamTabWorks = await page.evaluate(
  () =>
    document.querySelector("[data-profile-tab='team']")?.classList.contains("selected") &&
    document.querySelectorAll("#profileGrid article").length === 3
);
await page.evaluate((ok) => {
  window.__teamTabWorks = ok;
}, teamTabWorks);
await page.evaluate(() => window.TengqiSite.showPage("home", "gap"));
await page.evaluate(() => window.TengqiSite.showWhy("workflow"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-why.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showPage("home", "tengqi-answer"));
await page.evaluate(() => window.TengqiSite.showBusiness("delivery"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-business-wheel.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showPage("products", "products"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-products.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showServicePanel("advantage"));
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(outDir, "desktop-products-advantage.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showServicePanel("process"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-products-process.png"), fullPage: false });
await scrollToSelector(".case-section");
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-cases.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showPage("consultation", "consultation"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "desktop-consultation.png"), fullPage: false });

await page.setViewportSize({ width: 390, height: 900 });
await page.reload({ waitUntil: "networkidle" });
await page.screenshot({ path: path.join(outDir, "mobile-home.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showPage("products", "products"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "mobile-products.png"), fullPage: false });
await page.evaluate(() => window.TengqiSite.showPage("consultation", "consultation"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, "mobile-consultation.png"), fullPage: false });

const checks = await page.evaluate(() => {
  const canvas = document.querySelector("#engineCanvas");
  const hero = document.querySelector(".hero");
  const cta = document.querySelector("#consultation");
  const activeSections = [...document.querySelectorAll("[data-page-section]:not([hidden])")].map((el) => el.id || el.className);
  return {
    title: document.title,
    canvasWidth: canvas?.width ?? 0,
    canvasHeight: canvas?.height ?? 0,
    heroText: hero?.innerText.slice(0, 80) ?? "",
    ctaText: cta?.innerText.slice(0, 80) ?? "",
    activeSections,
    clock: document.querySelector("#siteClock")?.textContent ?? "",
    businessWheel: Boolean(document.querySelector(".business-section")),
    caseImages: document.querySelectorAll(".case-gallery img").length,
    wechatContact: Boolean(document.querySelector(".wechat-card")),
  };
});
checks.teamTabWorks = teamTabWorks;

console.log(JSON.stringify(checks, null, 2));
browser.close().catch(() => {});
setTimeout(() => process.exit(0), 0);
