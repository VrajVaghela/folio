import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const outDir = process.env.SCREENSHOT_DIR || "/opt/cursor/artifacts";

async function shot(
  page: import("playwright").Page,
  name: string,
  width: number,
  height: number,
  fullPage = true,
) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(500);
  const file = path.join(outDir, `${name}_${width}.png`);
  await page.screenshot({ path: file, fullPage });
  console.log(file);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
  });
  const page = await browser.newPage();

  await page.goto(base, { waitUntil: "networkidle" });
  await shot(page, "landing", 1440, 900);
  await shot(page, "landing", 375, 812);

  await page.goto(`${base}/sign-in`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /enter the pressroom/i }).click();
  await page.waitForURL("**/dashboard");

  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle" });
  await shot(page, "dashboard", 1440, 900);
  await shot(page, "dashboard", 375, 812);

  await page.goto(
    `${base}/editor?prompt=${encodeURIComponent("A cedar architecture studio in Port Townsend")}`,
    { waitUntil: "networkidle" },
  );
  const preview = page.locator("iframe[title='Live preview']");
  await preview.waitFor({ timeout: 20000 });
  await shot(page, "editor", 1440, 900);
  await page.setViewportSize({ width: 375, height: 812 });
  await preview.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await shot(page, "editor", 375, 812, false);

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
