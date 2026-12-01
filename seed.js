require('dotenv').config(); const mongoose = require('mongoose'); const Product = require('./models/product'); async function seed() { 
  await mongoose.connect(process.env.MONGO_URI);   await Product.init(); 
  const categories = ['Laptop','Smartphone','TV','Audio','Kamera'];   let batch = []; 
  for (let i = 1; i <= 10000; i++) { 
    const category = categories[(i-1) % categories.length]; 
    batch.push({updateOne: {       filter: {sku: `EL-${i}`},       update: {$setOnInsert: { 
        sku: `EL-${i}`, name: `${category} ${i}`,         category, price: 500000 + (i % 100)*100000,         stock: 10 + i % 90, specs: {warranty: '1 tahun'} 
      }}, upsert: true 
    }}); 
    if (batch.length === 500 || i === 10000) {       await Product.bulkWrite(batch);       batch = []; 
    }   } 
  console.log('Jumlah produk:', await Product.countDocuments()); 
}
seed().catch(console.error).finally(() => mongoose.disconnect());