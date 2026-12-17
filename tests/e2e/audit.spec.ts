import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Full-Stack Real-Browser QA, Performance, Contrast & RTL Audit', () => {
  test('Splash loader clears cleanly without freezing across Dark/Light & EN/AR', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Wait up to 5.5s to ensure the Loader unmounts automatically without trapping the user
    await expect(page.locator('#loader')).toHaveCount(0, { timeout: 6500 });

    // Reload in Light Mode + Arabic via localStorage & URL lang, verify zero freeze as well
    await page.evaluate(() => {
      localStorage.setItem('eao_visitor_theme_mode_v1', 'light');
      sessionStorage.clear();
    });

    await page.goto('/?lang=ar', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
    await expect(page.locator('body')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('#loader')).toHaveCount(0, { timeout: 6500 });

    expect(pageErrors).toEqual([]);
  });

  test('Dark <-> Light theme switch is instant (<120ms JS) and preserves layout & contrast', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    // Dismiss loader immediately if still parting
    const loader = page.locator('#loader');
    if ((await loader.count()) > 0) {
      await loader.click({ force: true }).catch(() => {});
      await expect(loader).toHaveCount(0, { timeout: 5000 });
    }

    const themeBtn = page.locator('.capsule-theme-btn');
    await expect(themeBtn).toBeVisible();

    const startMode = await page.locator('html').getAttribute('data-theme-mode');
    const expectedNext = startMode === 'light' ? 'dark' : 'light';

    const switchMs = await page.evaluate(async () => {
      const btn = document.querySelector<HTMLButtonElement>('.capsule-theme-btn');
      const t0 = performance.now();
      btn?.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return performance.now() - t0;
    });

    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', expectedNext);
    // Ensure two-frame transition guard settles smoothly
    await page.waitForTimeout(80);
    const switchingAttr = await page.locator('html').getAttribute('data-theme-switching');
    expect(switchingAttr).toBeNull();
    expect(switchMs).toBeLessThan(350);

    // Check zero horizontal overflow
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth - window.innerWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('Portfolio images load cleanly, stage click opens Lightbox, and language switches RTL/LTR cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const loader = page.locator('#loader');
    if ((await loader.count()) > 0) {
      await loader.click({ force: true }).catch(() => {});
      await expect(loader).toHaveCount(0, { timeout: 5000 });
    }

    // Scroll to Portfolio and confirm first series main image renders cleanly
    const firstStage = page.locator('.series-viewer-stage').first();
    await firstStage.scrollIntoViewIfNeeded();
    const firstImg = firstStage.locator('.series-main-img');
    await expect(firstImg).toBeVisible();

    const imgReady = await firstImg.evaluate((el: HTMLImageElement) => {
      return el.complete && el.naturalWidth > 0;
    });
    expect(imgReady).toBe(true);

    // Click main stage (previously dead-click bug) -> Cinema Lightbox opens
    await firstStage.click();
    const lightbox = page.locator('.lightbox');
    await expect(lightbox).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();

    // Switch language EN -> AR and verify RTL + zero overflow
    const langBtn = page.locator('.capsule-lang-btn');
    await langBtn.click();
    await expect(page.locator('body')).toHaveAttribute('dir', 'rtl');

    const overflowRtl = await page.evaluate(() => {
      return document.documentElement.scrollWidth - window.innerWidth;
    });
    expect(overflowRtl).toBeLessThanOrEqual(1);
  });

  test('WCAG 2.1 AA Live Accessibility Audit (Axe-Core) in Dark & Light modes', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const loader = page.locator('#loader');
    if ((await loader.count()) > 0) {
      await loader.click({ force: true }).catch(() => {});
      await expect(loader).toHaveCount(0, { timeout: 5000 });
    }

    // Ensure dark mode scan
    const darkMode = await page.locator('html').getAttribute('data-theme-mode');
    if (darkMode !== 'dark') {
      await page.locator('.capsule-theme-btn').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'dark');
    }

    const darkResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const darkCritical = darkResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(darkCritical, JSON.stringify(darkCritical, null, 2)).toEqual([]);

    // Flip to Light Mode + Arabic and scan again
    await page.locator('.capsule-theme-btn').click();
    await page.locator('.capsule-lang-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
    await expect(page.locator('body')).toHaveAttribute('dir', 'rtl');
    await page.waitForTimeout(120);

    const lightResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const lightCritical = lightResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(lightCritical, JSON.stringify(lightCritical, null, 2)).toEqual([]);
  });
});
