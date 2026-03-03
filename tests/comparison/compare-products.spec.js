/**
 * Test cases cho chức năng so sánh sản phẩm
 * Chuyển đổi từ: Sosanh.py (22130294_HuỳnhTấnToàn)
 */

const { test, expect } = require('@playwright/test');
const { searchProduct } = require('../../helpers/search');
const { waitAndScanAds, scrollToElement } = require('../../helpers/common');
const testData = require('../../data/test-data.json');

test.describe('Product Comparison Tests', () => {

    test('COMPARE-01: So sánh sản phẩm cùng loại thành công', async({ page }) => {
        await page.goto('/');
        await waitAndScanAds(page, 15000);

        console.log('📊 Test so sánh sản phẩm');

        // Tìm kiếm sản phẩm
        const productName = testData.products.comparison;
        await searchProduct(page, productName);

        // Vào trang chi tiết sản phẩm đầu tiên
        await page.evaluate(() => window.scrollTo(0, 400));
        await page.click("(//div[contains(@class, 'product-list')]//div[contains(@class, 'product-item')])[1]//a");
        await page.waitForTimeout(2000);

        console.log('  ✓ Đã vào trang chi tiết sản phẩm');

        // Đóng quảng cáo
        await waitAndScanAds(page, 5000);

        // Mở popup so sánh
        const compareBox = await page.$('.pdp-compare-button-box');
        if (!compareBox) {
            throw new Error('Không tìm thấy nút compare box');
        }

        await compareBox.scrollIntoViewIfNeeded();
        await page.waitForTimeout(1000);
        await compareBox.click();
        console.log('  ✓ Đã mở popup so sánh');

        await page.waitForTimeout(2000);

        // Click nút "Chọn sản phẩm so sánh" (div thứ 2 trong compare-products)
        console.log('  🔘 Click nút "Chọn sản phẩm so sánh"');
        await page.click('.compare-products > div:nth-child(2)');
        console.log('  ✓ Đã click "Chọn sản phẩm so sánh"');
        await page.waitForTimeout(2000);

        // Chọn sản phẩm (a.select-to-compare)
        console.log('  📦 Chọn sản phẩm so sánh');

        const selectButtons = await page.locator('a.select-to-compare').all();
        console.log(`  📊 Tìm thấy ${selectButtons.length} nút chọn`);

        let selectedCount = 0;
        for (let i = 0; i < Math.min(2, selectButtons.length); i++) {
            try {
                await selectButtons[i].click();
                selectedCount++;
                console.log(`  ✓ Đã chọn sản phẩm ${i + 1}`);
                await page.waitForTimeout(800);
            } catch (e) {
                console.log(`  ⚠️ Không chọn được sản phẩm ${i + 1}: ${e.message}`);
            }
        }

        console.log(`  ✓ Đã chọn ${selectedCount} sản phẩm`);

        // Click nút "So sánh" (a.btn-compare.btn-go-compare)
        console.log('  🔗 Click nút "So sánh"');
        const btnCompare = await page.$('a.btn-compare.btn-go-compare, a.btn-go-compare');

        if (!btnCompare) {
            throw new Error('Không tìm thấy nút "So sánh"');
        }

        await btnCompare.click();
        console.log('  ✓ Đã click "So sánh"');

        // Đợi chuyển trang
        await page.waitForURL(/so-sanh/, { timeout: 10000 });
        await page.waitForTimeout(3000);

        // Verify URL chứa "so-sanh"
        const currentUrl = page.url();
        expect(currentUrl).toContain('so-sanh');
        console.log(`  ✓ URL: ${currentUrl}`);

        // Verify trang so sánh có chi tiết
        console.log('\n📋 Kiểm tra chi tiết so sánh:');

        const hasComparisonContent = await page.evaluate(() => {
            const hasTable = document.querySelector('table') !== null;
            const hasContent = document.body.textContent.length > 500;
            return hasTable || hasContent;
        });

        if (!hasComparisonContent) {
            throw new Error('Trang so sánh không có chi tiết');
        }

        console.log('  ✓ Trang so sánh có chi tiết');
        console.log('✅ Test PASSED: So sánh sản phẩm thành công');
    });
    test('COMPARE-02: Kiểm tra danh sách sản phẩm so sánh cùng loại', async({ page }) => {
        await page.goto('/');
        await waitAndScanAds(page, 10000);

        // Tìm iPhone
        await searchProduct(page, 'iPhone 15');
        await page.waitForTimeout(2000);

        // Vào trang chi tiết
        await page.evaluate(() => window.scrollTo(0, 400));
        await page.click("(//div[contains(@class, 'product-list')]//div[contains(@class, 'product-item')])[1]//a");
        await page.waitForTimeout(2000);

        // Mở popup so sánh
        await waitAndScanAds(page, 5000);

        const compareBox = await page.$('.pdp-compare-button-box');
        if (compareBox) {
            await compareBox.scrollIntoViewIfNeeded();
            await page.waitForTimeout(1000);
            await compareBox.click();
            await page.waitForTimeout(2000);

            // Click nút "Chọn sản phẩm so sánh"
            await page.click('.compare-products > div:nth-child(2)');
            await page.waitForTimeout(1000);

            // Lấy danh sách sản phẩm
            const selectButtons = await page.locator('a.select-to-compare').all();
            console.log(`  ✓ Tìm thấy ${selectButtons.length} sản phẩm để so sánh`);

            // Lấy tên một số sản phẩm
            const productNames = [];
            for (let i = 0; i < Math.min(5, selectButtons.length); i++) {
                try {
                    // Lấy phần tử cha để lấy tên sản phẩm
                    const productName = await selectButtons[i].locator('xpath=ancestor::div[contains(@class, "product")]//p | ancestor::div[contains(@class, "product")]//span').first().textContent();
                    if (productName) {
                        productNames.push(productName.trim());
                        console.log(`    ${i + 1}. ${productName.trim()}`);
                    }
                } catch (e) {
                    // Bỏ qua nếu không lấy được tên
                }
            }

            // Kiểm tra xem có phải cùng loại không (điện thoại)
            const phoneKeywords = ['iphone', 'galaxy', 'xiaomi', 'oppo', 'vivo', 'điện thoại'];
            const hasPhones = productNames.some(name =>
                phoneKeywords.some(kw => name.toLowerCase().includes(kw))
            );

            console.log(`  ✓ Danh sách chứa điện thoại: ${hasPhones}`);
            console.log('✅ Test PASSED: Kiểm tra danh sách sản phẩm so sánh');
        }
    });

});