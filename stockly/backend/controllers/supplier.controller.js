const db = require('../config/db');

// @desc    Get all suppliers
// @route   GET /api/suppliers
const getSuppliers = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT s.*,
        COUNT(p.id) as product_count
      FROM suppliers s
      LEFT JOIN products p ON p.supplier_id = s.id
      GROUP BY s.id
      ORDER BY s.name ASC
    `);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get suppliers error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create supplier
// @route   POST /api/suppliers
const createSupplier = async (req, res) => {
  try {
    const { name, contact_person, email, phone, address, gstin } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Supplier name is required' });
    }

    const result = await db.query(
      `INSERT INTO suppliers (name, contact_person, email, phone, address, gstin)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, contact_person || null, email || null, phone || null, address || null, gstin || null]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Create supplier error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update supplier
// @route   PUT /api/suppliers/:id
const updateSupplier = async (req, res) => {
  try {
    const { name, contact_person, email, phone, address, gstin, is_active } = req.body;

    const result = await db.query(
      `UPDATE suppliers SET
        name = COALESCE($1, name),
        contact_person = COALESCE($2, contact_person),
        email = COALESCE($3, email),
        phone = COALESCE($4, phone),
        address = COALESCE($5, address),
        gstin = COALESCE($6, gstin),
        is_active = COALESCE($7, is_active),
        updated_at = NOW()
      WHERE id = $8 RETURNING *`,
      [name, contact_person, email, phone, address, gstin, is_active, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Update supplier error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete supplier
// @route   DELETE /api/suppliers/:id
const deleteSupplier = async (req, res) => {
  try {
    const products = await db.query('SELECT COUNT(*) FROM products WHERE supplier_id = $1', [req.params.id]);
    if (parseInt(products.rows[0].count) > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete supplier with associated products' });
    }

    const result = await db.query('DELETE FROM suppliers WHERE id = $1 RETURNING id', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }

    res.json({ success: true, message: 'Supplier deleted successfully' });
  } catch (error) {
    console.error('Delete supplier error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getSuppliers, createSupplier, updateSupplier, deleteSupplier };
