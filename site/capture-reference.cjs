const { chromium } = require("playwright");

(async () => {
  const out = "C:/Users/Cary/Documents/Codex/2026-05-18/codex-2/outputs/manual-20260611-tengqi-ai-site/site/";
  const browser = await chromium.launch({
    headless: true,
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1400 } });
  await page.goto("https://zhaoxiaoyao.com/", { waitUntil: "networkidle", timeout: 45000 });
  await page.screenshot({ path: out + "reference-home-01.png", fullPage: false });

  const init = page.locator("text=查看企业介绍").first();
  if ((await init.count()) > 0) {
    await init.click({ timeout: 5000 });
    await page.waitForTimeout(1800);
  }
  await page.screenshot({ path: out + "reference-home-02-initialized.png", fullPage: false });

  for (const [i, y] of [0, 700, 1400, 2200, 3000, 3800].entries()) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(700);
    await page.screenshot({ path: out + `reference-home-scroll-${i}.png`, fullPage: false });
  }

  const data = await page.evaluate(() => ({
    height: document.body.scrollHeight,
    text: document.body.innerText,
    sections: [...document.querySelectorAll("section, main, div")]
      .map((el, i) => ({
        i,
        cls: String(el.className || "").slice(0, 80),
        text: el.innerText?.trim().slice(0, 220),
      }))
      .filter((x) => x.text)
      .slice(0, 80),
  }));
  console.log(JSON.stringify(data, null, 2));
  await browser.close();
})().catch((error) => {
  console.error("ERR", error);
  process.exit(1);
});
