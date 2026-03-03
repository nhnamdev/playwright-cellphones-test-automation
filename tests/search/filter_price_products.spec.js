const { test, expect } = require('@playwright/test');
const { waitAndScanAds } = require('../../helpers/common');
const { goToCategory, selectBrand, applyPriceFilter, getSearchResults } = require('../../helpers/search');
// FILTER-02A: Lọc sản phẩm theo khoảng giá 5-10 triệu
test('FILTER-02A: Lọc sản phẩm theo khoảng giá 5-10 triệu', async ({ page }) => {
    await page.goto('https://cellphones.com.vn');
    await waitAndScanAds(page, 10000);
    await goToCategory(page, '/mobile.html');
    await selectBrand(page, 'Apple');
    console.log('💰 Lọc giá: 5,000 - 10,000');
    await applyPriceFilter(page, 5000, 10000);
    const results = await getSearchResults(page);
    console.log(`  ✓ Tìm thấy ${results.length} sản phẩm trong khoảng giá 5-10 triệu`);
    expect(results.length).toBeGreaterThan(0);
    console.log('✅ Test PASSED: Lọc theo giá 5-10 triệu');
  });

// FILTER-02B: Lọc sản phẩm theo khoảng giá 10-15 triệu
test('FILTER-02B: Lọc sản phẩm theo khoảng giá 10-15 triệu', async ({ page }) => {
    await page.goto('https://cellphones.com.vn');
    await waitAndScanAds(page, 10000);
    await goToCategory(page, '/mobile.html');
    await selectBrand(page, 'Apple');
    console.log('💰 Lọc giá: 10,000 - 15,000');
    await applyPriceFilter(page, 10000, 15000);
    const results = await getSearchResults(page);
    console.log(`  ✓ Tìm thấy ${results.length} sản phẩm trong khoảng giá 10-15 triệu`);
    expect(results.length).toBeGreaterThan(0);
    console.log('✅ Test PASSED: Lọc theo giá 10-15 triệu');
  });

// FILTER-02C: Lọc sản phẩm theo khoảng giá 15-20 triệu
test('FILTER-02C: Lọc sản phẩm theo khoảng giá 15-20 triệu', async ({ page }) => {
    await page.goto('https://cellphones.com.vn');
    await waitAndScanAds(page, 10000);
    await goToCategory(page, '/mobile.html');
    await selectBrand(page, 'Apple');
    console.log('💰 Lọc giá: 15,000 - 20,000');
    await applyPriceFilter(page, 15000, 20000);
    const results = await getSearchResults(page);
    console.log(`  ✓ Tìm thấy ${results.length} sản phẩm trong khoảng giá 15-20 triệu`);
    expect(results.length).toBeGreaterThan(0);
    console.log('✅ Test PASSED: Lọc theo giá 15-20 triệu');
  });

// FILTER-04: Lọc giá rồi chọn series iPhone 17 Series, kiểm tra filter giá còn giữ không
/**
 * Mục tiêu: Kiểm tra hệ thống có giữ bộ lọc giá hiện tại khi người dùng tiếp tục chọn series sản phẩm hay không.
 * Test data:
 *   - Bộ lọc giá: 5 triệu - 20 triệu
 *   - Series chọn tiếp theo: iPhone 17 Series
 * Expected result:
 *   - Khi đã lọc theo giá, người dùng chọn thêm series thì hệ thống phải giữ nguyên bộ lọc giá hiện tại.
 *   - Sản phẩm hiển thị phải đồng thời thỏa mãn điều kiện: thuộc series đã chọn và nằm trong khoảng giá đã lọc.
 *   - Không được reset bộ lọc giá khi đổi series.
 * Defect: Nếu hệ thống reset bộ lọc giá khi chọn series mới, đây là defect (DEF-FILTER-04).
 */
test('FILTER-DEF-04: Không giữ filter giá khi chọn series mới', async ({ page }) => {
    await page.goto('https://cellphones.com.vn');
    await waitAndScanAds(page, 10000);
    const overlay = await page.$('div[class*="fixed"][class*="z-50"]');
    if (overlay) {
      await overlay.click();
      await page.waitForTimeout(500);
    }
    await goToCategory(page, '/mobile.html');
    await selectBrand(page, 'Apple');
    await applyPriceFilter(page, 5000, 20000);
    const resultsPrice = await getSearchResults(page);
    console.log(`  ✓ Tìm thấy ${resultsPrice.length} sản phẩm trong khoảng giá trước khi chọn series`);
    await page.waitForSelector('a.list-brand__item span', { timeout: 10000 });
    const seriesLinks = await page.$$('a.list-brand__item span');
    for (const el of seriesLinks) {
      const text = await el.textContent();
      if (text && text.trim() === 'iPhone 17 Series') {
        await el.click();
        break;
      }
    }
    await page.waitForLoadState('networkidle');
    const url = page.url();
    const isPriceFilterKept = url.includes('price=') || url.includes('5000') || url.includes('20000');
    if (!isPriceFilterKept) {
      console.log('❌ DEFECT: Bộ lọc giá bị reset khi chọn series mới (DEF-FILTER-04)');
    } else {
      console.log('✅ Bộ lọc giá vẫn còn khi chọn series mới.');
    }
    // Đảm bảo filter giá phải được giữ lại (nếu không là defect)
    expect(isPriceFilterKept).toBe(true);
  });
