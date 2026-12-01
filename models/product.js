const mongoose = require('mongoose'); const productSchema = new mongoose.Schema({   sku: {type: String, required: true, unique: true},   name: {type: String, required: true, trim: true},   category: {type: String, required: true},   price: {type: Number, required: true, min: 0,     validate: Number.isSafeInteger}, 
  stock: {type: Number, required: true, min: 0,     validate: Number.isSafeInteger}, 
  specs: {type: mongoose.Schema.Types.Mixed, default: {}} 
}, {timestamps: true}); 
productSchema.index({category: 1, price: 1, _id: 1}); productSchema.index({price: 1, _id: 1}); 
module.exports = mongoose.model('Product', productSchema); 
