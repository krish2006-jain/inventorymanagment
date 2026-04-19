const db = require('../config/db');

// @desc    Get all products
// @route   GET /api/products
const getProducts = async (req, res) => {
  try {
    const { search, category, status, page = 1, limit = 15 } = req.query;
    const offset = (page - 1) * limit;
    let query = `
      SELECT p.*, c.name as category_name, s.name as supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (p.name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex} OR p.barcode ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (category && category !== 'all') {
      query += ` AND p.category_id = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (status === 'instock') {
      query += ` AND p.stock > p.alert_level`;
    } else if (status === 'lowstock') {
      query += ` AND p.stock > 0 AND p.stock <= p.alert_level`;
    } else if (status === 'outofstock') {
      query += ` AND p.stock = 0`;
    }

    // Get total count
    const countQuery = query.replace(/SELECT p\.\*, c\.name as category_name, s\.name as supplier_name/, 'SELECT COUNT(*)');
    const countResult = await db.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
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
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, c.name as category_name, s.name as supplier_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create product
// @route   POST /api/products
const createProduct = async (req, res) => {
  try {
    const { name, sku, barcode, category_id, supplier_id, unit, cost_price, sell_price, stock, alert_level, image, description } = req.body;

    if (!name || !sku || !cost_price || !sell_price) {
      return res.status(400).json({ success: false, message: 'Please provide name, sku, cost_price, and sell_price' });
    }

    const result = await db.query(
      `INSERT INTO products (name, sku, barcode, category_id, supplier_id, unit, cost_price, sell_price, stock, alert_level, image, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [name, sku, barcode || null, category_id || null, supplier_id || null, unit || 'pcs', cost_price, sell_price, stock || 0, alert_level || 10, image || null, description || null]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ success: false, message: 'Product with this SKU or barcode already exists' });
    }
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const { name, sku, barcode, category_id, supplier_id, unit, cost_price, sell_price, stock, alert_level, image, description, is_active } = req.body;

    const result = await db.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        sku = COALESCE($2, sku),
        barcode = COALESCE($3, barcode),
        category_id = COALESCE($4, category_id),
        supplier_id = COALESCE($5, supplier_id),
        unit = COALESCE($6, unit),
        cost_price = COALESCE($7, cost_price),
        sell_price = COALESCE($8, sell_price),
        stock = COALESCE($9, stock),
        alert_level = COALESCE($10, alert_level),
        image = COALESCE($11, image),
        description = COALESCE($12, description),
        is_active = COALESCE($13, is_active),
        updated_at = NOW()
      WHERE id = $14
      RETURNING *`,
      [name, sku, barcode, category_id, supplier_id, unit, cost_price, sell_price, stock, alert_level, image, description, is_active, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING id', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get low stock products
// @route   GET /api/products/low-stock
const getLowStock = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, c.name as category_name, s.name as supplier_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.stock <= p.alert_level AND p.is_active = true
       ORDER BY p.stock ASC`
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getLowStock };
