const db = require('../config/db');

// @desc    Get dashboard summary
// @route   GET /api/reports/summary
const getSummary = async (req, res) => {
  try {
    // Total revenue
    const revenueResult = await db.query("SELECT COALESCE(SUM(total), 0) as total_revenue FROM sales WHERE status = 'paid'");

    // Total products
    const productsResult = await db.query('SELECT COUNT(*) as total_products FROM products WHERE is_active = true');

    // Low stock items
    const lowStockResult = await db.query('SELECT COUNT(*) as low_stock FROM products WHERE stock <= alert_level AND stock > 0 AND is_active = true');

    // Out of stock items
    const outOfStockResult = await db.query('SELECT COUNT(*) as out_of_stock FROM products WHERE stock = 0 AND is_active = true');

    // Today's sales
    const todaySalesResult = await db.query(
      "SELECT COALESCE(SUM(total), 0) as today_sales, COUNT(*) as today_count FROM sales WHERE DATE(created_at) = CURRENT_DATE AND status = 'paid'"
    );

    // Yesterday's sales (for comparison)
    const yesterdaySalesResult = await db.query(
      "SELECT COALESCE(SUM(total), 0) as yesterday_sales FROM sales WHERE DATE(created_at) = CURRENT_DATE - 1 AND status = 'paid'"
    );

    // Weekly sales (last 7 days)
    const weeklySalesResult = await db.query(`
      SELECT
        TO_CHAR(created_at, 'Dy') as day,
        DATE(created_at) as date,
        COALESCE(SUM(total), 0) as total
      FROM sales
      WHERE created_at >= CURRENT_DATE - INTERVAL '6 days' AND status = 'paid'
      GROUP BY DATE(created_at), TO_CHAR(created_at, 'Dy')
      ORDER BY DATE(created_at)
    `);

    // Recent transactions
    const recentTransactions = await db.query(`
      SELECT s.*, u.name as cashier_name,
        (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as item_count
      FROM sales s
      LEFT JOIN users u ON s.cashier_id = u.id
      ORDER BY s.created_at DESC
      LIMIT 10
    `);

    // Top products
    const topProducts = await db.query(`
      SELECT p.name, p.sell_price, c.name as category_name,
        SUM(si.qty) as units_sold,
        SUM(si.subtotal) as revenue
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN sales s ON si.sale_id = s.id
      WHERE s.status = 'paid'
      GROUP BY p.id, p.name, p.sell_price, c.name
      ORDER BY revenue DESC
      LIMIT 5
    `);

    // Low stock products for alerts
    const lowStockProducts = await db.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.stock <= p.alert_level AND p.is_active = true
      ORDER BY p.stock ASC
      LIMIT 10
    `);

    // Products added this week
    const newProductsResult = await db.query(
      "SELECT COUNT(*) as new_products FROM products WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'"
    );

    res.json({
      success: true,
      data: {
        totalRevenue: parseFloat(revenueResult.rows[0].total_revenue),
        totalProducts: parseInt(productsResult.rows[0].total_products),
        lowStockCount: parseInt(lowStockResult.rows[0].low_stock),
        outOfStockCount: parseInt(outOfStockResult.rows[0].out_of_stock),
        todaySales: parseFloat(todaySalesResult.rows[0].today_sales),
        todaySalesCount: parseInt(todaySalesResult.rows[0].today_count),
        yesterdaySales: parseFloat(yesterdaySalesResult.rows[0].yesterday_sales),
        weeklySales: weeklySalesResult.rows,
        recentTransactions: recentTransactions.rows,
        topProducts: topProducts.rows,
        lowStockProducts: lowStockProducts.rows,
        newProductsThisWeek: parseInt(newProductsResult.rows[0].new_products),
      },
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get sales report
// @route   GET /api/reports/sales
const getSalesReport = async (req, res) => {
  try {
    const { period = 'monthly', startDate, endDate, category, cashier } = req.query;

    let dateFilter = '';
    if (startDate && endDate) {
      dateFilter = `AND s.created_at BETWEEN '${startDate}' AND '${endDate}'`;
    } else if (period === 'today') {
      dateFilter = "AND DATE(s.created_at) = CURRENT_DATE";
    } else if (period === 'weekly') {
      dateFilter = "AND s.created_at >= CURRENT_DATE - INTERVAL '7 days'";
    } else if (period === 'monthly') {
      dateFilter = "AND s.created_at >= CURRENT_DATE - INTERVAL '30 days'";
    } else if (period === 'yearly') {
      dateFilter = "AND s.created_at >= CURRENT_DATE - INTERVAL '365 days'";
    }

    // Total stats
    const statsResult = await db.query(`
      SELECT
        COALESCE(SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END), 0) as total_revenue,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as total_invoices,
        COALESCE(AVG(CASE WHEN status = 'paid' THEN total END), 0) as avg_bill_value,
        COUNT(CASE WHEN status = 'returned' THEN 1 END) as returns
      FROM sales s WHERE 1=1 ${dateFilter}
    `);

    // Daily revenue trend
    const trendResult = await db.query(`
      SELECT DATE(created_at) as date, COALESCE(SUM(total), 0) as revenue
      FROM sales s WHERE status = 'paid' ${dateFilter}
      GROUP BY DATE(created_at) ORDER BY date
    `);

    // Sales by category
    const categoryResult = await db.query(`
      SELECT c.name as category, COALESCE(SUM(si.subtotal), 0) as total
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN sales s ON si.sale_id = s.id
      WHERE s.status = 'paid' ${dateFilter}
      GROUP BY c.name ORDER BY total DESC
    `);

    // Transactions list
    let txQuery = `
      SELECT s.*, u.name as cashier_name,
        (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as item_count
      FROM sales s
      LEFT JOIN users u ON s.cashier_id = u.id
      WHERE 1=1 ${dateFilter}
    `;

    if (cashier) {
      txQuery += ` AND s.cashier_id = ${parseInt(cashier)}`;
    }

    txQuery += ' ORDER BY s.created_at DESC LIMIT 100';

    const transactionsResult = await db.query(txQuery);

    res.json({
      success: true,
      data: {
        stats: statsResult.rows[0],
        trend: trendResult.rows,
        categoryBreakdown: categoryResult.rows,
        transactions: transactionsResult.rows,
      },
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get top products
// @route   GET /api/reports/top-products
const getTopProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const result = await db.query(`
      SELECT p.name, p.sku, p.sell_price, c.name as category_name,
        SUM(si.qty) as units_sold,
        SUM(si.subtotal) as revenue
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN sales s ON si.sale_id = s.id
      WHERE s.status = 'paid'
      GROUP BY p.id, p.name, p.sku, p.sell_price, c.name
      ORDER BY revenue DESC
      LIMIT $1
    `, [parseInt(limit)]);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Get top products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getSummary, getSalesReport, getTopProducts };
