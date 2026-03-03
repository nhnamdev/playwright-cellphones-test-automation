const { test, expect } = require('@playwright/test');
const { waitAndScanAds } = require('../../helpers/common');
const { goToCategory, selectBrand, applyPriceFilter, getSearchResults } = require('../../helpers/search');

// FILTER-05A: Lọc Apple + Hàng mới về
/**
 * Mục tiêu: Kiểm tra khi chọn hãng Apple, sau đó lọc theo tiêu chí "Hàng mới về" thì không có sản phẩm.
 * Expected: Chọn Apple + Hàng mới về: Không có sản phẩm.
 */
test('FILTER-DEF-05A: Lọc Apple + Hàng mới về trả về 0 kết quả (defect)', async ({ page }) => {
  await page.goto('https://cellphones.com.vn');
  await waitAndScanAds(page, 10000);
  await goToCategory(page, '/mobile.html');
  await selectBrand(page, 'Apple');
  await page.click('button.button__filter-parent:has-text("Hàng mới về")');
  await page.waitForTimeout(1000);
  const results = await getSearchResults(page);
  console.log(`  ✓ Số sản phẩm Apple + Hàng mới về: ${results.length}`);
  expect(results.length).toBe(0);
  console.log('❌ DEFECT: Lọc Apple + Hàng mới về trả về 0 kết quả (DEF-FILTER-05)');
});

// FILTER-05B: Lọc Apple + Sẵn hàng
/**
 * Mục tiêu: Kiểm tra khi chọn hãng Apple, sau đó lọc theo tiêu chí "Sẵn hàng" thì có sản phẩm.
 * Expected: Chọn Apple + Sẵn hàng: Có sản phẩm.
 */
test('FILTER-DEF-05B: Lọc Apple + Sẵn hàng filter trạng thái không đúng (defect)', async ({ page }) => {
  await page.goto('https://cellphones.com.vn');
  await waitAndScanAds(page, 10000);
  await goToCategory(page, '/mobile.html');
  await selectBrand(page, 'Apple');
  const sanHangBtn = await page.locator('button.button__filter-parent:has-text("Sẵn hàng")').first();
  await sanHangBtn.scrollIntoViewIfNeeded();
  await sanHangBtn.click({ force: true });
  await page.waitForTimeout(1000);
  const results = await getSearchResults(page);
  console.log(`  ✓ Số sản phẩm Apple + Sẵn hàng: ${results.length}`);
  if (results.length === 0) {
    console.log('❌ DEFECT: Lọc Apple + Sẵn hàng vẫn trả về 0 kết quả (DEF-FILTER-05)');
  } else {
    console.log('✅ Test PASSED: Lọc Apple + Sẵn hàng có sản phẩm');
  }
  expect(results.length).toBeGreaterThan(0);
});
