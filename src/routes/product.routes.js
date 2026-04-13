const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

// Public routes
router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);

// Vendor/Admin routes
router.post('/', authenticate, authorize('vendor', 'admin'), ...productController.createProduct);
router.put('/:id', authenticate, authorize('vendor', 'admin'), ...productController.updateProduct);
router.delete('/:id', authenticate, authorize('vendor', 'admin'), productController.deleteProduct);

module.exports = router;