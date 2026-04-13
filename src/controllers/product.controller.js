const { Product, Category } = require('../models');
const upload = require('../utils/upload');

// Get all products
exports.getProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let where = { isActive: true };
    if (category) where.categoryId = category;
    if (search) where.name = { [require('sequelize').Op.like]: `%${search}%` };

    const products = await Product.findAndCountAll({
      where,
      include: [{ model: Category, attributes: ['name'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      products: products.rows,
      total: products.count,
      page: parseInt(page),
      pages: Math.ceil(products.count / limit)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single product
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Category, attributes: ['name'] }]
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create product (vendor only)
exports.createProduct = [
  upload.single('image'),
  async (req, res) => {
    try {
      const { name, description, price, stock, categoryId } = req.body;
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

      const product = await Product.create({
        name,
        description,
        price,
        stock,
        categoryId,
        vendorId: req.user.id,
        imageUrl
      });
      res.status(201).json(product);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
];

// Update product (vendor only)
exports.updateProduct = [
  upload.single('image'),
  async (req, res) => {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) return res.status(404).json({ message: 'Product not found' });
      if (product.vendorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
      }

      const updateData = req.body;
      if (req.file) {
        updateData.imageUrl = `/uploads/${req.file.filename}`;
      }

      await product.update(updateData);
      res.json(product);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
];

// Delete product (vendor only)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.vendorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await product.destroy();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};