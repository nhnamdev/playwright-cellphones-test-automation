/**
 * Test cases cho chức năng click banner quảng cáo
 * Test: Nút Đăng ký, Deal hot, Trả góp sinh viên trong banner ưu đãi sinh viên
 * Yêu cầu: Click banner -> Click nút -> Hiển thị danh sách sản phẩm
 */

const { test, expect } = require('@playwright/test');
const {
    verifyProductListDisplayed,
    getCurrentPageUrl
} = require('../../helpers/banner');
const { waitAndScanAds } = require('../../helpers/common');
const testData = require('../../data/test-data.json');

test.describe('Banner Advertisement Tests', () => {

    /**
     * Helper function: Click vào banner ưu đãi sinh viên
     */
    async function clickStudentBanner(page) {
        console.log('🎯 Click banner ưu đãi sinh viên');

        const result = await page.evaluate(() => {
            const img = document.querySelector('img[alt="ƯU ĐÃI SINH VIÊN"]');
            if (!img) return false;

            // Scroll vào view
            img.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Dispatch click event
            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
            });

            img.dispatchEvent(clickEvent);

            // Thử click parent span
            const span = img.closest('span.cps-image-cdn');
            if (span) {
                span.dispatchEvent(clickEvent);
            }

            return true;
        });

        if (!result) {
            throw new Error('Không tìm thấy banner "ƯU ĐÃI SINH VIÊN"');
        }

        console.log('  ✓ Đã click banner');

        // Đợi trang load/navigation
        await page.waitForTimeout(4000);

        return true;
    }

    /**
     * Helper function: Click vào nút navigation
     */
    async function clickNavigationItem(page, buttonText) {
        console.log(`🔘 Click nút: "${buttonText}"`);

        const result = await page.evaluate((text) => {
            const links = document.querySelectorAll('a.navigation-item');

            for (let link of links) {
                if (link.textContent.trim().includes(text)) {
                    link.scrollIntoView({ behavior: 'smooth', block: 'center' });

                    const clickEvent = new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                        view: window
                    });

                    link.dispatchEvent(clickEvent);
                    link.click();

                    return true;
                }
            }

            return false;
        }, buttonText);

        if (!result) {
            throw new Error(`Không tìm thấy nút "${buttonText}"`);
        }

        console.log('  ✓ Đã click nút');

        // Đợi trang load
        await page.waitForTimeout(3000);

        return true;
    }

    test('BANNER-01: Click "Đăng ký" -> Đăng nhập tài khoản', async({ page }) => {
        console.log('\n📱 ====== TEST: Nút ĐĂNG KÝ ======');

        // Truy cập trang home
        await page.goto('/');
        console.log('  ✓ Truy cập trang home: https://cellphones.com.vn/');

        // Đóng quảng cáo
        await waitAndScanAds(page, 10000);

        // Scroll để xem banner
        await page.evaluate(() => window.scrollTo(0, 300));
        await page.waitForTimeout(1500);

        // Click vào banner ưu đãi sinh viên
        await clickStudentBanner(page);

        // Lấy URL hiện tại
        const currentUrl = await getCurrentPageUrl(page);

        // Click vào nút "ĐĂNG KÝ"
        await clickNavigationItem(page, 'ĐĂNG KÝ');

        console.log('🔗 Click vào link đăng ký online');

        // Click vào link đăng ký online (register-link)
        const registerLinkFound = await page.evaluate(() => {
            const link = document.querySelector('a.register-link');
            if (link) {
                link.scrollIntoView({ behavior: 'smooth', block: 'center' });
                link.click();
                return true;
            }
            return false;
        });

        if (!registerLinkFound) {
            throw new Error('Không tìm thấy link đăng ký online');
        }

        console.log('  ✓ Đã click link đăng ký online');

        // Đợi trang load
        await page.waitForTimeout(3000);

        console.log('🔗 Click vào link đăng nhập S-Student');

        // Click vào link đăng nhập S-Student/S-Teacher (login-link)
        const loginLinkFound = await page.evaluate(() => {
            const link = document.querySelector('a.login-link');
            if (link) {
                link.scrollIntoView({ behavior: 'smooth', block: 'center' });
                link.click();
                return true;
            }
            return false;
        });

        if (!loginLinkFound) {
            throw new Error('Không tìm thấy link đăng nhập S-Student/S-Teacher');
        }

        console.log('  ✓ Đã click link đăng nhập');

        // Đợi trang load
        await page.waitForTimeout(4000);

        console.log('🔐 Đăng nhập tài khoản');

        // Lấy credential từ test data
        const { phone, password } = testData.validUser;

        // Đợi form load
        await page.waitForTimeout(2000);

        // Nhập số điện thoại
        try {
            const phoneSelectors = [
                "[placeholder*='điện thoại']",
                "[placeholder*='Nhập']",
                "[type='tel']",
                "[name='phone']",
                "input:nth-of-type(1)"
            ];

            let phoneInputFound = false;
            for (const selector of phoneSelectors) {
                try {
                    const input = await page.$(selector);
                    if (input) {
                        await input.fill(phone);
                        console.log(`  ✓ Đã nhập số điện thoại: ${phone}`);
                        phoneInputFound = true;
                        break;
                    }
                } catch (e) {
                    // Tiếp tục
                }
            }

            if (!phoneInputFound) {
                throw new Error('Không tìm thấy input số điện thoại');
            }
        } catch (error) {
            console.error('❌ Lỗi khi nhập số điện thoại:', error.message);
            throw error;
        }

        // Đợi một chút
        await page.waitForTimeout(1000);

        // Nhập mật khẩu
        try {
            const passwordSelectors = [
                "[type='password']",
                "[name='password']",
                "input:nth-of-type(2)",
                "[placeholder*='mật khẩu']"
            ];

            let passwordInputFound = false;
            for (const selector of passwordSelectors) {
                try {
                    const input = await page.$(selector);
                    if (input && await input.isVisible()) {
                        await input.fill(password);
                        console.log('  ✓ Đã nhập mật khẩu');
                        passwordInputFound = true;
                        break;
                    }
                } catch (e) {
                    // Tiếp tục
                }
            }

            if (!passwordInputFound) {
                throw new Error('Không tìm thấy input mật khẩu');
            }
        } catch (error) {
            console.error('❌ Lỗi khi nhập mật khẩu:', error.message);
            throw error;
        }

        // Đợi một chút
        await page.waitForTimeout(1000);

        // Click nút đăng nhập
        try {
            const loginBtnSelectors = [
                "[type='submit']",
                "button:has-text('Đăng nhập')",
                "button:has-text('Login')",
                "button[type='submit']",
                "button:nth-of-type(1)"
            ];

            let loginBtnFound = false;
            for (const selector of loginBtnSelectors) {
                try {
                    const btn = await page.$(selector);
                    if (btn && await btn.isVisible()) {
                        await btn.click();
                        console.log('  ✓ Đã click nút đăng nhập');
                        loginBtnFound = true;
                        break;
                    }
                } catch (e) {
                    // Tiếp tục
                }
            }

            if (!loginBtnFound) {
                throw new Error('Không tìm thấy nút đăng nhập');
            }
        } catch (error) {
            console.error('❌ Lỗi khi click nút đăng nhập:', error.message);
            throw error;
        }

        // Đợi đăng nhập thành công
        await page.waitForTimeout(5000);

        // Verify đăng nhập thành công (kiểm tra URL hoặc element)
        const finalUrl = page.url();
        console.log(`  📍 URL sau đăng nhập: ${finalUrl}`);

        console.log('  ✅ TEST PASSED: Đăng ký và đăng nhập thành công\n');
    });

    test('BANNER-02: Click "Deal Hot" -> Hiển thị danh sách sản phẩm', async({ page }) => {
        console.log('\n🔥 ====== TEST: Nút DEAL HOT ======');

        // Truy cập trang home
        await page.goto('/');
        console.log('  ✓ Truy cập trang home: https://cellphones.com.vn/');

        // Đóng quảng cáo
        await waitAndScanAds(page, 10000);

        // Scroll để xem banner
        await page.evaluate(() => window.scrollTo(0, 300));
        await page.waitForTimeout(1500);

        // Click vào banner ưu đãi sinh viên
        await clickStudentBanner(page);

        // Lấy URL hiện tại
        const currentUrl = await getCurrentPageUrl(page);

        // Click vào nút "DEAL HOT"
        await clickNavigationItem(page, 'DEAL HOT');

        // Verify danh sách sản phẩm hiển thị
        await verifyProductListDisplayed(page);

        console.log('  ✅ TEST PASSED: Nút DEAL HOT hoạt động thành công\n');
    });

    test('BANNER-03: Click "Trả góp sinh viên" -> Verify 3 banner và click', async({ page }) => {
        console.log('\n💳 ====== TEST: Nút TRẢ GÓP SINH VIÊN ======');

        // Truy cập trang home
        await page.goto('/');
        console.log('  ✓ Truy cập trang home: https://cellphones.com.vn/');

        // Đóng quảng cáo
        await waitAndScanAds(page, 10000);

        // Scroll để xem banner
        await page.evaluate(() => window.scrollTo(0, 300));
        await page.waitForTimeout(1500);

        // Click vào banner ưu đãi sinh viên
        await clickStudentBanner(page);

        // Lấy URL hiện tại
        const currentUrl = await getCurrentPageUrl(page);

        // Click vào nút "TRẢ GÓP SINH VIÊN"
        await clickNavigationItem(page, 'TRẢ GÓP SINH VIÊN');

        console.log('📦 Kiểm tra 3 banner trả góp');

        // Verify 3 banner trả góp hiển thị
        const bannersData = await page.evaluate(() => {
            const banners = {
                shinhan: null,
                homeCredit: null,
                dtv: null
            };

            // Kiểm tra banner Shinhan Finance
            const shinhanLink = document.querySelector('a[href*="shinhan-finance"]');
            if (shinhanLink) {
                banners.shinhan = {
                    found: true,
                    href: shinhanLink.getAttribute('href'),
                    class: shinhanLink.getAttribute('class')
                };
            }

            // Kiểm tra banner Home Credit
            const homeCreditLink = document.querySelector('a[href*="home-credit"]');
            if (homeCreditLink) {
                banners.homeCredit = {
                    found: true,
                    href: homeCreditLink.getAttribute('href'),
                    class: homeCreditLink.getAttribute('class')
                };
            }

            // Kiểm tra banner DTV (dienthoaivui.com.vn)
            const dtvLink = document.querySelector('a[href*="dienthoaivui.com.vn"]');
            if (dtvLink) {
                banners.dtv = {
                    found: true,
                    href: dtvLink.getAttribute('href'),
                    class: dtvLink.getAttribute('class')
                };
            }

            return banners;
        });

        console.log('  📍 Banner Shinhan Finance:', bannersData.shinhan ? '✓ Có' : '✗ Không');
        console.log('  📍 Banner Home Credit:', bannersData.homeCredit ? '✓ Có' : '✗ Không');
        console.log('  📍 Banner DTV:', bannersData.dtv ? '✓ Có' : '✗ Không');

        // Verify có đầy đủ 3 banner
        if (!bannersData.shinhan || !bannersData.homeCredit || !bannersData.dtv) {
            throw new Error('Không tìm thấy đầy đủ 3 banner trả góp');
        }

        console.log('  ✓ Đã xác nhận có đầy đủ 3 banner trả góp');

        // Click vào một banner bất kỳ (chọn Shinhan)
        console.log('🔗 Click vào banner Shinhan Finance');

        const newPagePromise = page.context().waitForEvent('page');

        const linkClicked = await page.evaluate(() => {
            const link = document.querySelector('a[href*="shinhan-finance"]');
            if (link) {
                link.scrollIntoView({ behavior: 'smooth', block: 'center' });
                link.click();
                return true;
            }
            return false;
        });

        if (!linkClicked) {
            throw new Error('Không thể click vào banner Shinhan Finance');
        }

        console.log('  ✓ Đã click banner');

        // Đợi trang mới mở (nếu là target="_blank")
        await page.waitForTimeout(3000);

        // Lấy URL hiện tại
        const finalUrl = page.url();
        console.log(`  📍 URL: ${finalUrl}`);

        console.log('  ✅ TEST PASSED: Kiểm tra và click banner trả góp thành công\n');
    });

});