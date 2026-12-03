// Test Suite for Phase 5: Billing, Ledger & Procurement
const BASE_URL = 'http://localhost:5000/api';

async function runPhase5Tests() {
  console.log('🧪 Starting PRINTO ERP-CRM Phase 5 Verification Test Suite...\n');
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`  ✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
    }
  }

  try {
    // 1. Authenticate as Super Admin
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'favas@printocards.com', password: 'Printo@123' })
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.accessToken, 'Super Admin login successful');
    const token = loginData.accessToken;
    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // 2. Invoices List
    const invListRes = await fetch(`${BASE_URL}/accounts/invoices`, { headers: authHeaders });
    const invListData = await invListRes.json();
    assert(invListRes.status === 200 && invListData.invoices.length >= 2, 'Invoices list returns seeded records');

    const firstInv = invListData.invoices[0];
    const invDetailRes = await fetch(`${BASE_URL}/accounts/invoices/${firstInv._id}`, { headers: authHeaders });
    const invDetailData = await invDetailRes.json();
    assert(invDetailRes.status === 200 && invDetailData.invoice._id === firstInv._id, 'Fetch single invoice by ID with payments history');

    // 3. Create New GST Tax Invoice
    const custRes = await fetch(`${BASE_URL}/customers`, { headers: authHeaders });
    const custData = await custRes.json();
    const customer = custData.customers[0];

    const createInvRes = await fetch(`${BASE_URL}/accounts/invoices`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        customerId: customer._id,
        invoiceType: 'TAX_INVOICE',
        stateType: 'INTRA_STATE',
        items: [
          {
            description: 'Custom Lanyards 16mm with Multi-color Sublimation Print',
            hsnCode: '6307',
            quantity: 1000,
            unit: 'PCS',
            unitPrice: 15.0,
            discountPercent: 0,
            gstRate: 18
          }
        ],
        paymentTerms: 'Immediate'
      })
    });
    const createInvData = await createInvRes.json();
    assert(
      createInvRes.status === 201 &&
      createInvData.invoice.grandTotal === 17700 &&
      createInvData.invoice.cgstTotal === 1350 &&
      createInvData.invoice.sgstTotal === 1350,
      'Create GST Tax Invoice with Kerala Intra-State 9% CGST + 9% SGST calculation'
    );

    // 4. Record Payment against newly created invoice
    const newInvoice = createInvData.invoice;
    const payRes = await fetch(`${BASE_URL}/accounts/payments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        customerId: customer._id,
        invoiceId: newInvoice._id,
        amount: 17700,
        paymentMode: 'UPI',
        referenceNumber: 'UPI/9988112244@icici',
        notes: 'Full payment received via UPI QR'
      })
    });
    const payData = await payRes.json();
    assert(payRes.status === 201 && payData.payment.amount === 17700, 'Record payment receipt against invoice');

    // Verify invoice marked PAID
    const verifiedInvRes = await fetch(`${BASE_URL}/accounts/invoices/${newInvoice._id}`, { headers: authHeaders });
    const verifiedInvData = await verifiedInvRes.json();
    assert(
      verifiedInvRes.status === 200 &&
      verifiedInvData.invoice.status === 'PAID' &&
      verifiedInvData.invoice.balanceDue === 0,
      'Invoice status auto-updated to PAID and balanceDue is 0'
    );

    // 5. Aging Report
    const agingRes = await fetch(`${BASE_URL}/accounts/aging`, { headers: authHeaders });
    const agingData = await agingRes.json();
    assert(agingRes.status === 200 && agingData.summary.totalOutstanding >= 0, 'Aging report calculated with aging buckets');

    // 6. Operational Expenses
    const expListRes = await fetch(`${BASE_URL}/accounts/expenses`, { headers: authHeaders });
    const expListData = await expListRes.json();
    assert(expListRes.status === 200 && expListData.expenses.length >= 2, 'Operational expenses list returns seeded records');

    const createExpRes = await fetch(`${BASE_URL}/accounts/expenses`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        category: 'Machine Maintenance',
        amount: 4500,
        gstPaid: 810,
        paymentMode: 'UPI',
        vendorName: 'Kerala Print Engineering Services',
        billInvoiceNumber: 'KPE-2026-90',
        notes: 'Heidelberg & Indigo quarterly roller lubrication'
      })
    });
    const createExpData = await createExpRes.json();
    assert(createExpRes.status === 201 && createExpData.expense.amount === 4500, 'Record department operational expense');

    // 7. Vendors Directory
    const vendorListRes = await fetch(`${BASE_URL}/purchase/vendors`, { headers: authHeaders });
    const vendorListData = await vendorListRes.json();
    assert(vendorListRes.status === 200 && vendorListData.vendors.length >= 3, 'Vendors directory returns seeded vendors');

    const createVendorRes = await fetch(`${BASE_URL}/purchase/vendors`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Zebronics Technologies Barcode Solutions',
        contactPerson: 'Kailash Nathan',
        mobile: '+91 94440 88776',
        email: 'b2b@zebronics-barcodes.in',
        category: 'Machinery & Spares',
        address: { city: 'Chennai', state: 'Tamil Nadu' }
      })
    });
    const createVendorData = await createVendorRes.json();
    assert(createVendorRes.status === 201 && createVendorData.vendor.vendorCode, 'Create new raw material vendor with code');

    // 8. Purchase Orders
    const poListRes = await fetch(`${BASE_URL}/purchase/orders`, { headers: authHeaders });
    const poListData = await poListRes.json();
    assert(poListRes.status === 200 && poListData.purchaseOrders.length >= 2, 'Purchase Orders list returns seeded POs');

    // 9. Goods Received Note (GRN) & Stock Auto-Increment Test
    // Fetch a product stock before GRN
    const prodListRes = await fetch(`${BASE_URL}/products`, { headers: authHeaders });
    const prodListData = await prodListRes.json();
    const targetProduct = prodListData.products[0];
    const initialStock = targetProduct.currentStock;

    // Create a PO for this product
    const vendor = vendorListData.vendors[0];
    const warehouseId = poListData.purchaseOrders[0]?.warehouseId?._id || poListData.purchaseOrders[0]?.warehouseId;
    const createPoRes = await fetch(`${BASE_URL}/purchase/orders`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        vendorId: vendor._id,
        warehouseId: warehouseId,
        items: [
          {
            productId: targetProduct._id,
            productName: targetProduct.name,
            quantity: 50,
            unit: targetProduct.unit || 'BOX',
            unitPrice: 500,
            taxRate: 18
          }
        ]
      })
    });
    const createPoData = await createPoRes.json();
    const createdPo = createPoData.purchaseOrder;

    // Process GRN for this PO
    const grnRes = await fetch(`${BASE_URL}/purchase/orders/${createdPo._id}/grn`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        receivedQuantity: 50,
        vendorBillNumber: 'BILL-NOV-7788',
        remarks: 'Received and verified in store'
      })
    });
    const grnData = await grnRes.json();
    assert(grnRes.status === 200 && grnData.grnNumber, 'Goods Received Note (GRN) generated successfully');

    // Verify product stock was auto-incremented by 50
    const updatedProdRes = await fetch(`${BASE_URL}/products`, { headers: authHeaders });
    const updatedProdData = await updatedProdRes.json();
    const refreshedProduct = updatedProdData.products.find(p => p._id === targetProduct._id);
    assert(
      refreshedProduct.currentStock === initialStock + 50,
      `Inventory stock auto-incremented on GRN receipt (${initialStock} -> ${refreshedProduct.currentStock})`
    );

    console.log(`\n========================================`);
    console.log(`Phase 5 Test Results: ${passed} / ${total} passed`);
    console.log(`========================================\n`);

    if (passed === total) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runPhase5Tests();
