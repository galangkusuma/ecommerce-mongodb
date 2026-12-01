const $ = id => document.getElementById(id); const rupiah = n => new Intl.NumberFormat('id-ID', 
  {style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n); let page = 1, pages = 1; const cart = new Map(); function el(tag,text,parent) { 
  const node = document.createElement(tag); 
  node.textContent = text; parent.append(node); return node; 
} 
function btn(text,parent,action) { 
  const b = el('button',text,parent); b.onclick = action; return b; 
} 
async function api(url,options) { 
  const r = await fetch(url,options); const data = await r.json();   if (!r.ok) throw Error(data.error || 'Permintaan gagal');   return data; 
} 
async function load() {   try { 
    const params = new URLSearchParams({page,q:$('q').value,       category:$('category').value}); 
    const data = await api('/api/products?'+params);     pages = data.pages; 
    $('info').textContent = `${data.total} produk | Halaman ${page}`; 
    $('products').replaceChildren();     for (const p of data.items) { 
      const a = el('article','',$('products'));       el('div',p.category,a).className = 'thumb';       el('h3',p.name,a); el('p',rupiah(p.price),a);       el('p','Stok: '+p.stock,a); 
      btn('Tambah keranjang',a,()=>add(p)).disabled = p.stock===0;     } 
    $('prev').disabled = page<=1; $('next').disabled = page>=pages; 
  } catch(e) { $('message').textContent = e.message; } 
} 
function add(p) { 
  const old = cart.get(p._id);   const qty = (old?.qty || 0)+1;   if (qty>p.stock || qty>100) { 
    $('message').textContent='Batas stok atau jumlah tercapai'; return; 
  } 
  cart.set(p._id,{p,qty}); renderCart(); 
} 
function renderCart() {   $('cart').replaceChildren();   let total=0; 
  for (const [id,{p,qty}] of cart) {     const a=el('article','',$('cart')); 
    el('p',`${p.name} x ${qty} = ${rupiah(p.price*qty)}`,a);     total+=p.price*qty; 
    btn('Hapus',a,()=>{cart.delete(id);renderCart();});     const b=btn('Pesan item',a,async()=>{ 
      b.disabled=true;       try { 
        const order=await api('/api/orders',{ 
          method:'POST',headers:{'Content-Type':'application/json'},           body:JSON.stringify({productId:id,qty}) 
        }); 
        cart.delete(id); renderCart(); 
        $('message').textContent='Pesanan '+order._id+' berhasil';         await load(); 
      } catch(e) { $('message').textContent=e.message; b.disabled=false; } 
    });   } 
  el('p','Estimasi total: '+rupiah(total),$('cart')); 
} 
$('search').onclick=()=>{page=1;load();}; 
$('prev').onclick=()=>{if(page>1){page--;load();}}; $('next').onclick=()=>{if(page<pages){page++;load();}}; renderCart(); load(); 
