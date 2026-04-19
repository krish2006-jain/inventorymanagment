const db = require('../config/db');

// @desc    Get all sales
// @route   GET /api/sales
const getSales = async (req, res) => {
  try {
    const { page = 1, limit = 15, status, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;
    let query = `
      SELECT s.*, u.name as cashier_name,
        (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as item_count
      FROM sales s
      LEFT JOIN users u ON s.cashier_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND s.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (startDate) {
      query += ` AND s.created_at >= $${paramIndex}`;
      params.push(startDate);
      paramIndex++;
    }

    if (endDate) {
      query += ` AND s.created_at <= $${paramIndex}`;
      params.push(endDate);
      paramIndex++;
    }

    const countQuery = query.replace(/SELECT s\.\*, u\.name as cashier_name,[\s\S]*?FROM sales s/, 'SELECT COUNT(*) FROM sales s');
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    query += ` ORDER BY s.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await db.query(query, params);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
const getSale = async (req, res) => {
  try {
    const sale = await db.query(
      `SELECT s.*, u.name as cashier_name FROM sales s
       LEFT JOIN users u ON s.cashier_id = u.id
       WHERE s.id = $1`,
      [req.params.id]
    );

    if (sale.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    const items = await db.query(
      'SELECT * FROM sale_items WHERE sale_id = $1',
      [req.params.id]
    );

    res.json({
      success: true,
      data: {
        ...sale.rows[0],
        items: items.rows,
      },
    });
  } catch (error) {
    console.error('Get sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create sale (POS transaction)
// @route   POST /api/sales
const createSale = async (req, res) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const { items, discount = 0, payment_method, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one item is required' });
    }

    // Generate invoice number
    const lastSale = await client.query('SELECT invoice_no FROM sales ORDER BY id DESC LIMIT 1');
    let invoiceNo = 'INV-0001';
    if (lastSale.rows.length > 0) {
      const lastNum = parseInt(lastSale.rows[0].invoice_no.split('-')[1]);
      invoiceNo = `INV-${String(lastNum + 1).padStart(4, '0')}`;
    }

    // Calculate totals and validate stock
    let subtotal = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await client.query('SELECT * FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);

      if (product.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Product with id ${item.product_id} not found` });
      }

      const prod = product.rows[0];

      if (prod.stock < item.qty) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Insufficient stock for ${prod.name}. Available: ${prod.stock}` });
      }

      const itemSubtotal = parseFloat(prod.sell_price) * item.qty;
      subtotal += itemSubtotal;

      saleItems.push({
        product_id: prod.id,
        product_name: prod.name,
        qty: item.qty,
        unit_price: prod.sell_price,
        subtotal: itemSubtotal,
      });
    }

    const total = subtotal - parseFloat(discount);

    // Insert sale
    const saleResult = await client.query(
      `INSERT INTO sales (invoice_no, cashier_id, subtotal, discount, total, payment_method, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, 'paid', $7)
       RETURNING *`,
      [invoiceNo, req.user.id, subtotal, discount, total, payment_method || 'cash', notes || null]
    );

    const sale = saleResult.rows[0];

    // Insert sale items and update stock
    for (const item of saleItems) {
      await client.query(
        `INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [sale.id, item.product_id, item.product_name, item.qty, item.unit_price, item.subtotal]
      );

      // Decrease stock
      await client.query(
        'UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2',
        [item.qty, item.product_id]
      );
    }

    await client.query('COMMIT');

    // Fetch complete sale with items
    const completeSale = await db.query(
      `SELECT s.*, u.name as cashier_name FROM sales s
       LEFT JOIN users u ON s.cashier_id = u.id WHERE s.id = $1`,
      [sale.id]
    );
    const completeItems = await db.query('SELECT * FROM sale_items WHERE sale_id = $1', [sale.id]);

    res.status(201).json({
      success: true,
      data: {
        ...completeSale.rows[0],
        items: completeItems.rows,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
};

// @desc    Return a sale
// @route   PUT /api/sales/:id/return
const returnSale = async (req, res) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const sale = await client.query('SELECT * FROM sales WHERE id = $1 FOR UPDATE', [req.params.id]);

    if (sale.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    if (sale.rows[0].status === 'returned') {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Sale already returned' });
    }

    // Get sale items and add stock back
    const items = await client.query('SELECT * FROM sale_items WHERE sale_id = $1', [req.params.id]);

    for (const item of items.rows) {
      await client.query(
        'UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2',
        [item.qty, item.product_id]
      );
    }

    // Update sale status
    await client.query(
      "UPDATE sales SET status = 'returned', updated_at = NOW() WHERE id = $1",
      [req.params.id]
    );

    await client.query('COMMIT');

    res.json({ success: true, message: 'Sale returned successfully, stock restored' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Return sale error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
};

module.exports = { getSales, getSale, createSale, returnSale };
