const { Order, OrderItem, Product, Cart, User } = require('../models');
const sequelize = require('../config/database');
const { sendOrderConfirmation, sendOrderStatusUpdate } = require('./notification.controller');

// Get user's orders
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [{
        model: OrderItem,
        include: [{ model: Product, attributes: ['name', 'imageUrl'] }]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single order
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{
        model: OrderItem,
        include: [{ model: Product, attributes: ['name', 'imageUrl'] }]
      }]
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create order from cart
exports.createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { shippingAddress, paymentMethod } = req.body;

    // Get cart items
    const cartItems = await Cart.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product }],
      transaction
    });

    if (cartItems.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Calculate total
    let totalAmount = 0;
    for (const item of cartItems) {
      if (item.Product.stock < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({ message: `Insufficient stock for ${item.Product.name}` });
      }
      totalAmount += parseFloat(item.Product.price) * item.quantity;
    }

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      totalAmount,
      shippingAddress,
      paymentMethod
    }, { transaction });

    // Create order items and update stock
    for (const item of cartItems) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.Product.price
      }, { transaction });

      // Update stock
      item.Product.stock -= item.quantity;
      await item.Product.save({ transaction });
    }

    // Clear cart
    await Cart.destroy({ where: { userId: req.user.id }, transaction });

    await transaction.commit();

    // Send order confirmation email
    const user = await User.findByPk(req.user.id);
    await sendOrderConfirmation(order, user);

    res.status(201).json(order);
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ error: err.message });
  }
};

// Update order status (admin/vendor)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, include: [{ model: Product }] }]
    });

    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Check if user is admin or the vendor of products in order
    if (req.user.role !== 'admin') {
      const isVendor = order.OrderItems.some(item => item.Product.vendorId === req.user.id);
      if (!isVendor) return res.status(403).json({ message: 'Access denied' });
    }

    order.status = status;
    await order.save();

    // Send status update email
    const user = await User.findByPk(order.userId);
    await sendOrderStatusUpdate(order, user);

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all orders (admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: require('../models').User, attributes: ['name', 'email'] },
        {
          model: OrderItem,
          include: [{ model: Product, attributes: ['name'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};