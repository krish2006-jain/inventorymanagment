const express = require('express');
const router = express.Router();
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/category.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);

router.get('/', roleMiddleware(['owner', 'stockmgr', 'cashier']), getCategories);
router.post('/', roleMiddleware(['owner', 'stockmgr']), createCategory);
router.put('/:id', roleMiddleware(['owner', 'stockmgr']), updateCategory);
router.delete('/:id', roleMiddleware(['owner']), deleteCategory);

module.exports = router;
