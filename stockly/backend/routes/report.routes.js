const express = require('express');
const router = express.Router();
const { getSummary, getSalesReport, getTopProducts } = require('../controllers/report.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);
router.use(roleMiddleware(['owner']));

router.get('/summary', getSummary);
router.get('/sales', getSalesReport);
router.get('/top-products', getTopProducts);

module.exports = router;
