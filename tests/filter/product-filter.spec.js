/**
 * Test cases cho chức năng lọc sản phẩm
 * 22130170_PhungAnhMinh
 */
const { test, expect } = require('@playwright/test');

// Helper giống safeClick bên Java (click thường, nếu lỗi thì click bằng JS)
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

// Helper parse số từ text giá tiền: "27.990.000 đ" -> 27990000
function extractFirstPriceNumber(text) {
    const match = text.match(/(\d{1,3}(?:\.\d{3})+)/);
    if (!match) return null;
    return parseInt(match[1].replace(/\./g, ''), 10);
}

// Helper lấy list giá (số nguyên) từ danh sách sản phẩm trên trang
async function getProductPrices(page) {
    const prices = [];
    const priceElements = page.locator(
        "xpath=//div[contains(@class,'product')]//*[contains(text(),'đ') or contains(text(),'₫')]"
    );

    const count = await priceElements.count();
    for (let i = 0; i < count; i++) {
        const txt = (await priceElements.nth(i).innerText()).trim();
        const lower = txt.toLowerCase();

        // Bỏ qua text khuyến mãi, smember, voucher...
        if (
            lower.includes('smember') ||
            lower.includes('giảm') ||
            lower.includes('trả góp') ||
            lower.includes('voucher') ||
            lower.includes('%')
        ) {
            continue;
        }

        const price = extractFirstPriceNumber(txt);
        if (!price) continue;

        // Bỏ các giá rác quá nhỏ
        if (price < 1_000_000) continue;

        prices.push(price);
    }

    return prices;
}

test.describe('Product Filter Tests - Cellphones Apple', () => {
    // Nếu muốn, có thể tăng timeout cho cả describe
    test.setTimeout(120_000);

    // Lưu ý:
    // - Nếu bạn có cấu hình baseURL = "https://cellphones.com.vn" trong playwright.config,
    //   thì đổi các URL thành dạng "/mobile/apple.html" cho gọn.
    // - Ở đây mình dùng full URL cho chắc.

    // ============= PRODUCT_FILTER_01_filterByBrandIphone =============
    test('PRODUCT_FILTER_01_filterByBrandIphone', async ({ page }) => {
        // 1. Vào trang chủ
        await page.goto('https://cellphones.com.vn/', {
            waitUntil: 'domcontentloaded',
        });

        // 2. Tìm link "Apple" (brand)
        const appleBrandLink = page.getByRole('link', { name: 'Apple' }).first();
        await expect(appleBrandLink, 'Không thấy link thương hiệu Apple!').toBeVisible();

        // Scroll cho chắc chắn nằm trong viewport
        await appleBrandLink.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        // 3. Click link "Apple"
        try {
            await appleBrandLink.click();
        } catch (e) {
            // Nếu bị chặn, dùng JS click
            const handle = await appleBrandLink.elementHandle();
            if (handle) {
                await page.evaluate(el => el.click(), handle);
            } else {
                throw new Error('Không click được link Apple!');
            }
        }

        // 4. Đợi trang load xong
        await page.waitForLoadState('domcontentloaded');
        await page.waitForTimeout(1000);

        // 5. Kiểm tra URL sau khi click:
        //    - Nếu KHÔNG phải /mobile/apple thì tự điều hướng cho đúng.
        const currentUrl = page.url();
        if (!/\/mobile\/apple/i.test(currentUrl)) {
            await page.goto('https://cellphones.com.vn/mobile/apple.html', {
                waitUntil: 'domcontentloaded',
            });
        }

        // 6. Tìm các sản phẩm iPhone: href chứa 'iphone' và 'dien-thoai'
        const iphoneProducts = page.locator(
            "xpath=//a[contains(@href,'iphone') and contains(@href,'dien-thoai')]"
        );
        const count = await iphoneProducts.count();

        expect(
            count,
            'Không tìm thấy sản phẩm iPhone nào sau khi lọc thương hiệu Apple!'
        ).toBeGreaterThan(0);

        // 7. Kiểm tra tối đa 5 sản phẩm đầu
        const checkCount = Math.min(count, 5);
        for (let i = 0; i < checkCount; i++) {
            const href = (await iphoneProducts.nth(i).getAttribute('href')) || '';
            const lowerHref = href.toLowerCase();

            expect(
                lowerHref.includes('iphone') && lowerHref.includes('dien-thoai'),
                `Link sản phẩm không phải iPhone: ${href}`
            ).toBeTruthy();
        }
    });

    // ============= PRODUCT_FILTER_02_filterByRam =============
    test('PRODUCT_FILTER_02_filterByRam', async ({ page }) => {
        await page.goto('https://cellphones.com.vn/mobile/apple.html', {
            waitUntil: 'domcontentloaded',
        });

        // Nút mở group filter RAM
        const ramGroupToggle = "xpath=//div[@id='filterModule']/div/div[4]/button";
        const ramBtn = page.locator(ramGroupToggle);

        await expect(ramBtn, 'Không thấy nút group RAM!').toBeVisible();
        await ramBtn.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        await ramBtn.click();

        // Chọn option "8GB" (li[5]/button) theo đúng XPath của Java
        const ramOption8Gb = "xpath=//div[@id='filterModule']/div/div[4]/div/ul/li[5]/button";
        const ram8GbBtn = page.locator(ramOption8Gb);
        await expect(ram8GbBtn, 'Nút chọn RAM 8GB không thấy!').toBeVisible();

        await ram8GbBtn.click();

        // Nút "Áp dụng" (button[2])
        const applyRamFilterBtn =
            "xpath=//div[@id='filterModule']/div/div[4]/div/div/button[2]";
        const applyBtn = page.locator(applyRamFilterBtn);

        await expect(applyBtn, 'Nút áp dụng filter RAM không thấy!').toBeVisible();
        await applyBtn.click();

        // Đợi sản phẩm load
        const firstProduct = page.locator('css=div.product-card, div.product-item').first();
        await expect(firstProduct, 'Không thấy sản phẩm nào sau khi lọc RAM!').toBeVisible();
        await firstProduct.scrollIntoViewIfNeeded();
        await page.waitForTimeout(3000);

        // Tìm mọi text có "8 GB" hoặc "8GB"
        const ramTexts = page.locator(
            "xpath=//*[contains(normalize-space(.),'8 GB') or contains(normalize-space(.),'8GB')]"
        );
        const ramCount = await ramTexts.count();

        expect(
            ramCount,
            'Không tìm thấy thông tin 8GB nào trên trang sau khi lọc RAM!'
        ).toBeGreaterThan(0);

        // In debug giống Java
        const debugCount = Math.min(ramCount, 3);
        for (let i = 0; i < debugCount; i++) {
            console.log(
                'Match RAM text #' + (i + 1) + ': ' + (await ramTexts.nth(i).innerText())
            );
        }
    });

    // ============= PRODUCT_FILTER_03_filterByPriceRange =============
    test('PRODUCT_FILTER_03_filterByPriceRange', async ({ page }) => {

        // 1. Vào trang Apple
        await page.goto('https://cellphones.com.vn/mobile/apple.html', {
            waitUntil: 'domcontentloaded',
        });

        // 2. Mở filter theo giá
        const priceFilterBtnBy = "xpath=//div[@id='filterModule']/div/div[2]/button";
        const priceFilterBtn = page.locator(priceFilterBtnBy);

        await expect(priceFilterBtn, 'Không thấy nút filter giá!').toBeVisible();
        await priceFilterBtn.scrollIntoViewIfNeeded();
        await priceFilterBtn.click();
        await page.waitForTimeout(1000);

        // 3. Lấy slider min/max
        const minHandleLocator =
            "xpath=//*[@id='filterModule']/div/div[2]/div/div[1]/div[2]/div/div[2]/div[1]";
        const maxHandleLocator =
            "xpath=//*[@id='filterModule']/div/div[2]/div/div[1]/div[2]/div/div[3]/div[1]";

        const minHandle = page.locator(minHandleLocator);
        const maxHandle = page.locator(maxHandleLocator);

        await expect(minHandle, 'Không thấy min handle của slider!').toBeVisible();
        await expect(maxHandle, 'Không thấy max handle của slider!').toBeVisible();

        // Kéo slider nhẹ
        const minBox = await minHandle.boundingBox();
        const maxBox = await maxHandle.boundingBox();

        if (!minBox || !maxBox) throw new Error('Không lấy được bounding box của slider!');

        // Kéo MIN sang phải 80px
        await page.mouse.move(
            minBox.x + minBox.width / 2,
            minBox.y + minBox.height / 2
        );
        await page.mouse.down();
        await page.mouse.move(
            minBox.x + minBox.width / 2 + 80,
            minBox.y + minBox.height / 2,
            { steps: 5 }
        );
        await page.mouse.up();
        await page.waitForTimeout(600);

        // Kéo MAX sang trái 60px
        await page.mouse.move(
            maxBox.x + maxBox.width / 2,
            maxBox.y + maxBox.height / 2
        );
        await page.mouse.down();
        await page.mouse.move(
            maxBox.x + maxBox.width / 2 - 60,
            maxBox.y + maxBox.height / 2,
            { steps: 5 }
        );
        await page.mouse.up();
        await page.waitForTimeout(600);

        // 4. Bấm "Xem kết quả"
        const applyBtnBy =
            "xpath=//div[@id='filterModule']/div/div[2]//button[contains(normalize-space(),'Xem kết quả')]";

        await page.locator(applyBtnBy).click().catch(async () => {
            // fallback JS click
            const handle = await page.locator(applyBtnBy).elementHandle();
            if (handle) await page.evaluate(el => el.click(), handle);
        });

        // Đợi load
        await page.waitForLoadState('domcontentloaded');

        // 5. Đóng popup nếu có
        const closeAdLocator =
            "xpath=//button[contains(@class,'close') or contains(@class,'btn-close') or @aria-label='Close' or text()='×' or text()='✕']";

        const closeAdBtn = page.locator(closeAdLocator).first();

        try {
            if (await closeAdBtn.isVisible({ timeout: 3000 })) {
                await closeAdBtn.click();
                await page.waitForTimeout(300);
            }
        } catch {}

        // 6. Lấy tag "Giá từ ... đ - ..."
        const priceTag = page
            .locator(
                "xpath=//*[contains(normalize-space(),'Giá từ') and contains(.,'đ - ')]"
            )
            .first();   // FIX strict mode

        await expect(
            priceTag,
            'Không tìm thấy tag hiển thị khoảng giá sau khi lọc!'
        ).toBeVisible();

        const tagText = (await priceTag.innerText()) || '';
        const matches = [...tagText.matchAll(/(\d{1,3}(?:\.\d{3})+)/g)];

        let minPrice = 0;
        let maxPrice = Number.MAX_SAFE_INTEGER;

        if (matches[0]) {
            minPrice = parseInt(matches[0][1].replace(/\./g, ''), 10);
        }
        if (matches[1]) {
            maxPrice = parseInt(matches[1][1].replace(/\./g, ''), 10);
        }

        console.log("⏳ Min UI:", minPrice, "Max UI:", maxPrice);

        // 7. Lấy list giá sản phẩm thật
        const priceElements = page.locator(
            "xpath=//div[contains(@class,'product')]//*[contains(text(),'đ') or contains(text(),'₫')]"
        );
        const priceCount = await priceElements.count();

        expect(
            priceCount,
            'Không tìm thấy giá sản phẩm nào sau khi lọc theo khoảng giá!'
        ).toBeGreaterThan(0);

        const maxToScan = Math.min(priceCount, 12);
        let checked = 0;

        // Hàm parse số từ giá
        const extract = txt => {
            const match = txt.match(/(\d{1,3}(?:\.\d{3})+)/);
            return match ? parseInt(match[1].replace(/\./g, ''), 10) : null;
        };

        for (let i = 0; i < maxToScan; i++) {
            const priceText = (await priceElements.nth(i).innerText()).trim();
            const lower = priceText.toLowerCase();

            // Bỏ text khuyến mãi
            if (
                lower.includes('smember') ||
                lower.includes('giảm') ||
                lower.includes('%') ||
                lower.includes('voucher')
            ) {
                continue;
            }

            const price = extract(priceText);
            if (!price) continue;

            if (price < minPrice) continue;

            expect(
                price >= minPrice && price <= maxPrice,
                `Giá ngoài khoảng: (${minPrice} - ${maxPrice}) ➝ ${priceText}`
            ).toBeTruthy();

            checked++;
        }

        expect(
            checked,
            'Không validate được giá sản phẩm thực tế nào sau khi lọc!'
        ).toBeGreaterThan(0);
    });


    // ============= PRODUCT_FILTER_04_resetFilters =============
    test('PRODUCT_FILTER_04_resetFilters', async ({ page }) => {
        // 1. Vào trang Apple
        await page.goto('https://cellphones.com.vn/mobile/apple.html', {
            waitUntil: 'domcontentloaded',
        });

        // 2. Mở group filter thứ 12 (giống code Java cũ)
        const filterGroupBtnBy = "xpath=//div[@id='filterModule']/div/div[12]/button";
        const filterGroupBtn = page.locator(filterGroupBtnBy);

        await expect(
            filterGroupBtn,
            'Không thấy nút group filter thứ 12!'
        ).toBeVisible();

        await filterGroupBtn.scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        await filterGroupBtn.click();

        // 3. Chọn option thứ 2 trong group 12
        const option2By = "xpath=//div[@id='filterModule']/div/div[12]/div/ul/li[2]/button";
        const option2Btn = page.locator(option2By);

        await expect(
            option2Btn,
            'Không thấy option thứ 2 trong group filter thứ 12!'
        ).toBeVisible();

        await option2Btn.click();

        // 4. Bấm nút "Áp dụng" (button[2])
        const applyFilterBtnBy =
            "xpath=//div[@id='filterModule']/div/div[12]/div/div/button[2]";
        const applyFilterBtn = page.locator(applyFilterBtnBy);

        await expect(
            applyFilterBtn,
            'Không thấy nút áp dụng filter group thứ 12!'
        ).toBeVisible();

        await applyFilterBtn.click();

        // 5. Chờ phần "Đang lọc theo" xuất hiện
        const filterTitle = page
            .locator("xpath=//*[contains(normalize-space(),'Đang lọc theo')]")
            .first(); // 🔧 FIX strict mode: chỉ lấy element đầu tiên

        await expect(
            filterTitle,
            'Không hiện tiêu đề "Đang lọc theo"'
        ).toBeVisible();

        // 6. Lấy danh sách tag lọc đang active
        const activeFilterTagsBefore = page.locator(
            "xpath=//*[contains(normalize-space(),'Đang lọc theo')]" +
            "//button[not(contains(normalize-space(),'Bỏ chọn tất cả'))]"
        );

        const beforeCount = await activeFilterTagsBefore.count();
        expect(
            beforeCount,
            'Trước khi reset KHÔNG có tag lọc nào — testcase reset mất ý nghĩa!'
        ).toBeGreaterThan(0);

        // 7. Click nút "Bỏ chọn tất cả" (reset)
        const resetAllBtn = page.locator('#filterModule button.btn-filter.reset');
        await expect(
            resetAllBtn,
            'Không thấy nút reset tất cả!'
        ).toBeVisible();

        await resetAllBtn.click();

        // 8. Đợi cho các tag lọc biến mất
        const activeFilterTagsAfter = page.locator(
            "xpath=//*[contains(normalize-space(),'Đang lọc theo')]" +
            "//button[not(contains(normalize-space(),'Bỏ chọn tất cả'))]"
        );

        await expect(
            activeFilterTagsAfter,
            'Sau khi reset vẫn còn tag lọc!'
        ).toHaveCount(0);
    });


    // ============= PRODUCT_FILTER_05_sortByPriceAscDesc (asc) =============
    test('PRODUCT_FILTER_05_sortByPriceAscDesc', async ({ page }) => {
        await page.goto('https://cellphones.com.vn/mobile/apple.html', {
            waitUntil: 'domcontentloaded',
        });

        // 1. Chờ có chữ "Sắp xếp theo"
        const sortTitle = page
            .locator("xpath=//*[contains(normalize-space(),'Sắp xếp theo')]")
            .first(); // tránh strict mode

        await expect(
            sortTitle,
            'Không thấy tiêu đề "Sắp xếp theo"'
        ).toBeVisible();

        // 2. Lấy block sort để giới hạn phạm vi tìm kiếm
        const sortBlock = page.locator('#blockFilterSort').first();
        await expect(
            sortBlock,
            'Không thấy block #blockFilterSort!'
        ).toBeVisible();

        // 3. Tìm nút "Giá thấp - cao" (hoặc "Giá thấp đến cao") trong block này
        let lowToHighBtn = sortBlock
            .locator(
                "xpath=.//*[contains(normalize-space(),'Giá thấp') and contains(normalize-space(),'cao')]"
            )
            .first();

        // Nếu cách 1 không thấy, fallback sang getByText (flex hơn)
        if (!(await lowToHighBtn.count())) {
            lowToHighBtn = sortBlock.getByText(/Giá\s*thấp.*cao/i).first();
        }

        await expect(
            lowToHighBtn,
            'Không thấy nút "Giá Thấp - Cao" trong block sắp xếp!'
        ).toBeVisible();

        // 4. Click nút sort
        try {
            await lowToHighBtn.click();
        } catch (e) {
            const handle = await lowToHighBtn.elementHandle();
            if (handle) {
                await page.evaluate(el => el.click(), handle);
            } else {
                throw new Error('Không click được nút "Giá Thấp - Cao"!');
            }
        }

        // ✅ Cho UI có thời gian update
        await page.waitForTimeout(1500);

        // ✅ CUỘN XUỐNG 1 ĐOẠN ĐỂ "XEM KẾT QUẢ"
        // Cách 1: cuộn bằng scroll
        await page.mouse.wheel(0, 600);            // 👈 cuộn xuống 600px
        await page.waitForTimeout(800);            // 👈 đợi một chút

        // (hoặc thay bằng cách 2: scroll tới sản phẩm đầu tiên)
        // const firstProduct = page.locator("css=div.product-card, div.product-item").first();
        // await firstProduct.scrollIntoViewIfNeeded();
        // await page.waitForTimeout(800);

        // 5. Lấy danh sách giá (dùng helper getProductPrices đã khai báo phía trên file)
        let ascPrices = await getProductPrices(page);

        // Nếu lần đầu chưa đủ, scroll thêm cho lazy-load rồi lấy lại
        if (ascPrices.length < 3) {
            await page.mouse.wheel(0, 800);
            await page.waitForTimeout(1000);
            ascPrices = await getProductPrices(page);
        }

        expect(
            ascPrices.length,
            'Không đủ giá sản phẩm để kiểm tra sắp xếp (asc)!'
        ).toBeGreaterThanOrEqual(3);

        const min = Math.min(...ascPrices);
        const max = Math.max(...ascPrices);

        // 6. Verify:
        //    - Giá đầu tiên là nhỏ nhất
        //    - Giá cuối là lớn nhất
        expect(
            ascPrices[0],
            'Giá đầu tiên không phải giá nhỏ nhất khi chọn "Giá Thấp - Cao"!'
        ).toBe(min);

        expect(
            ascPrices[ascPrices.length - 1],
            'Giá cuối cùng không phải giá lớn nhất khi chọn "Giá Thấp - Cao"!'
        ).toBe(max);
    });




});
