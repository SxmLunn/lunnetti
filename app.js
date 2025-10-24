
/* Lunnetti — simple client-side shop (no real payments). Products are examples. */

const PRODUCTS = [
  {
    id: 'sudadera-01',
    title: 'Sudadera Classic — Negra',
    price: 799.00,
    img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=1'
  },
  {
    id: 'sudadera-02',
    title: 'Sudadera Classic — Gris',
    price: 749.00,
    img: 'https://images.unsplash.com/photo-1602810318898-e9c0f9f4b7b7?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=2'
  },
  {
    id: 'camisa-01',
    title: 'Camisa Basic — Blanca',
    price: 499.00,
    img: 'https://images.unsplash.com/photo-1585386959984-a415522f09a9?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=3'
  },
  {
    id: 'camisa-02',
    title: 'Camisa Basic — Beige',
    price: 499.00,
    img: 'https://images.unsplash.com/photo-1549576490-b0b4831ef60a?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=4'
  }
];

function formatMXN(n){ return n.toLocaleString('es-MX', {style:'currency', currency:'MXN'}); }

/* render products */
const productsEl = document.querySelector('#catalog');
PRODUCTS.forEach(p => {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <img src="${p.img}" alt="${p.title}" loading="lazy">
    <h4>${p.title}</h4>
    <p class="price">${formatMXN(p.price)}</p>
    <div class="controls">
      <div style="color:var(--muted);font-size:13px">Tallas: S M L</div>
      <button class="btn add" data-id="${p.id}">Agregar</button>
    </div>
  `;
  productsEl.appendChild(card);
});

/* cart logic */
let cart = JSON.parse(localStorage.getItem('lunnetti_cart')||'[]');
const cartCount = document.getElementById('cart-count');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const closeCart = document.getElementById('close-cart');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const closeCheckout = document.getElementById('close-checkout');
const checkoutForm = document.getElementById('checkout-form');
const checkoutSuccess = document.getElementById('checkout-success');
const closeSuccess = document.getElementById('close-success');

function saveCart(){ localStorage.setItem('lunnetti_cart', JSON.stringify(cart)); renderCart(); }

function addToCart(id){
  const prod = PRODUCTS.find(p=>p.id===id);
  if(!prod) return;
  const existing = cart.find(i=>i.id===id);
  if(existing) existing.qty++;
  else cart.push({id:prod.id, title:prod.title, price:prod.price, img:prod.img, qty:1});
  saveCart();
  flashCart();
}

function flashCart(){
  cartBtn.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:220});
  renderCart();
}

function renderCart(){
  cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
  cartItemsEl.innerHTML = '';
  if(cart.length===0){
    cartItemsEl.innerHTML = '<p style="color:var(--muted)">Tu carrito está vacío.</p>';
    cartTotalEl.textContent = formatMXN(0);
    return;
  }
  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img src="${item.img}" alt="${item.title}">
      <div class="meta">
        <strong>${item.title}</strong>
        <small>${formatMXN(item.price)} · Cantidad: <input type="number" min="1" value="${item.qty}" data-id="${item.id}" class="qty-input" style="width:58px;padding:6px;border-radius:6px;border:1px solid #eee"></small>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700">${formatMXN(item.price * item.qty)}</div>
        <button class="btn remove" data-id="${item.id}" style="margin-top:8px">Eliminar</button>
      </div>
    `;
    cartItemsEl.appendChild(el);
  });
  const total = cart.reduce((s,i)=>s + i.price * i.qty,0);
  cartTotalEl.textContent = formatMXN(total);
  attachCartEvents();
}

function attachCartEvents(){
  document.querySelectorAll('.remove').forEach(btn=>{
    btn.onclick = ()=>{ cart = cart.filter(i=>i.id!==btn.dataset.id); saveCart(); };
  });
  document.querySelectorAll('.qty-input').forEach(inp=>{
    inp.onchange = ()=>{
      const id = inp.dataset.id;
      const v = parseInt(inp.value) || 1;
      const it = cart.find(i=>i.id===id);
      if(it){ it.qty = Math.max(1,v); saveCart(); }
    };
  });
}

/* add-to-cart buttons */
document.body.addEventListener('click', e => {
  if(e.target.matches('.add')) addToCart(e.target.dataset.id);
});

cartBtn.addEventListener('click', ()=>{ cartModal.setAttribute('aria-hidden','false'); });
closeCart.addEventListener('click', ()=>{ cartModal.setAttribute('aria-hidden','true'); });
checkoutBtn.addEventListener('click', ()=>{
  cartModal.setAttribute('aria-hidden','true');
  checkoutModal.setAttribute('aria-hidden','false');
});
closeCheckout.addEventListener('click', ()=>{ checkoutModal.setAttribute('aria-hidden','true'); });

checkoutForm.addEventListener('submit', e=>{
  e.preventDefault();
  // Simulate order processing
  checkoutForm.hidden = true;
  checkoutSuccess.hidden = false;
  // "clear" cart
  cart = [];
  saveCart();
});

closeSuccess.addEventListener('click', ()=>{
  checkoutModal.setAttribute('aria-hidden','true');
  checkoutForm.hidden = false;
  checkoutSuccess.hidden = true;
});

/* click outside to close modals */
window.addEventListener('click', e=>{
  if(e.target === cartModal) cartModal.setAttribute('aria-hidden','true');
  if(e.target === checkoutModal) checkoutModal.setAttribute('aria-hidden','true');
});

// initialize
renderCart();
