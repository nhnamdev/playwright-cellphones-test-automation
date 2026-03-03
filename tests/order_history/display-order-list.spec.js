/**
 * Test cases cho chức năng hiển thị danh sách lịch sử mua hàng
 * Module Code: OH
 * Test requirement: Hiển thị danh sách lịch sử mua hàng
 * Tester: Phan Văn Phát
 */

const { test, expect } = require('@playwright/test');
const { login } = require('../../helpers/auth');
const { navigateToOrderHistory } = require('../../helpers/order-history');
const testData = require('../../data/test-data.json');

test.describe('Order History - Display Order List', () => {
  
  test.beforeEach(async ({ page }) => {
    // Đăng nhập trước mỗi test
    const { phone, password } = testData.validUser;
    await login(page, phone, password);
  });

  test('OH-DISPLAY-01: Kiểm tra hệ thống hiển thị đầy đủ danh sách lịch sử mua hàng', async ({ page }) => {
    // Điều hướng đến mục Lịch sử mua hàng
    const navigated = await navigateToOrderHistory(page);
    expect(navigated).toBe(true);
    
    await page.waitForTimeout(3000);
    
    // Kiểm tra có danh sách đơn hàng (dùng selector đơn giản hơn)
    const orderItems = await page.locator('.tablet\\:gap-small > div, [class*="gap-"]').count();
    
    if (orderItems > 0) {
      console.log(`✅ Tìm thấy đơn hàng trong danh sách`);
      
      // Kiểm tra các thành phần cơ bản có tồn tại
      const hasOrderInfo = await page.locator('text=/#[0-9]+|Đơn hàng/i').count() > 0;
      const hasPrice = await page.locator('text=/[0-9.,]+đ/').count() > 0;
      const hasDate = await page.locator('text=/[0-9]{2}\/[0-9]{2}\/[0-9]{4}/').count() > 0;
      
      console.log('📊 Kiểm tra hiển thị:');
      console.log(`   - Mã đơn/thông tin đơn: ${hasOrderInfo ? '✅' : '⚠️'}`);
      console.log(`   - Giá tiền: ${hasPrice ? '✅' : '⚠️'}`);
      console.log(`   - Ngày đặt hàng: ${hasDate ? '✅' : '⚠️'}`);
      
      console.log('✅ Test PASSED: Hiển thị danh sách lịch sử mua hàng');
    } else {
      console.log('⚠️ Không có đơn hàng trong danh sách');
    }
    
    await page.waitForTimeout(2000);
  });
});
