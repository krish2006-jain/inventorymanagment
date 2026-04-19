const db = require('../config/db');

// @desc    Get all categories
// @route   GET /api/categories
const getCategories = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT c.*,
        COUNT(p.id) as product_count,
        COUNT(CASE WHEN p.stock <= p.alert_level AND p.stock > 0 THEN 1 END) as low_stock_count,
        COUNT(CASE WHEN p.stock = 0 THEN 1 END) as out_of_stock_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
    `);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create category
// @route   POST /api/categories
const createCategory = async (req, res) => {
  try {
    const { name, description, icon, color_hex } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const result = await db.query(
      `INSERT INTO categories (name, description, icon, color_hex, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, description || null, icon || null, color_hex || null, req.user.id]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ success: false, message: 'Category with this name already exists' });
    }
    console.error('Create category error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
const updateCategory = async (req, res) => {
  try {
    const { name, description, icon, color_hex } = req.body;

    const result = await db.query(
      `UPDATE categories SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        icon = COALESCE($3, icon),
        color_hex = COALESCE($4, color_hex),
        updated_at = NOW()
      WHERE id = $5 RETURNING *`,
      [name, description, icon, color_hex, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  try {
    // Check if category has products
    const products = await db.query('SELECT COUNT(*) FROM products WHERE category_id = $1', [req.params.id]);
    if (parseInt(products.rows[0].count) > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with associated products' });
    }

    const result = await db.query('DELETE FROM categories WHERE id = $1 RETURNING id', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
