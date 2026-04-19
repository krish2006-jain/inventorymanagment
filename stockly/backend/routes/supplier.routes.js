const express = require('express');
const router = express.Router();
const { getSuppliers, createSupplier, updateSupplier, deleteSupplier } = require('../controllers/supplier.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);

router.get('/', roleMiddleware(['owner', 'stockmgr']), getSuppliers);
router.post('/', roleMiddleware(['owner', 'stockmgr']), createSupplier);
router.put('/:id', roleMiddleware(['owner', 'stockmgr']), updateSupplier);
router.delete('/:id', roleMiddleware(['owner']), deleteSupplier);

module.exports = router;
