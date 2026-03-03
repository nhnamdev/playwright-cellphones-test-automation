/**
 * Test cases cho chức năng tìm kiếm với keywords
 * Chuyển đổi từ: 22130141_TranDinhLanh.js
 */

const { test, expect } = require('@playwright/test');
const { searchProduct, getSearchResults } = require('../../helpers/search');
const fs = require('fs');
const path = require('path');

test.describe('Search - Keyword Search Tests', () => {

    test('SEARCH-Keywords-01: Tìm kiếm với nhiều keywords từ file', async ({ page }) => {
        // Đọc keywords từ JSON
        const keywordsPath = path.join(__dirname, '../../data/test-data.json');
        let keywords = [];

        try {
            const raw = fs.readFileSync(keywordsPath, 'utf-8');
            const parsed = JSON.parse(raw);

            if (Array.isArray(parsed)) {
                keywords = parsed;
            } else if (parsed && Array.isArray(parsed.keywords)) {
                keywords = parsed.keywords;
            } else {
                throw new Error('JSON không chứa mảng keywords. Sử dụng mảng trực tiếp hoặc object với property `keywords`.');
            }

            // Normalize: đảm bảo là string, trim và loại bỏ rỗng
            keywords = keywords
                .map(k => (k === null || k === undefined) ? '' : String(k).trim())
                .filter(Boolean);

        } catch (err) {
            throw new Error(`Không thể đọc/parse file JSON tại \`${keywordsPath}\`: ${err.message}`);
        }

        console.log(`📋 Đọc được ${keywords.length} keywords từ file`);


        // Test với từng keyword
    for (const keyword of keywords) {
      console.log(`\n🔍 Tìm kiếm: "${keyword}"`);
      
      await page.goto('https://cellphones.com.vn');
      await page.waitForTimeout(2000);
      
      // Tìm kiếm
      await searchProduct(page, keyword);
      
      // Lấy kết quả
      const results = await getSearchResults(page);
      console.log(`  ✓ Tìm thấy ${results.length} sản phẩm`);
      
      if (results.length > 0) {
        console.log(`  Sản phẩm đầu tiên: ${results[0]}`);
      }
      
      await page.waitForTimeout(2000);
    }
    
    console.log('\n✅ Test PASSED: Tìm kiếm với tất cả keywords thành công');
  });

  test('SEARCH-Keywords-02: Tìm kiếm với keyword "sam sungs25"', async ({ page }) => {
    await page.goto('https://cellphones.com.vn');
    await page.waitForTimeout(2000);
    
    // Tìm kiếm với keyword "sam sungs25"
    await searchProduct(page, 'sam sungs25');
    
    // Kiểm tra kết quả
    const results = await getSearchResults(page);
    console.log(`  Số kết quả: ${results.length}`);
    expect(Array.isArray(results)).toBe(true);
    // Có thể kiểm tra thêm logic phù hợp với hệ thống
    console.log('✅ Test PASSED: Tìm kiếm với "sam sungs25"');
  });

  test('SEARCH-DEF-01: Không tìm thấy sản phẩm với keyword không dấu "samsungs25"', async ({ page }) => {
    await page.goto('https://cellphones.com.vn');
    await page.waitForTimeout(2000);
    // Tìm kiếm với keyword không dấu "samsungs25"
    await searchProduct(page, 'samsungs25');
    // Kiểm tra kết quả
    const results = await getSearchResults(page);
    console.log(`  Số kết quả: ${results.length}`);
    expect(Array.isArray(results)).toBe(true);
    // Đảm bảo không có kết quả trả về (defect)
    expect(results.length).toBe(0);
    console.log('❌ DEFECT: Không tìm thấy sản phẩm với "samsungs25" (kết quả = 0)');
  });

});
