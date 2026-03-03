/**
 * Helper functions cho chức năng áp dụng mã giảm giá
 */

/**
 * Áp dụng mã giảm giá
 * @param {Page} page - Playwright page object
 * @param {string} discountCode - Mã giảm giá cần áp dụng
 * @returns {Promise<Object>} - Kết quả áp dụng mã giảm giá {success: boolean, message: string}
 */
async function applyDiscountCode(page, discountCode) {
  console.log(`🎫 Áp dụng mã giảm giá: ${discountCode}`);
  
  try {
    // Tìm ô nhập mã giảm giá
    const couponSelectors = [
      'input[placeholder*="mã"]',
      'input[placeholder*="giảm giá"]',
      'input[name*="coupon"]',
      'input[name*="discount"]',
      '.promotion-code input',
      '.voucher-input',
      '#discount-code',
      '#coupon-code'
    ];
    
    let couponInput = null;
    for (const selector of couponSelectors) {
      try {
        const input = await page.$(selector);
        if (input && await input.isVisible()) {
          couponInput = input;
          console.log(`  ✓ Tìm thấy ô nhập mã: ${selector}`);
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    if (!couponInput) {
      console.log('  ⚠️ Không tìm thấy ô nhập mã giảm giá');
      return { success: false, message: 'Không tìm thấy ô nhập mã giảm giá' };
    }
    
    // Xóa nội dung cũ và nhập mã mới
    await couponInput.fill('');
    await page.waitForTimeout(500);
    await couponInput.fill(discountCode);
    console.log(`  ✓ Đã nhập mã: ${discountCode}`);
    await page.waitForTimeout(1000);
    
    // Click nút áp dụng
    const applyButtons = [
      'button:has-text("Áp dụng")',
      'button:has-text("Sử dụng")',
      'button:has-text("Apply")',
      '.btn-apply-coupon',
      '.apply-discount'
    ];
    
    let applied = false;
    for (const buttonSelector of applyButtons) {
      try {
        await page.click(buttonSelector, { timeout: 2000 });
        console.log(`  ✓ Đã click nút áp dụng`);
        applied = true;
        break;
      } catch (e) {
        continue;
      }
    }
    
    if (!applied) {
      console.log('  ⚠️ Không tìm thấy nút áp dụng');
      return { success: false, message: 'Không tìm thấy nút áp dụng' };
    }
    
    await page.waitForTimeout(2000);
    
    // Kiểm tra thông báo kết quả
    const result = await getDiscountNotification(page);
    return result;
    
  } catch (error) {
    console.log(`  ❌ Lỗi khi áp dụng mã: ${error.message}`);
    return { success: false, message: error.message };
  }
}

/**
 * Lấy thông báo sau khi áp dụng mã giảm giá
 * @param {Page} page - Playwright page object
 * @returns {Promise<Object>} - Kết quả {success: boolean, message: string}
 */
async function getDiscountNotification(page) {
  try {
    // Các selector có thể chứa thông báo
    const notificationSelectors = [
      '.notification',
      '.message',
      '.alert',
      '.toast',
      '.snackbar',
      '.error-message',
      '.success-message',
      '[class*="notification"]',
      '[class*="message"]',
      '[class*="alert"]'
    ];
    
    for (const selector of notificationSelectors) {
      try {
        const notification = await page.$(selector);
        if (notification && await notification.isVisible()) {
          const text = await notification.textContent();
          const cleanText = text.trim();
          console.log(`  📢 Thông báo: ${cleanText}`);
          
          // Kiểm tra nội dung thông báo
          const successKeywords = ['thành công', 'đã áp dụng', 'success', 'applied'];
          const errorKeywords = ['không hợp lệ', 'invalid', 'hết hạn', 'expired', 'không tồn tại', 'not found'];
          
          const isSuccess = successKeywords.some(keyword => 
            cleanText.toLowerCase().includes(keyword)
          );
          
          const isError = errorKeywords.some(keyword => 
            cleanText.toLowerCase().includes(keyword)
          );
          
          if (isSuccess) {
            return { success: true, message: cleanText };
          } else if (isError) {
            return { success: false, message: cleanText };
          }
          
          // Nếu không xác định được, trả về message
          return { success: null, message: cleanText };
        }
      } catch (e) {
        continue;
      }
    }
    
    // Không tìm thấy thông báo
    console.log('  ℹ️ Không tìm thấy thông báo');
    return { success: null, message: 'Không có thông báo' };
    
  } catch (error) {
    return { success: null, message: error.message };
  }
}

/**
 * Kiểm tra xem có ô nhập mã giảm giá không
 * @param {Page} page - Playwright page object
 * @returns {Promise<boolean>}
 */
async function hasDiscountCodeInput(page) {
  const couponSelectors = [
    'input[placeholder*="mã"]',
    'input[placeholder*="giảm giá"]',
    'input[name*="coupon"]',
    '.promotion-code input',
    '.voucher-input'
  ];
  
  for (const selector of couponSelectors) {
    try {
      const input = await page.$(selector);
      if (input && await input.isVisible()) {
        return true;
      }
    } catch (e) {
      continue;
    }
  }
  
  return false;
}

/**
 * Xóa mã giảm giá đã áp dụng
 * @param {Page} page - Playwright page object
 * @returns {Promise<boolean>}
 */
async function removeDiscountCode(page) {
  console.log('🗑️ Xóa mã giảm giá...');
  
  try {
    const removeButtons = [
      'button:has-text("Xóa")',
      'button:has-text("Remove")',
      '.btn-remove-coupon',
      '.remove-discount',
      '[class*="remove"]'
    ];
    
    for (const buttonSelector of removeButtons) {
      try {
        const button = await page.$(buttonSelector);
        if (button && await button.isVisible()) {
          await button.click();
          console.log('  ✓ Đã xóa mã giảm giá');
          await page.waitForTimeout(1000);
          return true;
        }
      } catch (e) {
        continue;
      }
    }
    
    console.log('  ℹ️ Không tìm thấy nút xóa mã');
    return false;
    
  } catch (error) {
    console.log(`  ❌ Lỗi khi xóa mã: ${error.message}`);
    return false;
  }
}

module.exports = {
  applyDiscountCode,
  getDiscountNotification,
  hasDiscountCodeInput,
  removeDiscountCode
};
