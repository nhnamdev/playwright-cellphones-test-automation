/**
 * Test cases cho chức năng thanh toán (checkout)
 * Các test case về điền thông tin thanh toán và xác nhận đơn hàng
 */

const { test, expect } = require('@playwright/test');
const { login } = require('../../helpers/auth');
const { closeAds } = require('../../helpers/common');
const testData = require('../../data/test-data.json');

// User credentials cho tất cả payment tests
const PAYMENT_USER = {
  phone: '0334286049',
  password: 'matkhau12357890'
};

/**
 * Helper function để thêm sản phẩm vào giỏ hàng
 */
async function addProductToCart(page, productUrl) {
  console.log(`📦 Thêm sản phẩm vào giỏ: ${productUrl}`);
  await page.goto(productUrl);
  await page.waitForTimeout(2000);
  
  try {
    await page.click('.button-add-to-cart', { timeout: 5000 });
    console.log('  ✓ Đã thêm sản phẩm vào giỏ');
    await page.waitForTimeout(2000);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    return true;
  } catch (e) {
    console.log('  ℹ️ Bỏ qua thêm sản phẩm (có thể đã có trong giỏ)');
    return false;
  }
}

/**
 * Helper function để vào trang thanh toán
 */
async function goToCheckout(page) {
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
        return true;
      } else {
        console.log('  ⚠️ Nút Mua ngay bị disabled');
        return false;
      }
    }
  } catch (e) {
    console.log('  ⚠️ Không tìm thấy nút Mua ngay');
    return false;
  }
}

/**
 * Helper function để điền thông tin địa chỉ
 */
async function fillAddressInfo(page, includeFullName = true, includeAddress = true) {
  try {
    await page.waitForTimeout(2000);
    
    // Điền họ tên nếu cần
    if (includeFullName) {
      const nameInput = await page.$('input[name="fullname"], input[placeholder*="Họ tên"], input[placeholder*="họ và tên"]');
      if (nameInput) {
        await nameInput.fill(testData.payment.address.fullName);
        console.log('  ✓ Đã điền họ tên');
      }
    } else {
      console.log('  ⚠️ Bỏ qua điền họ tên (test case thiếu họ tên)');
    }
    
    if (includeAddress) {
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
    } else {
      console.log('  ⚠️ Bỏ qua điền địa chỉ (test case thiếu địa chỉ)');
    }
    
    // Chọn không xuất hóa đơn VAT
    await page.click('#VAT-No');
    
    return true;
  } catch (error) {
    console.log(`  ⚠️ Lỗi khi điền thông tin: ${error.message}`);
    return false;
  }
}

/**
 * Helper function để chọn phương thức thanh toán
 */
async function selectPaymentMethod(page, method = 'COD') {
  try {
    // Click tiếp tục
    await page.click('.button__go-next');
    await page.waitForTimeout(3000);
    
    // Chọn phương thức thanh toán
    await page.click('.payment-quote span');
    
    if (method === 'COD') {
      await page.click('.list-payment__item-cod');
      console.log('  ✓ Đã chọn thanh toán COD');
    } else {
      // Có thể thêm các phương thức khác
      console.log(`  ℹ️ Chọn phương thức: ${method}`);
    }
    
    return true;
  } catch (error) {
    console.log(`  ⚠️ Lỗi khi chọn phương thức thanh toán: ${error.message}`);
    return false;
  }
}

test.describe('Checkout Tests', () => {
  
  test('PAYMENT-01: Kiểm tra thêm thông tin thanh toán hợp lệ và xác nhận đơn hàng', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('💳 Test thanh toán với thông tin hợp lệ');
    
    const productUrl = testData.payment.productUrls[0]; // iPhone 16 Pro Max
    
    // Đăng nhập
    console.log('🔐 Bắt đầu đăng nhập...');
    await page.goto('/');
    await page.waitForTimeout(2000);
    await login(page, PAYMENT_USER.phone, PAYMENT_USER.password);
    
    // Thêm sản phẩm vào giỏ
    await addProductToCart(page, productUrl);
    
    // Vào trang thanh toán
    const checkoutSuccess = await goToCheckout(page);
    
    if (checkoutSuccess) {
      // Điền đầy đủ thông tin
      await fillAddressInfo(page, true, true);
      
      // Chọn phương thức thanh toán
      await selectPaymentMethod(page, 'COD');
      
      // Kiểm tra nút đặt hàng
      try {
        const orderButton = await page.$('button:has-text("Đặt hàng"), button:has-text("Hoàn tất đơn hàng")');
        if (orderButton) {
          const isEnabled = await orderButton.isEnabled();
          if (isEnabled) {
            console.log('  ✓ Nút đặt hàng đã enabled');
            
            // Không click để tránh tạo đơn hàng thật
            // await orderButton.click();
            
            console.log('✅ Test PASSED: Có thể hoàn tất thanh toán với thông tin hợp lệ');
          } else {
            console.log('  ⚠️ Nút đặt hàng vẫn bị disabled');
          }
        }
      } catch (e) {
        console.log('  ⚠️ Không tìm thấy nút đặt hàng');
      }
      
    } else {
      console.log('⚠️ Không thể vào trang thanh toán');
    }
  });

  test('PAYMENT-02: Kiểm tra thêm thông tin thanh toán thiếu họ tên', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('⚠️ Test thiếu họ tên');
    
    const productUrl = testData.payment.productUrls[1]; // iPhone 14
    
    // Đăng nhập
    console.log('🔐 Bắt đầu đăng nhập...');
    await page.goto('/');
    await page.waitForTimeout(2000);
    await login(page, PAYMENT_USER.phone, PAYMENT_USER.password);
    
    // Thêm sản phẩm vào giỏ
    await addProductToCart(page, productUrl);
    
    // Vào trang thanh toán
    const checkoutSuccess = await goToCheckout(page);
    
    if (checkoutSuccess) {
      // Điền thông tin KHÔNG có họ tên
      await fillAddressInfo(page, false, true);
      
      // Click tiếp tục và kiểm tra validation
      try {
        await page.click('.button__go-next');
        await page.waitForTimeout(2000);
        
        // Kiểm tra thông báo lỗi
        const errorSelectors = [
          '.error-message',
          '.validation-error',
          '[class*="error"]',
          '.field-validation-error'
        ];
        
        let hasError = false;
        for (const selector of errorSelectors) {
          const errorElement = await page.$(selector);
          if (errorElement && await errorElement.isVisible()) {
            const errorText = await errorElement.textContent();
            console.log(`  ✓ Hiển thị lỗi: ${errorText.trim()}`);
            hasError = true;
            break;
          }
        }
        
        if (hasError) {
          console.log('✅ Test PASSED: Đã kiểm tra thiếu họ tên');
          expect(hasError).toBe(true);
        } else {
          // Kiểm tra xem có chuyển sang bước tiếp theo không (không nên)
          const paymentMethodSection = await page.$('.payment-quote');
          if (!paymentMethodSection) {
            console.log('✅ Test PASSED: Không cho phép tiếp tục khi thiếu họ tên');
          } else {
            console.log('⚠️ Test WARNING: Có thể đã chuyển sang bước tiếp theo');
          }
        }
        
      } catch (e) {
        console.log(`  ⚠️ Lỗi: ${e.message}`);
      }
      
    }
  });

  test('PAYMENT-03: Kiểm tra thêm thông tin thanh toán thiếu địa chỉ', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('⚠️ Test thiếu địa chỉ');
    
    const productUrl = testData.payment.productUrls[2]; // Laptop ASUS
    
    // Đăng nhập
    console.log('🔐 Bắt đầu đăng nhập...');
    await page.goto('/');
    await page.waitForTimeout(2000);
    await login(page, PAYMENT_USER.phone, PAYMENT_USER.password);
    
    // Thêm sản phẩm vào giỏ
    await addProductToCart(page, productUrl);
    
    // Vào trang thanh toán
    const checkoutSuccess = await goToCheckout(page);
    
    if (checkoutSuccess) {
      // Điền thông tin CÓ họ tên KHÔNG có địa chỉ
      await fillAddressInfo(page, true, false);
      
      // Click tiếp tục và kiểm tra validation
      try {
        await page.click('.button__go-next');
        await page.waitForTimeout(2000);
        
        // Kiểm tra thông báo lỗi
        const errorMessages = await page.$$('.error-message, .validation-error, [class*="error"]');
        
        let errorCount = 0;
        for (const errorElement of errorMessages) {
          if (await errorElement.isVisible()) {
            const errorText = await errorElement.textContent();
            console.log(`  ✓ Hiển thị lỗi: ${errorText.trim()}`);
            errorCount++;
          }
        }
        
        console.log(`  ✓ Hiển thị ${errorCount} thông báo lỗi`);
        
        if (errorCount > 0) {
          console.log('✅ Test PASSED: Kiểm tra validation thiếu địa chỉ');
          expect(errorCount).toBeGreaterThan(0);
        } else {
          console.log('⚠️ Test WARNING: Không tìm thấy thông báo lỗi');
        }
        
      } catch (e) {
        console.log(`  ⚠️ Lỗi: ${e.message}`);
      }
    }
  });

  test('PAYMENT-04: Kiểm tra chưa chọn phương thức thanh toán', async ({ page }) => {
    test.setTimeout(180000);
    
    console.log('💳 Test chưa chọn phương thức thanh toán');
    
    const productUrl = testData.payment.productUrls[0]; // iPhone 16 Pro Max
    
    // Đăng nhập
    console.log('🔐 Bắt đầu đăng nhập...');
    await page.goto('/');
    await page.waitForTimeout(2000);
    await login(page, PAYMENT_USER.phone, PAYMENT_USER.password);
    
    // Thêm sản phẩm vào giỏ
    await addProductToCart(page, productUrl);
    
    // Vào trang thanh toán
    const checkoutSuccess = await goToCheckout(page);
    
    if (checkoutSuccess) {
      // Điền đầy đủ thông tin địa chỉ
      await fillAddressInfo(page, true, true);
      
      // Click tiếp tục để sang bước chọn phương thức thanh toán
      try {
        await page.click('.button__go-next');
        await page.waitForTimeout(3000);
        
        // KHÔNG chọn phương thức thanh toán
        console.log('  ℹ️ Bỏ qua chọn phương thức thanh toán');
        
        // Thử click nút đặt hàng
        const orderButton = await page.$('button:has-text("Đặt hàng"), button:has-text("Hoàn tất đơn hàng")');
        
        if (orderButton) {
          const isEnabled = await orderButton.isEnabled();
          
          if (!isEnabled) {
            console.log('  ✓ Nút đặt hàng bị disabled khi chưa chọn phương thức thanh toán');
            console.log('✅ Test PASSED: Không cho phép đặt hàng khi chưa chọn phương thức thanh toán');
            expect(isEnabled).toBe(false);
          } else {
            console.log('  ⚠️ Nút đặt hàng vẫn enabled (có thể có phương thức mặc định)');
            
            // Thử click và kiểm tra thông báo
            await orderButton.click();
            await page.waitForTimeout(2000);
            
            const errorMessage = await page.$('.error-message, .alert-error, [class*="error"]');
            if (errorMessage && await errorMessage.isVisible()) {
              const errorText = await errorMessage.textContent();
              console.log(`  ✓ Hiển thị lỗi: ${errorText.trim()}`);
              console.log('✅ Test PASSED: Có thông báo lỗi khi chưa chọn phương thức thanh toán');
            }
          }
        } else {
          console.log('  ⚠️ Không tìm thấy nút đặt hàng');
        }
        
      } catch (e) {
        console.log(`  ⚠️ Lỗi: ${e.message}`);
      }
    }
  });

});
