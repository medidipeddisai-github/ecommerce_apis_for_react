const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

// User routes
router.get('/', authenticate, orderController.getOrders);
router.post('/', authenticate, orderController.createOrder);
router.get('/admin/all', authenticate, authorize('admin'), orderController.getAllOrders);
router.get('/:id', authenticate, orderController.getOrder);

// Admin/Vendor routes
router.put('/:id/status', authenticate, authorize('admin', 'vendor'), orderController.updateOrderStatus);

module.exports = router;