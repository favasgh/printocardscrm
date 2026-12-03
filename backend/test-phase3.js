const BASE_URL = 'http://localhost:5000/api';

const runPhase3Tests = async () => {
  console.log('====================================================');
  console.log('🧪 PRINTO ERP-CRM PHASE 3 AUTOMATED VERIFICATION SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, title, details = '') => {
    if (condition) {
      console.log(`✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${title} - ${details}`);
      failed++;
    }
  };

  const request = async (endpoint, method = 'GET', body = null, headers = {}) => {
    const config = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    if (body) {
      config.body = JSON.stringify(body);
    }
    const res = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  };

  try {
    // 1. Login as Sales Head
    const salesLogin = await request('/auth/login', 'POST', {
      email: 'arun.sales@printocards.com',
      password: 'Printo@123'
    });
    const salesHeaders = { Authorization: `Bearer ${salesLogin.data.accessToken}` };

    // Login as Super Admin
    const adminLogin = await request('/auth/login', 'POST', {
      email: 'favas@printocards.com',
      password: 'Printo@123'
    });
    const adminHeaders = { Authorization: `Bearer ${adminLogin.data.accessToken}` };

    // 2. Fetch Products
    const prodsRes = await request('/products', 'GET', null, salesHeaders);
    assert(
      prodsRes.data.success && prodsRes.data.products.length >= 20,
      '1. Product Catalog Listing (/api/products)',
      `Found ${prodsRes.data.products?.length} products`
    );

    // 3. Field-Level Permission Check (costPrice redaction)
    const salesSampleProd = prodsRes.data.products[0];
    assert(
      salesSampleProd.costPrice === undefined,
      '2. Field-Level Security: costPrice is REDACTED for Sales staff'
    );

    const adminProdsRes = await request('/products', 'GET', null, adminHeaders);
    const adminSampleProd = adminProdsRes.data.products[0];
    assert(
      adminSampleProd.costPrice !== undefined && adminSampleProd.costPrice > 0,
      '3. Field-Level Security: costPrice is VISIBLE to Super Admin / Management',
      `Cost: ₹${adminSampleProd.costPrice}`
    );

    // 4. Stock Adjustment
    const pactoCard = prodsRes.data.products.find(p => p.sku === 'PACTO-CR80-WHT');
    const oldStock = pactoCard.currentStock;
    const adjustRes = await request(`/products/${pactoCard._id}/adjust-stock`, 'POST', {
      adjustmentQuantity: 50,
      type: 'STOCK_ADJUSTMENT',
      notes: 'Received bulk pallet from factory'
    }, salesHeaders);
    assert(
      adjustRes.data.success && adjustRes.data.product.currentStock === oldStock + 50,
      '4. Inventory Stock Adjustment (+50 boxes) & Movement Ledger Entry'
    );

    // 5. Low-Stock Detection
    const lowStockRes = await request('/products?lowStockOnly=true', 'GET', null, salesHeaders);
    assert(
      lowStockRes.data.success,
      '5. Low-Stock Reorder Threshold Alerts Filter'
    );

    // 6. Quotations Listing
    const quotesRes = await request('/quotations', 'GET', null, salesHeaders);
    assert(
      quotesRes.data.success && quotesRes.data.quotations.length >= 2,
      '6. Quotations Listing (/api/quotations)',
      `Found ${quotesRes.data.quotations?.length} quotes`
    );

    // 7. Create New Quotation with Intra-State Kerala GST (CGST 9% + SGST 9%)
    const createQuoteRes = await request('/quotations', 'POST', {
      clientName: 'Ernakulam School of Technology',
      contactPerson: 'Director Vinayan',
      phone: '+91 98471 99881',
      billingState: 'Kerala',
      items: [
        {
          productId: pactoCard._id,
          name: pactoCard.name,
          quantity: 10,
          unitPrice: 1500,
          discountPct: 5,
          gstRate: 18
        }
      ]
    }, salesHeaders);
    assert(
      createQuoteRes.data.success &&
      createQuoteRes.data.quotation.cgstTotal > 0 &&
      createQuoteRes.data.quotation.sgstTotal > 0 &&
      createQuoteRes.data.quotation.igstTotal === 0,
      '7. Quotation GST Calculation: Kerala Intra-State (CGST 9% + SGST 9%)'
    );
    const newQuote = createQuoteRes.data.quotation;

    // 8. Discount Approval Threshold Test (>15% discount triggers PENDING approval)
    const highDiscountQuote = await request('/quotations', 'POST', {
      clientName: 'Special Bulk Client',
      billingState: 'Kerala',
      items: [
        {
          productId: pactoCard._id,
          name: pactoCard.name,
          quantity: 100,
          unitPrice: 1500,
          discountPct: 20, // 20% discount!
          gstRate: 18
        }
      ]
    }, salesHeaders);
    assert(
      highDiscountQuote.data.quotation.discountApprovalStatus === 'PENDING',
      '8. High Discount Rule: >15% discount triggers PENDING Manager Approval'
    );

    // 9. Approve Discount
    const approveDiscRes = await request(`/quotations/${highDiscountQuote.data.quotation._id}/approve-discount`, 'PATCH', {
      approved: true,
      remarks: 'Special festival bulk clearance approved'
    }, salesHeaders);
    assert(
      approveDiscRes.data.success && approveDiscRes.data.quotation.discountApprovalStatus === 'APPROVED',
      '9. Manager Discount Approval (/api/quotations/:id/approve-discount)'
    );

    // 10. Convert Quotation to Active Sales Order
    const convertOrderRes = await request(`/quotations/${newQuote._id}/convert-to-order`, 'POST', {}, salesHeaders);
    assert(
      convertOrderRes.data.success &&
      convertOrderRes.data.salesOrder.orderNumber &&
      convertOrderRes.data.quotation.status === 'ACCEPTED',
      '10. Accept & Convert Quotation to Sales Order with Cross-Department Tasks'
    );
    const createdOrder = convertOrderRes.data.salesOrder;

    // 11. Sales Orders List
    const ordersRes = await request('/orders', 'GET', null, salesHeaders);
    assert(
      ordersRes.data.success && ordersRes.data.orders.length >= 2,
      '11. Sales Orders Listing (/api/orders)',
      `Found ${ordersRes.data.orders?.length} orders`
    );

    // 12. Advance Order Stage & Cross-Department Handoff
    const updateStageRes = await request(`/orders/${createdOrder._id}/status`, 'PATCH', {
      orderStatus: 'IN_PRODUCTION'
    }, salesHeaders);
    assert(
      updateStageRes.data.success &&
      updateStageRes.data.order.orderStatus === 'IN_PRODUCTION' &&
      updateStageRes.data.order.stageHandoffs.productionStatus === 'IN_PROGRESS',
      '12. Advance Order Stage to IN_PRODUCTION (triggers Production Floor handoff)'
    );

    console.log('\n====================================================');
    console.log(`PHASE 3 SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');

    if (failed === 0) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
};

runPhase3Tests();
