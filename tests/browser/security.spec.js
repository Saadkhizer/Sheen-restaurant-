/* rev24: guards for the December security and bug review */
import { test, expect } from "@playwright/test";

test("every page sends the security headers", async ({ request }) => {
  for (const url of ["/", "/menu", "/checkout", "/nope"]) {
    const headers = (await request.get(url)).headers();
    expect(headers["content-security-policy"], url).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["x-frame-options"], url).toBe("DENY");
    expect(headers["x-content-type-options"], url).toBe("nosniff");
    expect(headers["x-powered-by"], url).toBeUndefined();
  }
});

test("admin is closed to visitors", async ({ request }) => {
  const response = await request.get("/admin", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toContain("/login?next=%2Fadmin");
});

test("image optimizer refuses hosts and folders outside the menu", async ({
  request,
}) => {
  for (const target of [
    "https://example.com/a.jpg",
    "https://images.deliveryhero.io/other/a.jpg",
  ]) {
    const response = await request.get(
      "/_next/image?w=640&q=75&url=" + encodeURIComponent(target),
    );
    expect(response.status(), target).toBe(400);
  }
});

test("the menu showcase adds the dish that was chosen", async ({ page }) => {
  await page.goto("/menu");
  const stage = page.locator('section[aria-label^="Sheen mains"]');
  for (const [index, at, name] of [
    [1, 0.5, "AF Sheen"],
    [2, 0.9, "Beef Sheen"],
  ]) {
    await stage.evaluate((element, fraction) => {
      window.scrollTo({
        top:
          element.offsetTop +
          (element.offsetHeight - window.innerHeight) * fraction,
        behavior: "instant",
      });
    }, at);
    await page.waitForTimeout(700);
    await stage.getByRole("button", { name: "Choose & add" }).nth(index).click();
    await page
      .locator("dialog[open]")
      .getByRole("button", { name: /Add to bag/ })
      .click();
    await expect(
      page.locator("dialog[open] .cart-line-title h3", { hasText: name }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  }
});

test("header links switch the category while already on the menu", async ({
  page,
}) => {
  await page.goto("/menu#drinks");
  const chosen = page
    .getByRole("navigation", { name: "Menu categories" })
    .getByRole("button", { pressed: true });
  await expect(chosen).toHaveText("Something to sip");
  await page.locator(".desktop-nav").getByText("Deals").click();
  await expect(chosen).toHaveText("Deals Sheels");
});
