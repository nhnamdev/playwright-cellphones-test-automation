/**
 * Helper functions cho chức năng banner quảng cáo
 */

const { expect } = require('@playwright/test');

/**
 * Lấy tất cả banner quảng cáo trên trang home
 */
async function getBanners(page) {
    try {
        // Các selector có thể cho banner
        const bannerSelectors = [
            'img[alt*="ƯU ĐÃI"]',
            'img[alt*="SINH VIÊN"]',
            'img[src*="edu"]',
            'img[alt*="TRẢ GÓP"]',
            'img[alt*="DEAL"]',
            '.banner-container img',
            '[class*="banner"] img'
        ];

        let banners = [];

        for (const selector of bannerSelectors) {
            try {
                const elements = await page.$$(selector);
                if (elements.length > 0) {
                    banners = banners.concat(elements);
                }
            } catch (e) {
                // Selector không tìm thấy, tiếp tục
            }
        }

        // Loại bỏ duplicates
        banners = [...new Set(banners)];

        console.log(`✓ Tìm thấy ${banners.length} banner quảng cáo`);
        return banners;
    } catch (error) {
        console.error('❌ Lỗi khi lấy banner:', error.message);
        return [];
    }
}

/**
 * Click vào banner dựa trên alt text
 */
async function clickBannerByAlt(page, altText) {
    try {
        console.log(`🎯 Click banner: "${altText}"`);

        // Tìm img có alt text chứa từ khóa
        const banner = await page.$(`img[alt*="${altText}"]`);

        if (!banner) {
            throw new Error(`Không tìm thấy banner với alt text: "${altText}"`);
        }

        // Scroll to banner nếu cần
        await banner.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        // Tìm clickable element
        const clickElement = await banner.evaluateHandle(img => {
            // Tìm parent <a> tag
            let parent = img.closest('a');
            if (parent) return parent;

            // Tìm parent <span> hoặc <div> có click handler
            parent = img.parentElement;
            while (parent && parent.tagName !== 'BODY') {
                const hasClickHandler = parent.onclick ||
                    parent.getAttribute('role') === 'button' ||
                    parent.style.cursor === 'pointer' ||
                    (parent.className && parent.className.includes('cursor'));

                if (hasClickHandler) return parent;

                parent = parent.parentElement;
            }

            // Click vào img trực tiếp
            return img;
        });

        await clickElement.click();
        console.log(`  ✓ Đã click banner`);

        // Đợi trang load
        await page.waitForTimeout(3000);

        return true;
    } catch (error) {
        console.error('❌ Lỗi khi click banner:', error.message);
        throw error;
    }
}

/**
 * Click vào banner bằng index
 */
async function clickBannerByIndex(page, index) {
    try {
        console.log(`🎯 Click banner index ${index}`);

        const banners = await getBanners(page);

        if (index >= banners.length) {
            throw new Error(`Banner index ${index} không tồn tại. Tổng: ${banners.length}`);
        }

        const banner = banners[index];

        // Scroll to view
        await banner.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        // Lấy alt text
        const altText = await banner.getAttribute('alt');
        console.log(`  📌 Alt text: ${altText}`);

        // Tìm parent link
        const link = await banner.evaluateHandle(img => {
            let parent = img.closest('a');
            if (parent) return parent;
            parent = img.parentElement;
            if (parent && parent.onclick) return parent;
            return img;
        });

        await link.click();
        console.log(`  ✓ Đã click banner`);

        // Đợi trang load
        await page.waitForTimeout(3000);

        return true;
    } catch (error) {
        console.error('❌ Lỗi khi click banner:', error.message);
        throw error;
    }
}

/**
 * Verify hiển thị danh sách sản phẩm
 */
async function verifyProductListDisplayed(page) {
    try {
        console.log('📦 Kiểm tra danh sách sản phẩm...');

        // Chờ sản phẩm load
        await page.waitForTimeout(3000);

        // Các selector có thể cho danh sách sản phẩm
        const productSelectors = [
            '[class*="product-item"]',
            '[class*="product-card"]',
            '.product',
            '[data-test*="product"]',
            'div[class*="item"]'
        ];

        let products = [];

        for (const selector of productSelectors) {
            try {
                const elements = await page.$$(selector);
                if (elements.length > 0) {
                    products = elements;
                    console.log(`  ✓ Tìm thấy ${elements.length} sản phẩm`);
                    break;
                }
            } catch (e) {
                // Tiếp tục
            }
        }

        if (products.length === 0) {
            throw new Error('Không tìm thấy danh sách sản phẩm');
        }

        // Verify ít nhất 1 sản phẩm
        expect(products.length).toBeGreaterThan(0);

        return true;
    } catch (error) {
        console.error('❌ Lỗi khi verify danh sách sản phẩm:', error.message);
        throw error;
    }
}

/**
 * Verify banner hiển thị trên trang home
 */
async function verifyBannerDisplayed(page, altText) {
    try {
        console.log(`🔍 Kiểm tra banner: "${altText}"`);

        const banner = await page.$(`img[alt*="${altText}"]`);

        if (!banner) {
            throw new Error(`Banner "${altText}" không tồn tại`);
        }

        const isVisible = await banner.isVisible();
        expect(isVisible).toBeTruthy();

        console.log('  ✓ Banner hiển thị thành công');
        return true;
    } catch (error) {
        console.error('❌ Lỗi khi verify banner:', error.message);
        throw error;
    }
}

/**
 * Lấy URL hiện tại sau khi click banner
 */
async function getCurrentPageUrl(page) {
    const url = page.url();
    console.log(`  📍 URL hiện tại: ${url}`);
    return url;
}

module.exports = {
    getBanners,
    clickBannerByAlt,
    clickBannerByIndex,
    verifyProductListDisplayed,
    verifyBannerDisplayed,
    getCurrentPageUrl
};