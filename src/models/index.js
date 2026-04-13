const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = require('./user.model')(sequelize, DataTypes);
const Category = require('./category.model')(sequelize, DataTypes);
const Product = require('./product.model')(sequelize, DataTypes);
const Cart = require('./cart.model')(sequelize, DataTypes);
const Order = require('./order.model')(sequelize, DataTypes);
const OrderItem = require('./orderItem.model')(sequelize, DataTypes);

// Set up associations
User.associate && User.associate({ Product, Order });
Category.associate && Category.associate({ Product });
Product.associate && Product.associate({ Category, User, OrderItem });
Cart.associate && Cart.associate({ User, Product });
Order.associate && Order.associate({ User, OrderItem });
OrderItem.associate && OrderItem.associate({ Order, Product });

module.exports = {
  sequelize,
  User,
  Category,
  Product,
  Cart,
  Order,
  OrderItem,
};