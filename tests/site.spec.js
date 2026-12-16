const { test, expect } = require('@playwright/test');

test.describe('Portfolio Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should have the correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Nicholas Ng/i);
  });

  test('should display the main headline', async ({ page }) => {
    const headline = page.locator('h1');
    await expect(headline).toBeVisible();
    await expect(headline).toContainText(/Nicholas/i);
  });

  test('should have exactly 4 experience cards in expected order', async ({ page }) => {
    const experienceCards = page.locator('.bento-card');
    await expect(experienceCards).toHaveCount(4);
    await expect(page.locator('.bento-card h3')).toHaveText([
      'Apple',
      'King Games',
      'Rally Health',
      'Box',
    ]);
  });

  test('should render in standards mode', async ({ page }) => {
    const compatMode = await page.evaluate(() => document.compatMode);
    expect(compatMode).toBe('CSS1Compat');
  });

  test('should have consistent canonical links and safe external link attributes', async ({ page }) => {
    await expect(page.locator('footer a[href*="linkedin"]')).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/nicholasxng'
    );
    await expect(page.locator('#contact a[href*="linkedin"]')).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/nicholasxng'
    );
    await expect(page.locator('footer a[href^="mailto:"]')).toHaveAttribute(
      'href',
      'mailto:nicholas@nicholasng.me'
    );
    await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute(
      'href',
      'mailto:nicholas@nicholasng.me'
    );

    const blankLinks = page.locator('a[target="_blank"]');
    const count = await blankLinks.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const rel = await blankLinks.nth(i).getAttribute('rel');
      expect(rel).toContain('noopener');
      expect(rel).toContain('noreferrer');
    }
  });

  test('contact form labels should associate with their controls', async ({ page }) => {
    const labels = page.locator('#contact form label');
    const count = await labels.count();
    expect(count).toBe(3);

    for (let i = 0; i < count; i++) {
      const forId = await labels.nth(i).getAttribute('for');
      expect(forId).toBeTruthy();
      await expect(page.locator(`#contact form #${forId}`)).toBeVisible();
    }
  });

  test('mobile menu should toggle, manage ARIA/inert, and close on Escape', async ({ page, isMobile }) => {
    if (!isMobile) return;

    const menuToggle = page.locator('#menu-toggle');
    const mobileMenu = page.locator('#mobile-menu');

    await expect(mobileMenu).toHaveClass(/translate-x-full/);
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(mobileMenu).toHaveAttribute('aria-hidden', 'true');
    await expect(mobileMenu).toHaveJSProperty('inert', true);

    await menuToggle.click();
    await expect(mobileMenu).not.toHaveClass(/translate-x-full/);
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(mobileMenu).toHaveAttribute('aria-hidden', 'false');
    await expect(mobileMenu).toHaveJSProperty('inert', false);

    await page.keyboard.press('Escape');
    await expect(mobileMenu).toHaveClass(/translate-x-full/);
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(mobileMenu).toHaveAttribute('aria-hidden', 'true');
    await expect(mobileMenu).toHaveJSProperty('inert', true);
  });
});

test.describe('Experience Pages', () => {
  test('should load Apple experience page with h1 heading and sidebar order', async ({ page }) => {
    await page.goto('/experience/apple/');
    expect(await page.evaluate(() => document.compatMode)).toBe('CSS1Compat');
    await expect(page.locator('.experience-content h1').first()).toContainText(
      /Revolutionizing Data Management/i
    );
    await expect(page.locator('aside')).toBeVisible();
    await expect(page.locator('aside h3')).toHaveText([
      'Apple',
      'King Games',
      'Rally Health',
      'Box',
    ]);
  });

  test('experience list page should use canonical LinkedIn link safely', async ({ page }) => {
    await page.goto('/experience/');
    const linkedinBtn = page.locator('main a[href*="linkedin"]');
    await expect(linkedinBtn).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/nicholasxng'
    );
    const rel = await linkedinBtn.getAttribute('rel');
    expect(rel).toContain('noopener');
    expect(rel).toContain('noreferrer');
  });
});

test.describe('Secondary Pages', () => {
  test('404 page should render in standards mode with redesign layout', async ({ page }) => {
    await page.goto('/404.html');
    expect(await page.evaluate(() => document.compatMode)).toBe('CSS1Compat');
    await expect(page.locator('body')).toHaveClass(/bg-background/);
    await expect(page.locator('h1')).toHaveText(/Page not found/i);
  });

  test('tags taxonomy page should render in standards mode with redesign layout', async ({ page }) => {
    await page.goto('/tags/');
    expect(await page.evaluate(() => document.compatMode)).toBe('CSS1Compat');
    await expect(page.locator('body')).toHaveClass(/bg-background/);
    await expect(page.locator('h1')).toHaveText(/Tags/i);
  });

  test('tag term page should render in standards mode with redesign layout', async ({ page }) => {
    await page.goto('/tags/devops/');
    expect(await page.evaluate(() => document.compatMode)).toBe('CSS1Compat');
    await expect(page.locator('body')).toHaveClass(/bg-background/);
    await expect(page.locator('h1')).toHaveText(/DevOps/i);
  });
});
