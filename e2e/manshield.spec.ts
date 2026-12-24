import { expect, test } from "@playwright/test";

test.describe("ManShield E2E workflows", () => {
  test("navigates workspace, toggles theme, creates encrypted incident, and locks vault", async ({
    page,
  }) => {
    await page.goto("/");

    // Home screen check
    await expect(
      page.getByRole("heading", { name: "Your safety matters." })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Call 112" })).toHaveAttribute(
      "href",
      "tel:112"
    );

    // Theme toggle check
    const themeBtn = page.getByRole("button", { name: /Switch to dark theme/i });
    await themeBtn.click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    // Navigate to Incident Journal and create vault + incident
    await page.getByRole("link", { name: "Incident Journal" }).click();
    await expect(
      page.getByRole("heading", { name: "Incident Journal" })
    ).toBeVisible();

    await page.getByLabel("Create Passphrase").fill("SafePassphrase#2026");
    await page.getByLabel("Confirm Passphrase").fill("SafePassphrase#2026");
    await page.getByRole("button", { name: "Create Encrypted Vault" }).click();

    await expect(
      page.getByRole("button", { name: "New Incident" })
    ).toBeVisible();

    await page.getByRole("button", { name: "New Incident" }).click();
    await page.getByLabel("Incident Title *").fill("E2E Test Blackmail Call");
    await page
      .getByLabel("Factual Description *")
      .fill("Caller threatened to share edited photos unless paid.");
    await page.getByRole("button", { name: "Encrypt & Save Entry" }).click();

    await expect(
      page.getByRole("heading", { name: "E2E Test Blackmail Call" })
    ).toBeVisible();

    // Lock and unlock check
    await page.getByRole("button", { name: "Lock" }).click();
    await expect(
      page.getByRole("button", { name: "Unlock Vault" })
    ).toBeVisible();

    await page.getByLabel("Vault Passphrase").fill("SafePassphrase#2026");
    await page.getByRole("button", { name: "Unlock Vault" }).click();
    await expect(
      page.getByRole("heading", { name: "E2E Test Blackmail Call" })
    ).toBeVisible();
  });

  test("mobile layout renders bottom nav with zero horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    await expect(
      page.getByRole("navigation", { name: "Mobile bottom navigation" })
    ).toBeVisible();
  });
});
