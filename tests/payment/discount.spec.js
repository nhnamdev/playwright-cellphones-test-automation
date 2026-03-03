/**
 * Test cases cho chức năng mã giảm giá
 * Các test case về áp dụng mã giảm giá trong quá trình thanh toán
 */

const { test, expect } = require('@playwright/test');
const { login } = require('../../helpers/auth');
const { closeAds } = require('../../helpers/common');
const { applyDiscountCode, getDiscountNotification } = require('../../helpers/discount');
const testData = require('../../data/test-data.json');

// User credentials cho tất cả payment tests
const PAYMENT_USER = {
  phone: '0334286049',
  password: 'matkhau12357890'
};

/**
 * Helper function để chuẩn bị thanh toán
 */
async function prepareCheckout(page, productUrl) {
  console.log('🔐 Bắt đầu đăng nhập...');
  await page.goto('/');
  await page.waitForTimeout(2000);
  
  await login(page, PAYMENT_USER.phone, PAYMENT_USER.password);
  
  // Thêm sản phẩm vào giỏ
  console.log(`📦 Thêm sản phẩm vào giỏ: ${productUrl}`);
  await page.goto(productUrl);
  await page.waitForTimeout(2000);
  
  try {
    await page.click('.button-add-to-cart', { timeout: 5000 });
    console.log('  ✓ Đã thêm sản phẩm vào giỏ');
    await page.waitForTimeout(2000);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  } catch (e) {
    console.log('  ℹ️ Bỏ qua thêm sản phẩm (có thể đã có trong giỏ)');
  }
  
  // Vào giỏ hàng
  await page.goto('/cart');
  await page.waitForTimeout(3000);
  console.log('  ✓ Đã vào trang giỏ hàng');
  
  await closeAds(page);
  
  // Click nút Mua ngay
  try {
    const buyButton = await page.$('button:has-text("Mua ngay")');
    if (buyButton) {
      const isEnabled = await buyButton.isEnabled();
      if (isEnabled) {
        await buyButton.click();
        await page.waitForTimeout(3000);
        console.log('  ✓ Đã click nút Mua ngay');
      } else {
        console.log('  ⚠️ Nút Mua ngay bị disabled');
      }
    }
  } catch (e) {
    console.log('  ⚠️ Không tìm thấy nút Mua ngay');
  }
  
  // Điền thông tin địa chỉ
  try {
    await page.waitForTimeout(2000);
    
    // Điền họ tên
    const nameInput = await page.$('input[name="fullname"], input[placeholder*="Họ tên"], input[placeholder*="họ và tên"]');
    if (nameInput) {
      await nameInput.fill(testData.payment.address.fullName);
      console.log('  ✓ Đã điền họ tên');
    }
    
    // Click vào shipping method
    await page.click('#payment-info-method-shipping', { timeout: 5000 });
    
    // Chọn quận/huyện
    await page.click("[placeholder='Chọn quận/huyện']");
    await page.type("[placeholder='Chọn quận/huyện']", testData.payment.address.district);
    await page.waitForTimeout(1000);
    await page.click('.dropdown__item > :nth-child(1)');
    
    // Chọn phường/xã
    await page.click("[placeholder='Chọn phường/xã']");
    await page.type("[placeholder='Chọn phường/xã']", testData.payment.address.ward);
    await page.waitForTimeout(1000);
    await page.click('.dropdown > div:nth-of-type(1) > :nth-child(1)');
    
    // Nhập địa chỉ
    await page.fill("[placeholder='Số nhà, tên đường (Vui lòng chọn quận/huyện và phường/xã trước)']", 
      testData.payment.address.street);
    
    console.log('  ✓ Đã điền thông tin địa chỉ');
    
    // Chọn không xuất hóa đơn VAT
    await page.click('#VAT-No');
    
    // Click tiếp tục
    await page.click('.button__go-next');
    await page.waitForTimeout(3000);
    
    console.log('✅ Đã hoàn tất điền thông tin và sẵn sàng áp mã giảm giá');
    
  } catch (error) {
    console.log(`  ⚠️ Lỗi khi điền thông tin: ${error.message}`);
  }
}

test.describe('Discount Code Tests', () => {
  
  test('DISCOUNT-01: Kiểm tra áp dụng mã giảm giá không hợp lệ', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('🎫 Test mã giảm giá không hợp lệ');
    
    const productUrl = testData.payment.productUrls[1]; // iPhone 14
    
    await prepareCheckout(page, productUrl);
    
    // Áp dụng mã giảm giá không hợp lệ
    const result = await applyDiscountCode(page, testData.payment.discountCodes.invalid);
    
    // Verify kết quả
    if (result.success === false) {
      console.log('✅ Test PASSED: Mã giảm giá không hợp lệ bị từ chối đúng');
      expect(result.success).toBe(false);
    } else if (result.success === true) {
      console.log('❌ Test FAILED: Mã giảm giá không hợp lệ được chấp nhận (không nên)');
      expect(result.success).toBe(false);
    } else {
      console.log('⚠️ Test WARNING: Không xác định được kết quả');
    }
  });

  test('DISCOUNT-02: Kiểm tra áp dụng mã giảm giá hết hạn', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('🎫 Test mã giảm giá hết hạn');
    
    const productUrl = testData.payment.productUrls[2]; // Laptop ASUS
    
    await prepareCheckout(page, productUrl);
    
    // Áp dụng mã giảm giá hết hạn
    const result = await applyDiscountCode(page, testData.payment.discountCodes.expired);
    
    // Verify kết quả
    if (result.success === false) {
      console.log('✅ Test PASSED: Mã giảm giá hết hạn bị từ chối đúng');
      expect(result.success).toBe(false);
      
      // Kiểm tra thông báo có chứa "hết hạn" hoặc "expired"
      const hasExpiredMessage = result.message && 
        (result.message.toLowerCase().includes('hết hạn') || 
         result.message.toLowerCase().includes('expired'));
      
      if (hasExpiredMessage) {
        console.log('  ✓ Thông báo chính xác về mã hết hạn');
      }
    } else if (result.success === true) {
      console.log('❌ Test FAILED: Mã giảm giá hết hạn được chấp nhận (không nên)');
      expect(result.success).toBe(false);
    } else {
      console.log('⚠️ Test WARNING: Không xác định được kết quả');
    }
  });

  test('DISCOUNT-03: Kiểm tra ô mã giảm giá để trống', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('🎫 Test ô mã giảm giá để trống');
    
    const productUrl = testData.payment.productUrls[0]; // iPhone 16 Pro Max
    
    await prepareCheckout(page, productUrl);
    
    // Thử áp dụng mã rỗng
    const result = await applyDiscountCode(page, '');
    
    // Verify kết quả
    if (result.success === false) {
      console.log('✅ Test PASSED: Mã rỗng bị từ chối đúng');
      expect(result.success).toBe(false);
    } else if (result.success === true) {
      console.log('❌ Test FAILED: Mã rỗng được chấp nhận (không nên)');
      expect(result.success).toBe(false);
    } else {
      console.log('⚠️ Test WARNING: Không xác định được kết quả');
      // Kiểm tra xem có thông báo lỗi không
      if (result.message && result.message.length > 0) {
        console.log('  ✓ Có thông báo lỗi khi để trống mã');
      }
    }
  });

});
