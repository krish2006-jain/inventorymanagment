const express = require('express');
const router = express.Router();
const { getSales, getSale, createSale, returnSale } = require('../controllers/sale.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);

router.get('/', roleMiddleware(['owner']), getSales);
router.post('/', roleMiddleware(['cashier', 'owner']), createSale);
router.get('/:id', roleMiddleware(['owner', 'cashier']), getSale);
router.put('/:id/return', roleMiddleware(['cashier', 'owner']), returnSale);

module.exports = router;
