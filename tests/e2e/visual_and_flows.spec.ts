import { expect, test } from "@playwright/test";

const TARGET_ROUTES = [
  { name: "home", path: "/" },
  { name: "needs", path: "/needs" },
  { name: "calendar", path: "/calendar" },
  { name: "patron_sharma", path: "/patrons/sharma-family" },
  { name: "live", path: "/live" },
  { name: "admin", path: "/admin" },
];

test.describe("Sri Shakti Temple Visual & Functional Verification", () => {
  test("health, metrics, llms and ics endpoints return 200 OK", async ({ request }) => {
    for (const ep of ["/health/live", "/health/ready", "/metrics", "/llms.txt", "/api/calendar/ics"]) {
      const res = await request.get(ep);
      expect(res.status(), `Endpoint ${ep}`).toBe(200);
    }
  });

  for (const route of TARGET_ROUTES) {
    test(`renders ${route.path} cleanly without horizontal overflow or AI icon bloat`, async ({ page }, testInfo) => {
      const vp = testInfo.project.name;
      await page.goto(route.path, { waitUntil: "networkidle" });
      await expect(page.locator("h1").first()).toBeVisible();

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Horizontal overflow detected on ${route.path} (${vp})`).toBe(false);

      if (vp === "mobile") {
        const menuBtn = page.locator('button[aria-label="Open Full Menu"]');
        await expect(menuBtn).toBeVisible();
        const menuBox = await menuBtn.boundingBox();
        expect(menuBox && menuBox.x + menuBox.width <= 390, "Mobile menu button clipped past 390px").toBe(true);

        const aaBtn = page.locator('button[title*="Text Size"], button[title*="Large Print"]');
        await expect(aaBtn).toBeVisible();
        const aaBox = await aaBtn.boundingBox();
        expect(aaBox && aaBox.x + aaBox.width <= 390, "Elder AA button clipped past 390px").toBe(true);
      }

      const lucideCount = await page.locator("svg.lucide").count();
      expect(lucideCount, `Lucide SVG wireframe icons should be 0 on ${route.path}`).toBe(0);

      if (route.name === "home") {
        const navBg = await page.locator("header.sst-topnav").evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(navBg).toContain("30, 5, 5");
        const headingColor = await page.locator("h2.stitle").first().evaluate((el) => getComputedStyle(el).color);
        expect(headingColor).toBe("rgb(130, 14, 20)");
      }

      if (route.name === "needs") {
        const bodyText = await page.locator("main").innerText();
        expect(bodyText).not.toContain("500 500");
        expect(bodyText).not.toContain("25 25");
      }

      await page.screenshot({
        path: `artifacts_verify/${vp}_${route.name}.png`,
        fullPage: route.name === "home" || route.name === "needs",
      });
      if (vp === "mobile" && route.name === "home") {
        await page.screenshot({
          path: "artifacts_verify/mobile_home_viewport.png",
          fullPage: false,
        });
      }
    });
  }
});
