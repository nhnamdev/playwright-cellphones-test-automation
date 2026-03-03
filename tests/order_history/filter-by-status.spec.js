/**
 * Test cases cho chức năng lọc đơn hàng theo trạng thái
 * Chuyển đổi từ: script16
 * Chức năng: Tra cứu lịch sử đơn hàng - Lọc theo trạng thái
 *  * Phan Văn Phát - 22130206
 */

const { test, expect } = require('@playwright/test');
const { login } = require('../../helpers/auth');
const { navigateToOrderHistory, filterOrdersByStatus, getOrderCount } = require('../../helpers/order-history');
const testData = require('../../data/test-data.json');

test.describe('Order History - Filter by Status', () => {
  
  test.beforeEach(async ({ page }) => {
    // Đăng nhập trước mỗi test
    const { phone, password } = testData.validUser;
    await login(page, phone, password);
    
    // Điều hướng đến trang lịch sử đơn hàng
    await navigateToOrderHistory(page);
  });

  test('OH-FILTER-04: Lọc đơn hàng theo các trạng thái khác nhau', async ({ page }) => {
    // Các trạng thái có thể có: Tất cả, Chờ xác nhận, Đang xử lý, Đang giao, Hoàn thành, Đã hủy
    const statusIndexes = [2, 3, 4, 5]; // Bỏ qua index 1 (Tất cả)
    
    for (const statusIndex of statusIndexes) {
      console.log(`\n🔖 Đang kiểm tra trạng thái index ${statusIndex}...`);
      
      // Click vào trạng thái
      const filtered = await filterOrdersByStatus(page, statusIndex);
      expect(filtered).toBe(true);
      
      // Đợi kết quả lọc
      await page.waitForTimeout(2000);
    }
    
    console.log('\n✅ Test PASSED: Lọc đơn hàng theo trạng thái thành công');
  });
});
