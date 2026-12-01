const mongoose = require('mongoose'); const orderSchema = new mongoose.Schema({   productId: mongoose.Schema.Types.ObjectId,   name: String, qty: Number, unitPrice: Number, 
  total: Number, status: {type: String, default: 'SIMULATED'} 
}, {timestamps: true}); 
module.exports = mongoose.model('Order', orderSchema); 