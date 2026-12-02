const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { validationResult } = require('express-validator');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_automated_unit_checks_only_12345';

const app = require('../server');
const { formatCurrency, calculateShippingFee, calculateOrderTotals } = require('../utils/currency');
const createSlug = require('../utils/slugify');
const generateToken = require('../utils/generateToken');
const { adminOnly } = require('../middleware/adminMiddleware');
const storeSettings = require('../config/settings');
const Category = require('../models/Category');
const { categoryValidator } = require('../validators/productValidator');
const { updateCategory } = require('../controllers/categoryController');

const startTestServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test('currency utilities calculate PKR shipping and totals accurately', () => {
  assert.equal(formatCurrency(2500), 'Rs. 2,500');
  assert.equal(calculateShippingFee(0), 0);
  assert.equal(calculateShippingFee(4999), storeSettings.standardShippingFee);
  assert.equal(calculateShippingFee(5000), 0);

  const belowThreshold = calculateOrderTotals([
    { price: 1500, quantity: 2 },
    { price: 500, quantity: 1 },
  ]);
  assert.equal(belowThreshold.subtotal, 3500);
  assert.equal(belowThreshold.shippingFee, storeSettings.standardShippingFee);
  assert.equal(belowThreshold.totalAmount, 3500 + storeSettings.standardShippingFee);

  const freeShipping = calculateOrderTotals([{ price: 2500, quantity: 2 }]);
  assert.equal(freeShipping.subtotal, 5000);
  assert.equal(freeShipping.shippingFee, 0);
  assert.equal(freeShipping.totalAmount, 5000);
});

test('createSlug normalizes product and category titles safely', () => {
  assert.equal(createSlug('Electronics & Audio!'), 'electronics-audio');
  assert.equal(createSlug('  NomadShield 15.6" Laptop Bag  '), 'nomadshield-156-laptop-bag');
});

test('category validation checks fields and normalizes slug and active status', async () => {
  const validReq = {
    body: {
      name: ' Smart Audio ',
      slug: 'Smart-Audio',
      description: 'Audio products',
      image: '/images/cat-electronics.svg',
      isActive: 'false',
    },
  };
  for (const validator of categoryValidator) {
    await validator.run(validReq);
  }

  assert.deepEqual(validationResult(validReq).array(), []);
  assert.equal(validReq.body.name, 'Smart Audio');
  assert.equal(validReq.body.slug, 'smart-audio');
  assert.equal(validReq.body.isActive, false);

  const invalidReq = {
    body: {
      name: 'x',
      slug: 'not a slug',
      description: 'd'.repeat(501),
      image: 'javascript:alert(1)',
      isActive: 'maybe',
    },
  };
  for (const validator of categoryValidator) {
    await validator.run(invalidReq);
  }

  const invalidFields = validationResult(invalidReq).array().map((error) => error.path);
  assert.deepEqual(new Set(invalidFields), new Set(['name', 'description', 'slug', 'image', 'isActive']));
});

test('category model preserves a provided slug when the name changes', async () => {
  const category = new Category({ name: 'Accessories', slug: 'custom-accessories' });
  category.name = 'Updated Accessories';
  await category.validate();
  assert.equal(category.slug, 'custom-accessories');
});

test('category update rejects invalid IDs and duplicate slugs', async () => {
  let statusCode = 200;
  const invalidIdError = await new Promise((resolve) => {
    updateCategory(
      { params: { id: 'not-a-category-id' }, body: {} },
      { status(code) { statusCode = code; return this; } },
      resolve
    );
  });
  assert.equal(statusCode, 400);
  assert.match(invalidIdError.message, /Invalid category ID/);

  const originalFindById = Category.findById;
  const originalFindOne = Category.findOne;
  const category = {
    _id: '64f000000000000000000001',
    name: 'Accessories',
    slug: 'accessories',
    save: async () => {
      throw new Error('A duplicate slug should not be saved');
    },
  };

  try {
    Category.findById = async () => category;
    Category.findOne = async (query) => {
      assert.equal(query.$or[1].slug, 'shared-slug');
      return { _id: '64f000000000000000000002' };
    };

    statusCode = 200;
    const duplicateError = await new Promise((resolve) => {
      updateCategory(
        {
          params: { id: category._id },
          body: { name: 'New Accessories', slug: 'shared-slug' },
        },
        { status(code) { statusCode = code; return this; } },
        resolve
      );
    });

    assert.equal(statusCode, 409);
    assert.match(duplicateError.message, /name or slug already exists/);
  } finally {
    Category.findById = originalFindById;
    Category.findOne = originalFindOne;
  }
});

test('category update saves edited fields to the category document', async () => {
  const originalFindById = Category.findById;
  const originalFindOne = Category.findOne;
  let saved = false;
  const category = {
    _id: '64f000000000000000000001',
    name: 'Accessories',
    slug: 'accessories',
    save: async function save() {
      saved = true;
      return this;
    },
  };
  let responseBody;
  let statusCode = 200;

  try {
    Category.findById = async (id) => {
      assert.equal(id, category._id);
      return category;
    };
    Category.findOne = async () => null;
    await new Promise((resolve, reject) => {
      updateCategory(
        {
          params: { id: category._id },
          body: {
            name: 'Updated Accessories',
            slug: 'updated-accessories',
            description: 'Updated description',
            image: '/images/cat-accessories.svg',
            isActive: false,
          },
        },
        {
          status(code) { statusCode = code; return this; },
          json(body) { responseBody = body; resolve(); },
        },
        (error) => error && reject(error)
      );
    });

    assert.equal(statusCode, 200);
    assert.equal(saved, true);
    assert.equal(category.name, 'Updated Accessories');
    assert.equal(category.slug, 'updated-accessories');
    assert.equal(category.description, 'Updated description');
    assert.equal(category.image, '/images/cat-accessories.svg');
    assert.equal(category.isActive, false);
    assert.equal(responseBody.data.category, category);
  } finally {
    Category.findById = originalFindById;
    Category.findOne = originalFindOne;
  }
});

test('generateToken produces valid signed JWTs', () => {
  const token = generateToken('64f000000000000000000001');
  assert.equal(typeof token, 'string');
  assert.equal(token.split('.').length, 3);
});

test('adminOnly middleware blocks non-admin users with 403', () => {
  let nextError = null;
  const req = { user: { _id: '123', role: 'user' } };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
  };

  adminOnly(req, res, (err) => {
    nextError = err;
  });

  assert.equal(res.statusCode, 403);
  assert.ok(nextError);
  assert.match(nextError.message, /Administrator privileges required/i);
});

test('API health, config, protected routes, and 404 handling work without DB dependency', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);

    const configRes = await fetch(`${baseUrl}/api/config`);
    assert.equal(configRes.status, 200);
    const configJson = await configRes.json();
    assert.equal(configJson.data.currency, 'PKR');
    assert.equal(configJson.data.freeShippingThreshold, storeSettings.freeShippingThreshold);

    const unauthCartRes = await fetch(`${baseUrl}/api/cart`);
    assert.equal(unauthCartRes.status, 401);
    const unauthCartJson = await unauthCartRes.json();
    assert.equal(unauthCartJson.success, false);

    const unauthAdminRes = await fetch(`${baseUrl}/api/admin/dashboard`);
    assert.equal(unauthAdminRes.status, 401);

    const missingRes = await fetch(`${baseUrl}/api/non-existent-endpoint`);
    assert.equal(missingRes.status, 404);
    const missingJson = await missingRes.json();
    assert.equal(missingJson.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
