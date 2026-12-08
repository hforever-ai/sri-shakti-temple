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
    test(`renders ${route.path} cleanly without horizontal overflow`, async ({ page }, testInfo) => {
      const vp = testInfo.project.name;
      await page.goto(route.path, { waitUntil: "networkidle" });
      await expect(page.locator("h1").first()).toBeVisible();

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Horizontal overflow detected on ${route.path} (${vp})`).toBe(false);

      await page.screenshot({
        path: `artifacts_verify/${vp}_${route.name}.png`,
        fullPage: route.name === "home" || route.name === "needs",
      });
    });
  }
});
