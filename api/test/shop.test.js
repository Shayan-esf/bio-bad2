import test from 'node:test'
import assert from 'node:assert/strict'
import { shopRoutes } from '../modules/shop/routes.js'
import { DEFAULT_SHOP_PRODUCTS } from '../store/shop-seeds.js'

test('shopRoutes: GET /api/shop/products returns enriched product list', async () => {
  const db = {
    shopProducts: JSON.parse(JSON.stringify(DEFAULT_SHOP_PRODUCTS))
  }
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const routes = shopRoutes({
    db,
    json,
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => {}
  })

  const req = { url: '/api/shop/products?category=supplements' }
  const res = {}
  await routes['GET /api/shop/products'](req, res)

  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.ok(Array.isArray(res.body.products))
  assert.ok(res.body.products.length > 0)

  // Verify enrichments (minPrice, offerCount, bestOffer)
  const whey = res.body.products.find(p => p.id === 'prod_whey_gold_2kg')
  assert.ok(whey)
  assert.equal(whey.minPrice, 3800000)
  assert.equal(whey.offerCount, 3)
  assert.equal(whey.bestOffer.coachId, 'c_3')
})

test('shopRoutes: GET /api/shop/products/{id} returns product detail with sorted offers', async () => {
  const db = {
    shopProducts: JSON.parse(JSON.stringify(DEFAULT_SHOP_PRODUCTS))
  }
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const routes = shopRoutes({
    db,
    json,
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => {}
  })

  const req = { productId: 'prod_whey_gold_2kg' }
  const res = {}
  await routes['GET /api/shop/products/{id}'](req, res)

  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.product.id, 'prod_whey_gold_2kg')
  assert.ok(res.body.product.supplementDetails)
  assert.equal(res.body.product.supplementDetails.nutritionFacts.length > 0, true)
  assert.equal(res.body.product.offers[0].price <= res.body.product.offers[1].price, true)
})

test('shopRoutes: Coach adds/updates an offer on a product', async () => {
  const db = {
    shopProducts: JSON.parse(JSON.stringify(DEFAULT_SHOP_PRODUCTS)),
    coaches: [{ id: 'c_99', name: 'مربی جدید', photo: '' }]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const readBody = async () => ({
    price: 3750000,
    originalPrice: 4000000,
    stock: 10,
    deliveryDays: '۱ روزه',
    warranty: 'تضمین اصالت',
    notes: 'تخفیف شاگردان'
  })
  const sessionOf = () => ({
    user: { id: 'c_99', name: 'مربی جدید' }
  })
  const routes = shopRoutes({
    db,
    json,
    readBody,
    sessionOf,
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => { saved = true }
  })

  const req = { productId: 'prod_whey_gold_2kg' }
  const res = {}
  await routes['POST /api/shop/products/{id}/offers'](req, res)

  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.offer.price, 3750000)
  assert.equal(saved, true)

  // Verify new offer becomes best offer (lowest price)
  const product = db.shopProducts.find(p => p.id === 'prod_whey_gold_2kg')
  const activeOffers = product.offers.sort((a, b) => a.price - b.price)
  assert.equal(activeOffers[0].coachId, 'c_99')
})

test('shopRoutes: GET /api/admin/shop/settings returns normalized defaults', async () => {
  const db = { shopProducts: [] }
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const routes = shopRoutes({
    db,
    json,
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => {}
  })

  const res = {}
  await routes['GET /api/admin/shop/settings']({}, res)

  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.settings.commissionPct, 10)
  assert.equal(res.body.settings.lowStockThreshold, 5)
  assert.deepEqual(res.body.settings.categories, [])
})

test('shopRoutes: PUT /api/admin/shop/settings merges, clamps and persists', async () => {
  const db = { shopProducts: [], shopSettings: { commissionPct: 10, supportNote: 'قدیمی' } }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const readBody = async () => ({
    settings: {
      commissionPct: 250,
      defaultShippingCost: '۴۵۰۰۰',
      lowStockThreshold: 8,
      supportNote: '  تسویه هفتگی  ',
      categories: [
        { id: 'vitamins', label: 'ویتامینها' },
        { id: '', label: 'بدون شناسه' }
      ]
    }
  })
  const routes = shopRoutes({
    db,
    json,
    readBody,
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => { saved = true }
  })

  const res = {}
  await routes['PUT /api/admin/shop/settings']({}, res)

  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.settings.commissionPct, 100)
  assert.equal(res.body.settings.defaultShippingCost, 45000)
  assert.equal(res.body.settings.lowStockThreshold, 8)
  assert.equal(res.body.settings.supportNote, 'تسویه هفتگی')
  assert.equal(res.body.settings.categories.length, 2)
  assert.equal(res.body.settings.categories[0].id, 'vitamins')
  assert.equal(res.body.settings.categories[1].id, 'بدون شناسه')
  assert.equal(db.shopSettings.commissionPct, 100)
  assert.equal(saved, true)
})

test('shopRoutes: coach product write keeps specs, tags, images and supplement details', async () => {
  const db = {
    shopProducts: [],
    coaches: [{ id: 'c_7', name: 'مربی تست', photo: '' }],
    shopSettings: {
      categories: [{ id: 'vitamins', label: 'ویتامین‌ها' }],
      tags: [{ id: 'vegan', label: 'وگان' }]
    }
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const readBody = async () => ({
    title: 'ویتامین D3',
    category: 'vitamins',
    price: 250000,
    stock: 4,
    shippingCost: 30000,
    deliveryDays: '۲ روز کاری',
    shippingNote: 'پست پیشتاز',
    warranty: 'ضمانت اصالت',
    description: 'توضیح کامل کالا',
    images: ['https://cdn.test/1.jpg', 'https://cdn.test/2.jpg'],
    tags: [{ id: 'vegan', label: 'وگان' }, { id: '', label: 'بدون شناسه' }],
    specs: [{ label: 'وزن', value: '۵۰۰ گرم' }, { label: '', value: 'بدون عنوان' }],
    supplementDetails: {
      servingSize: '۱ کپسول',
      servingsPerContainer: '۶۰',
      directions: 'روزی یک عدد',
      nutritionFacts: [{ label: 'ویتامین D3', amount: '۱۰۰۰', unit: 'IU' }]
    }
  })
  const routes = shopRoutes({
    db,
    json,
    readBody,
    sessionOf: () => ({ user: { id: 'c_7' } }),
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => { saved = true }
  })

  const res = {}
  await routes['POST /api/coach/shop/products']({}, res)

  assert.equal(res.status, 201)
  assert.equal(saved, true)
  const product = db.shopProducts[0]
  assert.equal(product.id, res.body.product.id)
  assert.deepEqual(product.tags, [{ id: 'vegan', label: 'وگان' }])
  assert.deepEqual(product.specs, [{ label: 'وزن', value: '۵۰۰ گرم' }])
  assert.equal(product.images.length, 2)
  assert.equal(product.supplementDetails.nutritionFacts.length, 1)
  assert.equal(product.supplementDetails.servingsPerContainer, 60)
  assert.equal(product.offers[0].shippingNote, 'پست پیشتاز')
  assert.equal(product.offers[0].warranty, 'ضمانت اصالت')
})

test('shopRoutes: coach catalogue exposes the admin taxonomy', async () => {
  const db = {
    shopProducts: [],
    coaches: [{ id: 'c_8', name: 'مربی' }],
    shopSettings: {
      categories: [{ id: 'vitamins', label: 'ویتامین‌ها' }],
      tags: [{ id: 'vegan', label: 'وگان' }]
    }
  }
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => ({}),
    sessionOf: () => ({ user: { id: 'c_8' } }),
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => {}
  })

  const res = {}
  await routes['GET /api/coach/shop/products']({ url: '/api/coach/shop/products' }, res)

  assert.equal(res.status, 200)
  assert.deepEqual(res.body.taxonomy.categories, [{ id: 'vitamins', label: 'ویتامین‌ها' }])
  assert.deepEqual(res.body.taxonomy.tags, [{ id: 'vegan', label: 'وگان' }])
})

test('shopRoutes: admin coupon CRUD and user validate', async () => {
  const db = {
    shopCoupons: []
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  let currentBody = {}
  const readBody = async () => currentBody
  const routes = shopRoutes({
    db,
    json,
    readBody,
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => { saved = true }
  })

  // 1. GET coupons (empty initially)
  const getRes = {}
  await routes['GET /api/admin/shop/coupons']({}, getRes)
  assert.equal(getRes.status, 200)
  assert.deepEqual(getRes.body.coupons, [])

  // 2. POST coupon
  currentBody = {
    code: 'spring50',
    discountType: 'percent',
    discountValue: 20,
    minOrderAmount: 100000,
    maxDiscount: 50000,
    active: true
  }
  const postRes = {}
  await routes['POST /api/admin/shop/coupons']({}, postRes)
  assert.equal(postRes.status, 201)
  assert.equal(postRes.body.ok, true)
  assert.equal(postRes.body.coupon.code, 'SPRING50')
  assert.equal(db.shopCoupons.length, 1)

  // 3. POST /api/shop/coupons/validate (valid)
  currentBody = { code: 'SPRING50', total: 200000 }
  const valRes = {}
  await routes['POST /api/shop/coupons/validate']({}, valRes)
  assert.equal(valRes.status, 200)
  assert.equal(valRes.body.valid, true)
  assert.equal(valRes.body.discountAmount, 40000)

  // 4. POST /api/shop/coupons/validate with total below minOrderAmount
  currentBody = { code: 'SPRING50', total: 50000 }
  const valBelowRes = {}
  await routes['POST /api/shop/coupons/validate']({}, valBelowRes)
  assert.equal(valBelowRes.status, 400)
  assert.equal(valBelowRes.body.valid, false)

  // 5. DELETE coupon
  const delRes = {}
  await routes['DELETE /api/admin/shop/coupons/{code}']({ code: 'SPRING50' }, delRes)
  assert.equal(delRes.status, 200)
  assert.equal(db.shopCoupons.length, 0)
})

test('shopRoutes: POST /api/shop/orders applies coupon discount', async () => {
  const db = {
    shopProducts: JSON.parse(JSON.stringify(DEFAULT_SHOP_PRODUCTS)),
    shopOrders: [],
    shopCoupons: [
      {
        code: 'DISCOUNT10',
        discountType: 'percent',
        discountValue: 10,
        minOrderAmount: 1000000,
        maxDiscount: 500000,
        active: true
      }
    ]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const user = { id: 'u_buyer_1', name: 'خریدار تست', phone: '09123456789' }
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => ({
      productId: 'prod_whey_gold_2kg',
      offerId: 'off_whey_3',
      qty: 1,
      couponCode: 'DISCOUNT10',
      shipping: {
        fullName: 'خریدار تست',
        phone: '09123456789',
        province: 'تهران',
        city: 'تهران',
        address: 'خیابان آزادی کوچه ۱۰ پلاک ۱',
        postalCode: '1234567890'
      }
    }),
    sessionOf: () => ({ user }),
    text: s => String(s ?? ''),
    requireAdmin: () => true,
    saveDb: () => { saved = true }
  })

  const res = {}
  await routes['POST /api/shop/orders']({}, res)
  assert.equal(res.status, 201)
  assert.equal(res.body.ok, true)
  const order = res.body.order
  assert.ok(order)
  assert.equal(order.coupon.code, 'DISCOUNT10')
  assert.ok(order.discountAmount > 0)
  assert.equal(order.total, order.itemsTotal + order.shippingCost - order.discountAmount)
})

test('shopRoutes: POST /api/admin/shop/orders/status records refundDetails on cancellation/refund', async () => {
  const db = {
    shopOrders: [
      {
        id: 'ord_test_refund',
        number: 1001,
        status: 'pending',
        payment: { status: 'unpaid' },
        total: 500000
      }
    ]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  const admin = { id: 'admin_1', username: 'admin' }
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => ({
      orderId: 'ord_test_refund',
      status: 'cancelled',
      paymentStatus: 'refunded',
      refundDetails: {
        reason: 'عدم موجودی انبار',
        amount: 500000,
        iban: 'IR123456789012345678901234',
        refNumber: 'TX-987654'
      }
    }),
    text: s => String(s ?? ''),
    requireAdmin: () => admin,
    saveDb: () => { saved = true }
  })

  const res = {}
  await routes['POST /api/admin/shop/orders/status']({}, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  const order = res.body.order
  assert.equal(order.status, 'cancelled')
  assert.equal(order.payment.status, 'refunded')
  assert.ok(order.refundDetails)
  assert.equal(order.refundDetails.reason, 'عدم موجودی انبار')
  assert.equal(order.refundDetails.iban, 'IR123456789012345678901234')
  assert.equal(order.refundDetails.amount, 500000)
})

test('shopRoutes: coach shop settings GET and PUT', async () => {
  const db = {
    coachShopSettings: {},
    coaches: [{ id: 'c_test', name: 'مربی نمونه' }]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  let currentBody = {}
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => currentBody,
    sessionOf: () => ({ user: { id: 'c_test' } }),
    text: s => String(s ?? ''),
    requireAdmin: () => false,
    saveDb: () => { saved = true }
  })

  // 1. GET default settings
  const getRes = {}
  await routes['GET /api/coach/shop/settings']({ url: '/api/coach/shop/settings' }, getRes)
  assert.equal(getRes.status, 200)
  assert.equal(getRes.body.ok, true)
  assert.equal(getRes.body.settings.defaultShippingCost, 0)
  assert.equal(getRes.body.settings.lowStockThreshold, 5)

  // 2. PUT custom settings
  currentBody = {
    defaultShippingCost: 45000,
    freeShippingThreshold: 500000,
    gymPickupAvailable: true,
    gymPickupNote: 'باشگاه نوین، از ساعت ۱۶ تا ۲۱',
    lowStockThreshold: 3,
    senderName: 'فروشگاه ورزشی مربی',
    senderPhone: '09123456789',
    senderAddress: 'تهران، خیابان ولیعصر، پلاک ۱۰',
    senderPostalCode: '1234567890'
  }
  const putRes = {}
  await routes['PUT /api/coach/shop/settings']({ url: '/api/coach/shop/settings' }, putRes)
  assert.equal(putRes.status, 200)
  assert.equal(putRes.body.ok, true)
  assert.equal(putRes.body.settings.defaultShippingCost, 45000)
  assert.equal(putRes.body.settings.freeShippingThreshold, 500000)
  assert.equal(putRes.body.settings.gymPickupAvailable, true)
  assert.equal(putRes.body.settings.senderPostalCode, '1234567890')
  assert.equal(saved, true)
})

test('shopRoutes: order approval, buyer receipt upload, rejection, and verification flow', async () => {
  const db = {
    shopSettings: {
      bankInfo: {
        cardNumber: '6037991122334455',
        cardHolder: 'بیوپاد رسمی',
        iban: 'IR110000000000000000000001',
        bankName: 'بانک ملی'
      }
    },
    shopOrders: [
      {
        id: 'ord_flow_1',
        number: 2001,
        userId: 'u_buyer_99',
        status: 'pending',
        seller: { type: 'platform' },
        payment: { status: 'unpaid' },
        total: 1200000
      }
    ]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  let currentBody = {}
  let currentUser = { id: 'admin_1', username: 'admin', role: 'admin' }
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => currentBody,
    sessionOf: () => ({ user: currentUser }),
    text: s => String(s ?? ''),
    requireAdmin: () => currentUser.role === 'admin' ? currentUser : false,
    saveDb: () => { saved = true }
  })

  // 1. Admin approves order to awaiting_payment
  currentBody = {
    orderId: 'ord_flow_1',
    status: 'awaiting_payment'
  }
  let res = {}
  await routes['POST /api/admin/shop/orders/status']({}, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  const order1 = db.shopOrders[0]
  assert.equal(order1.status, 'awaiting_payment')
  assert.equal(order1.payment.status, 'pending_payment')
  assert.equal(order1.sellerBankInfo.cardNumber, '6037991122334455')
  assert.equal(order1.sellerBankInfo.bankName, 'بانک ملی')

  // 2. Buyer uploads payment receipt
  currentUser = { id: 'u_buyer_99', name: 'خریدار تست' }
  currentBody = {
    orderId: 'ord_flow_1',
    image: 'data:image/jpeg;base64,samplebase64receipt',
    refNumber: 'TX-554433',
    note: 'واریز از همراه کارت'
  }
  res = {}
  await routes['POST /api/shop/orders/receipt']({}, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  const order2 = db.shopOrders[0]
  assert.equal(order2.status, 'receipt_submitted')
  assert.equal(order2.payment.status, 'pending_verification')
  assert.equal(order2.paymentReceipt.refNumber, 'TX-554433')

  // 3. Admin rejects receipt due to discrepancy
  currentUser = { id: 'admin_1', username: 'admin', role: 'admin' }
  currentBody = {
    orderId: 'ord_flow_1',
    status: 'awaiting_payment',
    note: 'مبلغ فیش با مبلغ سفارش همخوانی ندارد'
  }
  res = {}
  await routes['POST /api/admin/shop/orders/status']({}, res)
  assert.equal(res.status, 200)
  const order3 = db.shopOrders[0]
  assert.equal(order3.status, 'awaiting_payment')
  assert.equal(order3.payment.status, 'pending_payment')
  assert.equal(order3.receiptRejections.length, 1)
  assert.equal(order3.receiptRejections[0].reason, 'مبلغ فیش با مبلغ سفارش همخوانی ندارد')

  // 4. Buyer re-uploads corrected receipt
  currentUser = { id: 'u_buyer_99', name: 'خریدار تست' }
  currentBody = {
    orderId: 'ord_flow_1',
    image: 'data:image/jpeg;base64,correctedreceipt',
    refNumber: 'TX-998877',
    note: 'فیش اصلاح‌شده'
  }
  res = {}
  await routes['POST /api/shop/orders/receipt']({}, res)
  assert.equal(res.status, 200)
  assert.equal(db.shopOrders[0].status, 'receipt_submitted')

  // 5. Admin verifies receipt -> moves to processing
  currentUser = { id: 'admin_1', username: 'admin', role: 'admin' }
  currentBody = {
    orderId: 'ord_flow_1',
    status: 'processing'
  }
  res = {}
  await routes['POST /api/admin/shop/orders/status']({}, res)
  assert.equal(res.status, 200)
  const order4 = db.shopOrders[0]
  assert.equal(order4.status, 'processing')
  assert.equal(order4.payment.status, 'paid')
  assert.ok(order4.payment.paidAt)

  // 6. Admin ships order
  currentBody = {
    orderId: 'ord_flow_1',
    status: 'shipped',
    trackingCode: 'POST-887766'
  }
  res = {}
  await routes['POST /api/admin/shop/orders/status']({}, res)
  assert.equal(res.status, 200)
  assert.equal(db.shopOrders[0].status, 'shipped')
  assert.equal(db.shopOrders[0].trackingCode, 'POST-887766')
})

test('shopRoutes: coach coupon CRUD, coach scoping, and traineeOnly validation', async () => {
  const db = {
    shopCoupons: [],
    coaches: [
      { id: 'c_coach_1', name: 'مربی اول' },
      { id: 'c_coach_2', name: 'مربی دوم' }
    ],
    trainees: [
      { id: 'tr_1', userId: 'u_student_1', coachId: 'c_coach_1', name: 'شاگرد اول' }
    ]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  let currentBody = {}
  let currentUser = { id: 'c_coach_1', name: 'مربی اول' }
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => currentBody,
    sessionOf: () => ({ user: currentUser }),
    text: s => String(s ?? ''),
    requireAdmin: () => false,
    saveDb: () => { saved = true }
  })

  // 1. Coach creates a trainee-only coupon
  currentBody = {
    code: 'VIPSTUDENT',
    discountType: 'percent',
    discountValue: 25,
    minOrderAmount: 200000,
    maxDiscount: 100000,
    traineeOnly: true,
    usageLimit: 50
  }
  let res = {}
  await routes['POST /api/coach/shop/coupons']({}, res)
  assert.equal(res.status, 201)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.coupon.code, 'VIPSTUDENT')
  assert.equal(res.body.coupon.coachId, 'c_coach_1')
  assert.equal(res.body.coupon.traineeOnly, true)

  // 2. GET coach coupons
  res = {}
  await routes['GET /api/coach/shop/coupons']({}, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.coupons.length, 1)
  assert.equal(res.body.coupons[0].code, 'VIPSTUDENT')

  // 3. Validate coupon: from non-trainee user -> should fail
  currentUser = { id: 'u_random_buyer', name: 'خریدار عادی' }
  currentBody = { code: 'VIPSTUDENT', total: 300000, coachId: 'c_coach_1' }
  res = {}
  await routes['POST /api/shop/coupons/validate']({}, res)
  assert.equal(res.status, 400)
  assert.equal(res.body.valid, false)

  // 4. Validate coupon: from verified trainee user -> should pass
  currentUser = { id: 'u_student_1', name: 'شاگرد اول' }
  currentBody = { code: 'VIPSTUDENT', total: 300000, coachId: 'c_coach_1' }
  res = {}
  await routes['POST /api/shop/coupons/validate']({}, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.valid, true)
  assert.equal(res.body.discountAmount, 75000)

  // 5. Validate coupon for wrong coach -> should fail
  currentBody = { code: 'VIPSTUDENT', total: 300000, coachId: 'c_coach_2' }
  res = {}
  await routes['POST /api/shop/coupons/validate']({}, res)
  assert.equal(res.status, 400)
  assert.equal(res.body.valid, false)

  // 6. Delete coupon
  currentUser = { id: 'c_coach_1', name: 'مربی اول' }
  res = {}
  await routes['DELETE /api/coach/shop/coupons/{code}']({ code: 'VIPSTUDENT' }, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(db.shopCoupons.length, 0)
})

test('shopRoutes: trainee product prescriptions and gym pickup order flow', async () => {
  const db = {
    shopProducts: JSON.parse(JSON.stringify(DEFAULT_SHOP_PRODUCTS)),
    shopOrders: [],
    shopPrescriptions: [],
    coaches: [{ id: 'c_coach_1', name: 'مربی برتر' }],
    trainees: [{ id: 'tr_100', userId: 'u_trainee_100', coachId: 'c_coach_1', name: 'علی' }]
  }
  let saved = false
  const json = (res, status, data) => {
    res.status = status
    res.body = data
  }
  let currentBody = {}
  let currentUser = { id: 'c_coach_1', name: 'مربی برتر' }
  const routes = shopRoutes({
    db,
    json,
    readBody: async () => currentBody,
    sessionOf: () => ({ user: currentUser }),
    text: s => String(s ?? ''),
    requireAdmin: () => false,
    saveDb: () => { saved = true }
  })

  // 1. Coach prescribes products to trainee
  currentBody = {
    traineeId: 'tr_100',
    note: 'روزانه ۱ پیمانه پروتئین وی بعد از تمرین مصرف شود',
    items: [
      {
        productId: 'prod_whey_gold_2kg',
        offerId: 'off_whey_1',
        qty: 1,
        dosage: '۱ اسکوپ با ۳۰۰ میلی‌لیتر آب'
      }
    ]
  }
  let res = {}
  await routes['POST /api/coach/shop/prescriptions']({}, res)
  assert.equal(res.status, 201)
  assert.equal(res.body.ok, true)
  assert.ok(res.body.prescription.id)
  const prescriptionId = res.body.prescription.id
  assert.equal(res.body.prescription.status, 'active')
  assert.equal(res.body.prescription.items[0].dosage, '۱ اسکوپ با ۳۰۰ میلی‌لیتر آب')

  // 2. Trainee fetches prescriptions
  currentUser = { id: 'u_trainee_100', name: 'علی' }
  res = {}
  await routes['GET /api/shop/prescriptions/trainee']({ url: '/api/shop/prescriptions/trainee' }, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  assert.equal(res.body.prescriptions.length, 1)
  assert.equal(res.body.prescriptions[0].id, prescriptionId)

  // 3. Trainee orders via gym pickup linked to prescription
  currentBody = {
    items: [
      { productId: 'prod_whey_gold_2kg', offerId: 'off_whey_1', qty: 1 }
    ],
    deliveryMethod: 'pickup',
    prescriptionId,
    shipping: {
      fullName: 'علی',
      phone: '09120000000'
      // Notice: No 10-digit postal code or street address required for gym pickup!
    }
  }
  res = {}
  await routes['POST /api/shop/orders']({}, res)
  assert.equal(res.status, 201)
  assert.equal(res.body.ok, true)
  const order = res.body.order
  assert.equal(order.deliveryMethod, 'pickup')
  assert.equal(order.shippingCost, 0)
  assert.equal(order.prescriptionId, prescriptionId)

  // Linked prescription is now 'ordered'
  assert.equal(db.shopPrescriptions[0].status, 'ordered')
  assert.equal(db.shopPrescriptions[0].orderId, order.id)

  // 4. Trainee dismisses a second prescription
  db.shopPrescriptions.push({
    id: 'pres_dismiss_me',
    traineeId: 'tr_100',
    coachId: 'c_coach_1',
    status: 'active',
    items: []
  })
  currentBody = { id: 'pres_dismiss_me' }
  res = {}
  await routes['POST /api/shop/prescriptions/dismiss']({}, res)
  assert.equal(res.status, 200)
  assert.equal(res.body.ok, true)
  const dismissed = db.shopPrescriptions.find(p => p.id === 'pres_dismiss_me')
  assert.equal(dismissed.status, 'dismissed')
})







