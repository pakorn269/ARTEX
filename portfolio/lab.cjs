"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require(process.env.ARTEX_PLAYWRIGHT_MODULE || "playwright");

const root = path.resolve(__dirname, "../web/out");
const screenshotDir = path.resolve(__dirname, "../docs/screenshots");
const finding = {
  id: "3", finding_id: "3", name: "ข้อมูลลับของเซสชันในบันทึกระบบ (SIM-03)",
  vulnclass: "Sensitive data in logs", severity: "medium", status: "fixed",
  summary: "ข้อมูลจำลองสำหรับทบทวนการแก้ไข", evidence: "REF-SIM-03",
  ts: "2026-12-25T04:30:00Z",
  report: "## ผลกระทบ\n\nบันทึกจำลองเคยเก็บค่าโทเคนเซสชัน\n\n## แนวทางแก้ไข\n\nบันทึกเฉพาะฟิลด์ที่จำเป็นและตัดค่าลับออก\n\n## ผลตรวจซ้ำ\n\nผลจำลองยืนยันว่าไม่พบค่าโทเคน และยังตรวจสอบเหตุการณ์ย้อนหลังได้",
};
const review = {
  id: 203, status: "allowed", decided_by: "human",
  created_at: "2026-12-27T03:15:00Z", decided_at: "2026-12-27T03:20:00Z",
};
const retest = {
  id: 1, finding_id: 3, status: "completed", verdict: "fixed",
  created_at: "2026-12-27T03:00:00Z", finished_at: "2026-12-27T03:15:00Z",
};
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  let file = path.resolve(root, decodeURIComponent(url.pathname).replace(/^\/+/, ""));
  if (file !== root && !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) return response.writeHead(404).end();
  response.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(response);
});

async function labContext(browser, origin, token) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 920 }, locale: "th-TH", timezoneId: "Asia/Bangkok",
    serviceWorkers: "block",
  });
  const calls = [];
  await context.addInitScript((session) => {
    if (!sessionStorage.getItem("artex-lab-initialized")) {
      localStorage.setItem("artex.locale", "th-TH");
      if (session) localStorage.setItem("artex_token", session);
      sessionStorage.setItem("artex-lab-initialized", "1");
    }
  }, token);
  await context.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const api = url.pathname.slice(4);
    const method = request.method();
    calls.push({ method, api });
    const reply = (status, json) => route.fulfill({ status, json });
    if (api === "/auth/status") return reply(200, { initialized: true });
    if (request.headers().authorization !== "Bearer lab-session") {
      return reply(401, { error: "unauthorized" });
    }
    if (method !== "GET") return reply(403, { error: "forbidden" });
    if (api === "/settings") {
      return reply(200, {
        traffic_retention_days: 7,
        traffic_capture: true,
        web_search_enabled: true,
        web_search_backend: "brave-free",
      });
    }
    if (api === "/exploration/findings") {
      return reply(200, url.searchParams.has("page") ? { items: [finding], total: 1, page: 1, page_size: 6 } : [finding]);
    }
    if (api === "/exploration/findings/3") return reply(200, finding);
    if (api === "/exploration/findings/3/retests") return reply(200, { retests: [retest] });
    if (api === "/exploration/findings/3/traffic") return reply(200, { items: [], bindings: [], evidence_version: 0 });
    if (api === "/intercept/history") return reply(200, { items: [review], total: 1 });
    if (api === "/exploration/activity") return reply(200, { items: [] });
    if (api === "/intercept/pending") return reply(200, { items: [] });
    if (api === "/intercept/status" || api.endsWith("/pending-count")) return reply(200, { count: 0 });
    if (api === "/proxy-pool") return reply(200, { entries: [] });
    return reply(200, []);
  });
  return { context, calls };
}

async function main() {
  assert.ok(fs.existsSync(path.join(root, "dashboard", "index.html")), "Build web/out before running the Lab.");
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({
    executablePath: process.env.ARTEX_SMOKE_CHROMIUM || undefined,
  });
  try {
    for (const token of [null, "lab-expired"]) {
      const { context, calls } = await labContext(browser, origin, token);
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await page.goto(`${origin}/dashboard/`);
      await page.getByRole("heading", { name: "เข้าสู่ระบบ" }).waitFor();
      assert.equal(await page.evaluate(() => localStorage.getItem("artex_token")), null);
      if (token === null) {
        assert.ok(calls.every(({ api }) => api === "/auth/status"));
        await page.getByRole("button", { name: "ข้อกำหนดการใช้งาน", exact: true }).click();
        const terms = page.getByRole("dialog", { name: "ข้อกำหนดการใช้งานและข้อจำกัดความรับผิดของ ARTEX" });
        await terms.getByRole("heading", { name: /ขอบเขตการใช้งานที่อนุญาต/ }).waitFor();
        await terms.getByRole("heading", { name: /การแก้ไขข้อกำหนดและการตีความ/ }).waitFor({ state: "attached" });
        assert.doesNotMatch(await terms.textContent(), /Article [1-8]|Strictly forbidden/);
        await page.keyboard.press("Escape");
        await page.locator("select").selectOption("en");
        await page.getByRole("heading", { name: "Sign in" }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.lang), "en-US");
      } else {
        assert.ok(calls.some(({ api }) => api !== "/auth/status"));
      }
      await context.close();
    }

    const { context, calls } = await labContext(browser, origin, "lab-session");
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto(`${origin}/dashboard/`);
    const dashboard = page.locator("section").filter({ has: page.getByRole("heading", { name: "สถานะการแก้ไข" }) });
    await dashboard.getByText("แก้ไขแล้ว", { exact: true }).waitFor();
    await dashboard.getByRole("button", { name: "ประวัติการตรวจซ้ำ" }).click();
    await dashboard.getByText(/10:15/).waitFor();
    await dashboard.getByText("ผู้ตรวจสอบ", { exact: true }).waitFor();
    if (process.env.ARTEX_CAPTURE === "1") {
      fs.mkdirSync(screenshotDir, { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await dashboard.screenshot({ path: path.join(screenshotDir, "dashboard-th.png") });
    }
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 920 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    }
    await page.goto(`${origin}/function/findings/detail/?id=3&tab=report`);
    const report = page.locator('[data-slot="card"]').filter({
      has: page.getByRole("heading", { name: "รายงานฉบับละเอียด" }),
    });
    await report.getByRole("heading", { name: "แนวทางแก้ไข" }).waitFor();
    await report.getByText("ข้อความคัดย่อ HTTP เป็นส่วนหนึ่งของเนื้อหารายงาน").waitFor();
    await report.getByRole("button", { name: "ดูต้นฉบับ" }).click();
    assert.match(await report.locator("pre").textContent(), /## แนวทางแก้ไข/);
    await report.getByRole("button", { name: "ดูตัวอย่าง" }).click();
    await report.getByRole("heading", { name: "แนวทางแก้ไข" }).waitFor();
    await page.setViewportSize({ width: 320, height: 820 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.setViewportSize({ width: 1280, height: 920 });
    if (process.env.ARTEX_CAPTURE === "1") {
      await report.screenshot({ path: path.join(screenshotDir, "report-th.png") });
    }
    await page.goto(`${origin}/system/settings/`);
    const retention = page.locator('[data-slot="card"]').filter({ has: page.locator("#traffic-retention") });
    await retention.getByText("ระยะเวลาเก็บทราฟฟิก", { exact: true }).waitFor();
    await page.getByText("เชื่อมหลักฐานทราฟฟิกอัตโนมัติ", { exact: true }).waitFor();
    await page.getByText("คีย์ API สำหรับค้นหาของ Brave", { exact: true }).waitFor();
    await retention.locator("#traffic-retention").fill("14");
    await retention.getByRole("button", { name: "บันทึก", exact: true }).click();
    await page.getByText(/บันทึกไม่สำเร็จ: คุณไม่มีสิทธิ์ดำเนินการนี้/).waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem("artex_token")), "lab-session");
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#traffic-retention")?.value === "7");
    assert.deepEqual(calls.filter(({ method }) => method !== "GET"), [{ method: "PUT", api: "/settings" }]);
    assert.deepEqual(errors, []);
    console.log("PASS isolated Lab: Thai dashboard, remediation/retest, audit, report preview/source, responsive UI, signed out, 401, and 403.");
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => server.close());
