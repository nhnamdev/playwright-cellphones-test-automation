/**
 * Test cases cho chức năng chi tiết sản
 * 22130170_PhungAnhMinh
 */

const { test, expect } = require('@playwright/test');

// Hàm click an toàn giống safeClick bên Java
async function safeClick(page, locator, errorMessage) {
    const el = page.locator(locator);
    await expect(el, errorMessage).toBeVisible();

    try {
        await el.click();
    } catch (e) {
        const handle = await el.elementHandle();
        if (handle) {
            await page.evaluate(el => el.click(), handle);
        } else {
            throw new Error(errorMessage || 'Không click được element');
        }
    }
}

test.describe('Product Detail Tests (Samsung Galaxy Z Flip7)', () => {

    test('PRODUCT_PD_01_checkProductDetailInformation', async ({ page }) => {
        // Vào thẳng trang chi tiết sản phẩm
        await page.goto('/dien-thoai-samsung-galaxy-z-flip-7.html');

        // Tên sản phẩm (h1)
        const productName = page.locator('h1');
        await expect(productName, 'Tên sản phẩm không hiển thị!').toBeVisible();

        // Giá sản phẩm: chứa chữ "đ"
        const price = page.locator(
            "xpath=//*[contains(@class,'price') and contains(.,'đ')]"
        ).first();
        await expect(price, 'Giá sản phẩm không hiển thị!').toBeVisible();

        // Có ít nhất 1 ảnh
        const images = await page.$$('img');
        expect(images.length, 'Không thấy hình ảnh sản phẩm!').toBeGreaterThan(0);

        // Khu vực "Thông số kỹ thuật" hoặc "Cấu hình" – dùng heading cho chắc,
        // tránh dính <script> như log lúc nãy
        const specHeading = page
            .getByRole('heading', { name: /Thông số kỹ thuật|Cấu hình/i })
            .first();

        await expect(
            specHeading,
            'Không thấy khu vực thông số kỹ thuật!'
        ).toBeVisible();
    });

    test('PRODUCT_PD_02_checkChangeImage', async ({ page }) => {
        // Cho riêng test này timeout lâu hơn một chút
        test.setTimeout(90_000);

        // Đi thẳng vào trang chi tiết, chờ DOMContentLoaded cho nhanh hơn "load"
        await page.goto('/dien-thoai-samsung-galaxy-z-flip-7.html', {
            waitUntil: 'domcontentloaded',
        });

        // Đợi block chi tiết và scroll vào view
        const detailBlock = page.locator('#productDetailV2');
        await expect(detailBlock).toBeVisible();
        await detailBlock.scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);

        const thumb1 =
            "xpath=//div[@id='productDetailV2']/section/div/div/div[2]/div/div[2]/div/div[3]/img";
        const thumb2 =
            "xpath=//div[@id='productDetailV2']/section/div/div/div[2]/div/div[2]/div/div[4]/img";
        const thumb3 =
            "xpath=//div[@id='productDetailV2']/section/div/div/div[2]/div/div[2]/div/div[5]/img";

        await safeClick(page, thumb1, 'Thumbnail 1 không hiển thị hoặc không click được!');
        await page.waitForTimeout(800);

        await safeClick(page, thumb2, 'Thumbnail 2 không hiển thị hoặc không click được!');
        await page.waitForTimeout(800);

        await safeClick(page, thumb3, 'Thumbnail 3 không hiển thị hoặc không click được!');
        await page.waitForTimeout(800);
    });

    test('PRODUCT_PD_03_checkChangeVariant', async ({ page }) => {
        // Vào trang chi tiết Galaxy Z Flip7
        await page.goto('/dien-thoai-samsung-galaxy-z-flip-7.html');

        // Block chi tiết sản phẩm
        const detailBlock = page.locator('#productDetailV2');
        await expect(detailBlock).toBeVisible();
        await detailBlock.scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);

        // 🔹 Chọn đúng bản 512GB TRONG khu vực chi tiết sản phẩm
        // (scope vào detailBlock để tránh dính các link 512GB ở chỗ khác)
        const option512 = detailBlock
            .getByRole('link', { name: '512GB', exact: true })
            .first();

        await expect(
            option512,
            'Option đổi sang bản 512GB không hiển thị!'
        ).toBeVisible();

        await option512.click();

        // 🔹 Chờ URL đổi sang bản 512GB
        await expect(page).toHaveURL(/512gb/i);

        // Kiểm tra tiêu đề trang mới
        const title512 = page.locator('h1');
        await expect(title512, 'Trang 512GB không load đúng!').toBeVisible();

        // Scroll lại block chi tiết ở trang 512GB
        const detailBlock512 = page.locator('#productDetailV2');
        await expect(detailBlock512).toBeVisible();
        await detailBlock512.scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);

        // 🔹 Click option thứ 2 (dùng safeClick helper ở trên file)
        const opt2 =
            "xpath=//div[@id='productDetailV2']/section/div/div[2]/div[3]/div[2]/ul/li[2]/a";
        await safeClick(page, opt2, 'Option thứ 2 không hiển thị!');
        await page.waitForTimeout(500);

        // 🔹 Click option thứ 3
        const opt3 =
            "xpath=//div[@id='productDetailV2']/section/div/div[2]/div[3]/div[2]/ul/li[3]/a";
        await page.evaluate(() => window.scrollBy(0, -200));
        await page.waitForTimeout(300);

        await safeClick(page, opt3, 'Option thứ 3 không hiển thị!');
        await page.waitForTimeout(500);
    });

});
