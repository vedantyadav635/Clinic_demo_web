const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const assertMobile = require("node:assert/strict");
    const phone = await b.newPage({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    });
    phone.setDefaultTimeout(5000);
    phone.on("pageerror", (e) => console.log(e.message));
    const lan = Object.values(require("node:os").networkInterfaces())
      .flat()
      .some((ip) => ip.address === "192.168.1.8");
    const origin = lan ? "http://192.168.1.8:3000" : "http://localhost:3000";
    console.log("Touch test", origin);
    phone.on("response", (response) => {
      if (response.status() >= 400)
        console.log(response.status(), response.url());
    });
    await phone.goto(origin);
    await phone.waitForTimeout(750);
    const dialog = phone.getByRole("dialog");
    async function tapHeader(name) {
      await phone.locator("header button[aria-label=" + name + "]").tap();
      await dialog.waitFor();
      assertMobile.equal(
        await dialog.locator("h2").innerText(),
        name === "Cart" ? "Shopping cart" : name,
      );
    }
    for (const width of [320, 375, 430]) {
      await phone.setViewportSize({ width, height: 780 });
      for (const name of ["Search", "Cart", "Menu"]) {
        await tapHeader(name);
        await dialog.getByLabel("Close", { exact: true }).tap();
        await dialog.waitFor({ state: "hidden" });
      }
      console.log(width, "touch controls OK");
    }
    await tapHeader("Menu");
    await dialog.getByText("Pharmacy", { exact: true }).tap();
    await phone.waitForURL("**/store");
    await tapHeader("Search");
    const input = dialog.getByLabel("Search site");
    assertMobile.equal(await dialog.locator(".matches a").count(), 4);
    await input.fill("zzzz");
    await dialog.getByText(/No matches/).waitFor();
    await input.fill("vitamin c");
    await phone.screenshot({ path: "search-touch.png" });
    await dialog.locator(".matches a").first().tap();
    await phone.waitForURL("**/store/vitamin-c-1");
    await phone.getByText("Add to cart", { exact: true }).first().tap();
    await tapHeader("Cart");
    await dialog.getByText("View cart", { exact: true }).tap();
    await phone.waitForURL("**/cart");
    await tapHeader("Search");
    await input.fill("ECG");
    await input.press("Enter");
    await phone.waitForURL("**/rate-list?q=ECG");
    await phone.locator("tbody").waitFor();
    assertMobile.equal(await phone.locator("tbody tr").count(), 1);
    console.log("Mobile search, menu navigation and cart OK");
    await phone.close();
    const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
    p.setDefaultTimeout(9000);
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 250));
    });
    p.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
    const go = async (path) => {
      await p.goto("http://localhost:3000" + path);
      await p.waitForTimeout(700);
    };
    const click = (s) => p.getByText(s, { exact: true }).first().click();
    await go("/");
    await p.screenshot({ path: "desktop.png" });
    const assert = require("node:assert/strict");
    const checkHome = async () =>
      assert.deepEqual(await p.locator("main section h2").allTextContents(), [
        "Shop by category",
        "Featured products",
        "Frequently asked questions",
      ]);
    await checkHome();
    assert(await p.locator(".hero .facts").isVisible());
    assert.equal(
      await p.locator(".hero img").getAttribute("src"),
      "/images/physician.webp",
    );
    for (const [width, height] of [
      [1024, 768],
      [1280, 640],
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
      [2560, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      const [bottom, gap, links] = await p.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        return [
          rect(".quick .consult").bottom,
          rect(".quick").top - rect(".facts").bottom,
          rect(".careLinks").bottom,
        ];
      });
      console.log(
        width,
        height,
        Math.round(bottom),
        Math.round(gap),
        Math.round(links),
      );
      if (width === 1366 || height === 640)
        await p.screenshot({ path: "hero-" + height + ".png" });
      assert(
        bottom -
          (await p.locator(".quick .consult").evaluate((e) => e.offsetHeight)) <
          height && gap > 0,
      );
    }
    for (const width of [768, 1024, 1200, 1440]) {
      await p.setViewportSize({ width, height: 900 });
      const footer = p.locator(".desktopFooter");
      assert(await footer.isVisible());
      assert.equal(await footer.locator(".footerCategories a").count(), 10);
      assert(await footer.evaluate((el) => el.scrollWidth <= el.clientWidth));
      await p
        .locator("footer")
        .screenshot({ path: "footer-" + width + ".png" });
    }
    await p.getByRole("button", { name: "Back to top" }).click();
    await p.waitForFunction(() => window.scrollY === 0);
    for (const width of [320, 375, 430, 760]) {
      await p.setViewportSize({ width, height: 850 });
      await checkHome();
      assert(await p.locator(".hero .facts").isHidden());
      assert(await p.locator(".contactPanel").isVisible());
      assert.equal(await p.locator(".contactPanel img").count(), 0);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      if (width === 375) {
        for (const block of ["contactPanel", "mobileFooter"]) {
          const loc = p.locator("." + block);
          await loc.scrollIntoViewIfNeeded();
          await p.waitForTimeout(500);
          await loc.screenshot({ path: block + ".png" });
        }
        await p.locator(".mobileFooter summary").first().click();
        await p
          .locator(".mobileFooter details a")
          .first()
          .waitFor({ state: "visible" });
      }
      console.log(width, "mobile home OK");
    }
    await p.setViewportSize({ width: 1440, height: 960 });

    for (const route of ["store", "doctors", "clinic", "hospital", "contact"]) {
      await go("/" + route);
      await p.screenshot({ path: route + ".png" });
    }
    await go("/store");
    await click("Shop all");
    await p.waitForTimeout(350);
    await p.screenshot({ path: "catalog.png" });
    await p.getByRole("button", { name: "Filters", exact: true }).click();
    await p.getByLabel("In stock").check();
    await click("Show 39 products");
    await go("/");
    await click("Pharmacy");
    await p.getByPlaceholder("Search pharmacy").fill("vitamin c");
    await p
      .getByLabel("Shop by category")
      .first()
      .selectOption({ label: "Vitamins & Supplements" });
    require("node:assert").strictEqual(await p.locator("article").count(), 2);
    await click("Add to cart");
    await p.reload();
    await p.getByLabel("Cart", { exact: true }).first().click();
    await click("Proceed to checkout");
    for (const [s, v] of Object.entries({
      Name: "Demo Person",
      Mobile: "9876543210",
      Email: "demo@example.org",
    }))
      await p
        .getByPlaceholder(s === "Mobile" ? "10-digit Indian number" : s, {
          exact: true,
        })
        .fill(v);
    await click("Continue");
    await p.getByLabel("Delivery").selectOption("1");
    await click("Continue");
    await click("Continue");
    await click("Confirm demo");
    await click("Demo order saved");
    console.log("checkout OK");
    await p.setViewportSize({ width: 375, height: 812 });
    await go("/book-consultation");
    await p
      .getByLabel("Filter department")
      .selectOption({ label: "General Medicine" });
    await click("Book now");
    await p.locator("input[type=date]").fill("2030-01-01");
    await click("09:00");
    await click("Continue");
    for (const [s, v] of Object.entries({
      Name: "Demo Person",
      Mobile: "9876543210",
      Email: "demo@example.org",
      Age: "22",
    }))
      await p
        .getByPlaceholder(s === "Mobile" ? "10-digit Indian number" : s, {
          exact: true,
        })
        .fill(v);
    await click("Continue");
    await click("Confirm demo");
    await click("Demo appointment saved");
    console.log("booking OK");
    for (const route of [
      "/",
      "/store",
      "/rate-list",
      "/doctors",
      "/hospital",
      "/clinic",
      "/contact",
      "/about",
      "/faq",
      "/store/vitamin-c-1",
    ]) {
      await go(route);
      if (route === "/hospital") {
        await click("General wards");
        await p.getByRole("dialog").waitFor();
        await p.keyboard.press("Escape");
      }
      if (route === "/contact") {
        await p
          .locator(".contactChoices select")
          .selectOption("Pharmacy orders");
        assert(
          (
            await p.locator(".contactActions a").first().getAttribute("href")
          ).includes("Pharmacy%20orders"),
        );
      }
      if (route === "/clinic" || route === "/hospital")
        await p.screenshot({ path: route.slice(1) + "-hero-phone.png" });
      if (route === "/clinic") {
        await click("Dermatology");
        assert.equal(await p.locator(".clinicDoctors .card").count(), 1);
        await click("All specialties");
        const cards = p.locator(".clinicDoctors .card:visible");
        assert.equal(await cards.count(), 7);
        assert.equal(
          await cards.nth(0).evaluate((e) => e.offsetTop),
          await cards.nth(1).evaluate((e) => e.offsetTop),
        );
      }
      assert.equal(
        await p
          .locator("img")
          .evaluateAll(
            (imgs) =>
              imgs.filter(
                (i) =>
                  !i.closest(".hero") &&
                  /\/images\/(?:[0-8]|hero|visit|team|physician)\.webp$/.test(
                    i.src,
                  ),
              ).length,
          ),
        0,
      );
      if (route === "/doctors" || route === "/clinic")
        assert.equal(
          (await p.locator('img[src="/images/profile.svg"]').count()) >= 7,
          true,
        );
      if (route === "/about") assert(await p.locator(".reasons").isVisible());
      if (route === "/faq") assert(await p.locator(".process").isVisible());
      console.log(
        route,
        await p.evaluate(() => [
          document.body.scrollWidth,
          Array.from(document.images).filter(
            (i) => i.complete && !i.naturalWidth,
          ).length,
        ]),
      );
      if (["/store", "/clinic", "/doctors"].includes(route))
        await p.screenshot({ path: route.slice(1) + "-phone.png" });
      if (route === "/") await p.screenshot({ path: "mobile.png" });
    }
  } finally {
    await b.close();
  }
})();
