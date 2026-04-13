const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { User, Order } = require('../models');

// Create payment intent
exports.createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'usd' } = req.body;
    const user = await User.findByPk(req.user.id);

    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
      });
      stripeCustomerId = customer.id;
      user.stripeCustomerId = stripeCustomerId;
      await user.save();
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      customer: stripeCustomerId,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Confirm payment
exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      const order = await Order.findOne({ where: { userId: req.user.id, status: 'pending' } });
      if (order) {
        order.status = 'processing';
        await order.save();
      }
      res.json({ message: 'Payment confirmed', paymentIntent });
    } else {
      res.status(400).json({ message: 'Payment not completed' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get payment methods
exports.getPaymentMethods = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user.stripeCustomerId) {
      return res.status(404).json({ message: 'Stripe customer not found for this user' });
    }

    const paymentMethods = await stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: 'card',
    });
    res.json(paymentMethods);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};