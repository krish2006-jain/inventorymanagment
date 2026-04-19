const db = require('../config/db');

// @desc    Get all purchases
// @route   GET /api/purchases
const getPurchases = async (req, res) => {
  try {
    const { page = 1, limit = 15, status } = req.query;
    const offset = (page - 1) * limit;
    let query = `
      SELECT p.*, s.name as supplier_name, u.name as created_by_name,
        (SELECT COUNT(*) FROM purchase_items pi WHERE pi.purchase_id = p.id) as item_count
      FROM purchases p
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      LEFT JOIN users u ON p.created_by = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND p.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    const countQuery = query.replace(/SELECT p\.\*, s\.name as supplier_name[\s\S]*?FROM purchases p/, 'SELECT COUNT(*) FROM purchases p');
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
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
    console.error('Get purchases error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create purchase order
// @route   POST /api/purchases
const createPurchase = async (req, res) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const { supplier_id, items, notes } = req.body;

    if (!supplier_id || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Supplier and at least one item are required' });
    }

    // Generate PO number
    const lastPO = await client.query('SELECT po_number FROM purchases ORDER BY id DESC LIMIT 1');
    let poNumber = 'PO-0001';
    if (lastPO.rows.length > 0) {
      const lastNum = parseInt(lastPO.rows[0].po_number.split('-')[1]);
      poNumber = `PO-${String(lastNum + 1).padStart(4, '0')}`;
    }

    // Calculate total
    let total = 0;
    const purchaseItems = [];
    for (const item of items) {
      const product = await client.query('SELECT * FROM products WHERE id = $1', [item.product_id]);
      if (product.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `Product with id ${item.product_id} not found` });
      }
      const itemSubtotal = parseFloat(item.cost_price || product.rows[0].cost_price) * item.qty;
      total += itemSubtotal;
      purchaseItems.push({
        product_id: item.product_id,
        product_name: product.rows[0].name,
        qty: item.qty,
        cost_price: item.cost_price || product.rows[0].cost_price,
        subtotal: itemSubtotal,
      });
    }

    const purchaseResult = await client.query(
      `INSERT INTO purchases (po_number, supplier_id, total, status, notes, created_by)
       VALUES ($1, $2, $3, 'pending', $4, $5) RETURNING *`,
      [poNumber, supplier_id, total, notes || null, req.user.id]
    );

    const purchase = purchaseResult.rows[0];

    for (const item of purchaseItems) {
      await client.query(
        `INSERT INTO purchase_items (purchase_id, product_id, product_name, qty, cost_price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [purchase.id, item.product_id, item.product_name, item.qty, item.cost_price, item.subtotal]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({ success: true, data: purchase });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create purchase error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
};

// @desc    Update purchase order
// @route   PUT /api/purchases/:id
const updatePurchase = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const result = await db.query(
      `UPDATE purchases SET
        status = COALESCE($1, status),
        notes = COALESCE($2, notes),
        updated_at = NOW()
      WHERE id = $3 RETURNING *`,
      [status, notes, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase order not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Update purchase error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Receive purchase order (add stock)
// @route   PUT /api/purchases/:id/receive
const receivePurchase = async (req, res) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const purchase = await client.query('SELECT * FROM purchases WHERE id = $1 FOR UPDATE', [req.params.id]);

    if (purchase.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Purchase order not found' });
    }

    if (purchase.rows[0].status === 'received') {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Purchase already received' });
    }

    // Get purchase items and add to stock
    const items = await client.query('SELECT * FROM purchase_items WHERE purchase_id = $1', [req.params.id]);

    for (const item of items.rows) {
      await client.query(
        'UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2',
        [item.qty, item.product_id]
      );
    }

    // Update purchase status
    await client.query(
      "UPDATE purchases SET status = 'received', received_at = NOW(), updated_at = NOW() WHERE id = $1",
      [req.params.id]
    );

    await client.query('COMMIT');

    res.json({ success: true, message: 'Purchase received, stock updated successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Receive purchase error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
};

module.exports = { getPurchases, createPurchase, updatePurchase, receivePurchase };
