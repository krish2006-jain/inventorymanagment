const express = require('express');
const router = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getLowStock } = require('../controllers/product.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);

router.get('/low-stock', roleMiddleware(['owner', 'stockmgr']), getLowStock);
router.get('/', roleMiddleware(['owner', 'stockmgr', 'cashier']), getProducts);
router.get('/:id', roleMiddleware(['owner', 'stockmgr', 'cashier']), getProduct);
router.post('/', roleMiddleware(['owner', 'stockmgr']), createProduct);
router.put('/:id', roleMiddleware(['owner', 'stockmgr']), updateProduct);
router.delete('/:id', roleMiddleware(['owner']), deleteProduct);

module.exports = router;
