require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Product = require('./models/product');
const Order = require('./models/order');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const wrap = fn => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

app.get('/api/products', wrap(async (req, res) => {
  const page = Math.max(1, Math.min(500, parseInt(req.query.page, 10) || 1));
  const filter = {};

  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.q) {
    const q = String(req.query.q).slice(0, 80);
    filter.name = {
      $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      $options: 'i'
    };
  }

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ price: 1, _id: 1 })
      .skip((page - 1) * 20).limit(20).lean(),
    Product.countDocuments(filter)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / 20) });
}));

const fields = body => Object.fromEntries(
  ['sku', 'name', 'category', 'price', 'stock', 'specs']
    .filter(key => Object.hasOwn(body, key))
    .map(key => [key, body[key]])
);

app.post('/api/products', wrap(async (req, res) => {
  res.status(201).json(await Product.create(fields(req.body)));
}));

app.patch('/api/products/:id', wrap(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: fields(req.body) },
    { new: true, runValidators: true }
  );
  if (!product) return res.status(404).json({ error: 'Tidak ditemukan' });
  res.json(product);
}));

app.delete('/api/products/:id', wrap(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  res.status(product ? 200 : 404).json({ deleted: Boolean(product) });
}));

app.post('/api/orders', wrap(async (req, res) => {
  const { productId, qty } = req.body;
  if (!mongoose.isValidObjectId(productId) ||
      !Number.isSafeInteger(qty) || qty < 1 || qty > 100) {
    return res.status(400).json({ error: 'Input tidak valid' });
  }

  const product = await Product.findOneAndUpdate(
    { _id: productId, stock: { $gte: qty } },
    { $inc: { stock: -qty } },
    { new: true }
  );
  if (!product) return res.status(409).json({ error: 'Stok tidak cukup' });

  const order = await Order.create({
    productId: product._id,
    name: product.name,
    qty,
    unitPrice: product.price,
    total: product.price * qty
  });
  res.status(201).json(order);
}));

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.code === 11000 ? 409 :
    ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500;
  res.status(status).json({
    error: status === 500 ? 'Kesalahan server' : 'Data tidak valid atau SKU duplikat'
  });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.init();
  app.listen(Number(process.env.PORT || 3000), '127.0.0.1',
    () => console.log('http://127.0.0.1:3000'));
}

start().catch(console.error);
