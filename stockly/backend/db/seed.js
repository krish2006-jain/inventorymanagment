const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' });

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'stockly_db',
  password: process.env.DB_PASSWORD || 'Krish@140617',
  port: process.env.DB_PORT || 5432,
});

async function seed() {
  try {
    console.log('Connecting to DB...');
    
    // Clear existing data (optional, but good for fresh seed)
    await pool.query('TRUNCATE TABLE sale_items, sales, purchase_items, purchases, products, categories, suppliers, users RESTART IDENTITY CASCADE');

    console.log('Inserting Demo User...');
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('1234567', salt);
    
    const userRes = await pool.query(
      'INSERT INTO users (name, email, password, role, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      ['Demo Owner', 'demo@gmail.com', hashedPassword, 'owner', true]
    );
    const ownerId = userRes.rows[0].id;

    // Additional users
    await pool.query(
      'INSERT INTO users (name, email, password, role, is_active) VALUES ($1, $2, $3, $4, $5)',
      ['Stock Manager', 'stock@stockly.com', hashedPassword, 'stockmgr', true]
    );
    const cashierRes = await pool.query(
      'INSERT INTO users (name, email, password, role, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      ['Cashier One', 'cashier@stockly.com', hashedPassword, 'cashier', true]
    );
    const cashierId = cashierRes.rows[0].id;

    console.log('Inserting Categories...');
    const categories = [
      { name: 'Beverages', description: 'Drinks, juices, sodas', icon: '🥤', color_hex: '#3B82F6' },
      { name: 'Snacks', description: 'Chips, cookies, nuts', icon: '🍿', color_hex: '#F59E0B' },
      { name: 'Dairy', description: 'Milk, cheese, butter', icon: '🧈', color_hex: '#10B981' },
      { name: 'Fruits and Vegetables', description: 'Fresh produce', icon: '🍎', color_hex: '#22C55E' },
      { name: 'Household', description: 'Cleaners, paper goods', icon: '🧹', color_hex: '#8B5CF6' },
      { name: 'Personal Care', description: 'Shampoo, soap, etc', icon: '🧴', color_hex: '#EC4899' }
    ];
    const catMap = {};
    for (const c of categories) {
      const res = await pool.query(
        'INSERT INTO categories (name, description, icon, color_hex) VALUES ($1, $2, $3, $4) RETURNING id',
        [c.name, c.description, c.icon, c.color_hex]
      );
      catMap[c.name] = res.rows[0].id;
    }

    console.log('Inserting Suppliers...');
    const suppliers = [
      { name: 'Global Foods Inc', contact_person: 'John Doe', email: 'john@globalfoods.com', phone: '9876543210' },
      { name: 'FreshFarm Produce', contact_person: 'Jane Smith', email: 'jane@freshfarm.com', phone: '9876543211' },
      { name: 'CleanHome Supply', contact_person: 'Bob Johnson', email: 'bob@cleanhome.com', phone: '9876543212' },
    ];
    const supMap = {};
    for (const s of suppliers) {
      const res = await pool.query(
        'INSERT INTO suppliers (name, contact_person, email, phone) VALUES ($1, $2, $3, $4) RETURNING id',
        [s.name, s.contact_person, s.email, s.phone]
      );
      supMap[s.name] = res.rows[0].id;
    }

    console.log('Inserting Products...');
    const products = [
      { name: 'Coca Cola 2L', sku: 'BEV-001', cat: 'Beverages', sup: 'Global Foods Inc', cost: 40, sell: 65, stock: 45, alert: 15 },
      { name: 'Orange Juice 1L', sku: 'BEV-002', cat: 'Beverages', sup: 'Global Foods Inc', cost: 80, sell: 110, stock: 12, alert: 20 }, // Low stock
      { name: 'Lays Classic', sku: 'SNA-001', cat: 'Snacks', sup: 'Global Foods Inc', cost: 15, sell: 20, stock: 100, alert: 30 },
      { name: 'Oreo Biscuits', sku: 'SNA-002', cat: 'Snacks', sup: 'Global Foods Inc', cost: 25, sell: 35, stock: 0, alert: 20 }, // Out of stock
      { name: 'Fresh Milk 1L', sku: 'DAI-001', cat: 'Dairy', sup: 'FreshFarm Produce', cost: 45, sell: 55, stock: 25, alert: 10 },
      { name: 'Amul Butter 500g', sku: 'DAI-002', cat: 'Dairy', sup: 'FreshFarm Produce', cost: 200, sell: 230, stock: 8, alert: 15 }, // Low stock
      { name: 'Apples 1kg', sku: 'FRU-001', cat: 'Fruits and Vegetables', sup: 'FreshFarm Produce', cost: 120, sell: 150, stock: 50, alert: 20 },
      { name: 'Floor Cleaner 1L', sku: 'HOU-001', cat: 'Household', sup: 'CleanHome Supply', cost: 110, sell: 140, stock: 30, alert: 10 },
      { name: 'Shampoo 500ml', sku: 'PER-001', cat: 'Personal Care', sup: 'CleanHome Supply', cost: 180, sell: 250, stock: 40, alert: 10 },
    ];
    
    const prodMap = {};
    for (const p of products) {
      const res = await pool.query(
        `INSERT INTO products (name, sku, category_id, supplier_id, cost_price, sell_price, stock, alert_level)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [p.name, p.sku, catMap[p.cat], supMap[p.sup], p.cost, p.sell, p.stock, p.alert]
      );
      prodMap[p.sku] = res.rows[0].id;
    }

    console.log('Inserting Sales Transactions...');
    // Add some sales for yesterday and today to populate dashboard
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 5);

    const sales = [
      { date: today, items: [{ sku: 'BEV-001', qty: 2, price: 65 }, { sku: 'SNA-001', qty: 5, price: 20 }] },
      { date: today, items: [{ sku: 'DAI-001', qty: 1, price: 55 }] },
      { date: yesterday, items: [{ sku: 'FRU-001', qty: 2, price: 150 }, { sku: 'PER-001', qty: 1, price: 250 }] },
      { date: lastWeek, items: [{ sku: 'HOU-001', qty: 1, price: 140 }, { sku: 'BEV-001', qty: 1, price: 65 }] },
    ];

    let invCounter = 1000;
    for (const sale of sales) {
      const total = sale.items.reduce((s, i) => s + (i.qty * i.price), 0);
      const saleRes = await pool.query(
        `INSERT INTO sales (invoice_no, cashier_id, total, subtotal, discount, payment_method, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [`INV-${invCounter++}`, cashierId, total, total, 0, 'cash', 'paid', sale.date.toISOString()]
      );
      
      const saleId = saleRes.rows[0].id;
      
      for (const item of sale.items) {
        await pool.query(
          `INSERT INTO sale_items (sale_id, product_id, qty, unit_price, subtotal)
           VALUES ($1, $2, $3, $4, $5)`,
          [saleId, prodMap[item.sku], item.qty, item.price, item.qty * item.price]
        );
      }
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
