const db = require('./config/db');

async function testDash() {
  try {
    const revenueResult = await db.query("SELECT COALESCE(SUM(total), 0) as total_revenue FROM sales WHERE status = 'paid'");
    console.log("Revenue:", revenueResult.rows);

    const todaySalesResult = await db.query(
      "SELECT COALESCE(SUM(total), 0) as today_sales, COUNT(*) as today_count FROM sales WHERE DATE(created_at) = CURRENT_DATE AND status = 'paid'"
    );
    console.log("Today:", todaySalesResult.rows);

    const recentTransactions = await db.query(`SELECT s.invoice_no, s.total FROM sales s`);
    console.log("Recent TX:", recentTransactions.rows);

    process.exit(0);
  } catch(e) {
    console.error(e);
  }
}
testDash();
