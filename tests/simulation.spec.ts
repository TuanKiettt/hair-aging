import { expect, test } from '@playwright/test';

test('anatomy, aging, factors, all steps and care controls stay synchronized', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const viewer = page.locator('#viewer');
  await expect(page.getByRole('tab', { name: 'Cấu trúc', exact: true })).toBeEnabled();
  await expect(page.locator('canvas')).toHaveCount(2);
  await expect(viewer.locator('canvas')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Da đầu khỏe mạnh', exact: true })).toBeVisible();

  const slider = page.getByRole('slider', { name: 'Mức độ lão hóa', exact: true });
  await slider.focus();
  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuenow', '100');
  await expect(page.locator('#agebox output')).toHaveText('100%');
  await page.getByRole('button', { name: 'Nhú bì', exact: true }).click();
  await expect(page.locator('#info h3')).toHaveText('Nhú bì');
  await page.getByRole('button', { name: 'Xem toàn cảnh', exact: true }).click();
  await expect(page.locator('#info')).toHaveCount(0);
  await page.getByRole('button', { name: 'Chú thích', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Chú thích', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Chú thích', exact: true }).click();

  await page.getByRole('tab', { name: 'Tác nhân', exact: true }).click();
  await page.getByRole('switch', { name: 'Tia UV', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Tia UV', exact: true })).toBeChecked();
  await expect(page.locator('#agebox output')).toHaveText('17%');
  await page.getByRole('button', { name: 'Bật tất cả', exact: true }).click();
  await expect(page.getByRole('switch', { checked: true })).toHaveCount(6);
  await expect(page.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');
  await page.getByRole('button', { name: 'Tắt tất cả', exact: true }).click();
  await expect(page.getByRole('switch', { checked: true })).toHaveCount(0);

  await page.getByRole('tab', { name: 'Cơ chế', exact: true }).click();
  await page.getByRole('button', { name: /Tổn thương cấu trúc protein tóc/ }).click();
  await page.getByRole('button', { name: /Xem mặt cắt sợi tóc/ }).click();
  await expect(page.getByRole('tab', { name: 'Sợi tóc', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#agebox')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lõi tóc khỏe', exact: true }).click();
  await expect(page.locator('#info h3')).toHaveText('Lõi tóc khỏe');
  await page.getByRole('tab', { name: 'Hậu quả', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Từ cơ chế đến dấu hiệu nhìn thấy' })).toBeVisible();

  await page.getByRole('button', { name: 'Giải pháp chăm sóc', exact: true }).click();
  await expect(page.locator('#viewer2')).toBeInViewport();
  await page.getByRole('radio', { name: 'Tinh chất dưỡng', exact: true }).click();
  await expect(page.locator('#stages > button')).toHaveCount(5);
  await page.getByRole('button', { name: 'Bước 3: Hỗ trợ vi tuần hoàn', exact: true }).click();
  await expect(page.locator('#cap b')).toHaveText('Hỗ trợ vi tuần hoàn');
  await page.getByRole('button', { name: 'Tạm dừng', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Phát tự động', exact: true })).toBeVisible();
  await page.getByRole('radio', { name: 'Trước', exact: true }).click();
  await expect(page.locator('#cap b')).toHaveText('Trước khi dùng – da đầu lão hóa');
  await page.getByRole('radio', { name: 'Sau', exact: true }).click();
  await expect(page.locator('#cap b')).toHaveText('Sau khi dùng tinh chất');
  await page.getByRole('radio', { name: 'Dầu gội', exact: true }).click();
  await expect(page.locator('#stages > button')).toHaveCount(3);
  await expect(page.locator('#inset')).toBeVisible();
  await page.getByRole('button', { name: 'Bước 3: Bảo vệ & phục hồi sợi tóc', exact: true }).click();
  await page.getByRole('button', { name: 'Tạm dừng', exact: true }).click();
  await page.screenshot({ path: 'docs/screenshots/desktop-care.png', fullPage: false });
  expect(errors).toEqual([]);
});

test('responsive layouts do not overflow and mobile controls remain usable', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('tab', { name: 'Cấu trúc', exact: true })).toBeEnabled();
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole('button', { name: 'Góc nhìn ban đầu', exact: true })).toBeVisible();
    await page.screenshot({ path: `docs/screenshots/anatomy-${width}.png` });
  }
  await page.getByRole('tab', { name: 'Tác nhân', exact: true }).click();
  await page.getByRole('switch', { name: 'Tuổi tác', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Tuổi tác', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Giải pháp chăm sóc', exact: true }).click();
  await page.getByRole('radio', { name: 'Tinh chất dưỡng', exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'docs/screenshots/mobile-care.png' });
});

test('reduced motion starts paused and WebGL failure is explained', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('tab', { name: 'Cấu trúc', exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Phát tự động', exact: true })).toBeVisible();
  await context.close();

  const unsupported = await browser.newPage();
  await unsupported.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type.startsWith('webgl')) return null;
      return original.apply(this, [type, ...args] as never);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await unsupported.goto('/');
  await expect(unsupported.getByText('Chưa thể hiển thị mô hình')).toBeVisible();
  await expect(unsupported.getByRole('button', { name: 'Tải lại trang' })).toBeVisible();
  await unsupported.close();
});
