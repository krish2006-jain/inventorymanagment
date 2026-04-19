const express = require('express');
const router = express.Router();
const { getPurchases, createPurchase, updatePurchase, receivePurchase } = require('../controllers/purchase.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);

router.get('/', roleMiddleware(['owner', 'stockmgr']), getPurchases);
router.post('/', roleMiddleware(['stockmgr', 'owner']), createPurchase);
router.put('/:id', roleMiddleware(['stockmgr', 'owner']), updatePurchase);
router.put('/:id/receive', roleMiddleware(['stockmgr', 'owner']), receivePurchase);

module.exports = router;
