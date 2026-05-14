let cart = [];

function switchTab(cat, btn) {
  document.querySelectorAll('.menu-category').forEach(c => c.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('cat-' + cat).classList.add('active');
  btn.classList.add('active');
}

function addToCart(name, price, emoji) {
  const ex = cart.find(i => i.name === name);
  if (ex) { ex.qty++; } else { cart.push({ name, price, emoji, qty:1 }); }
  updateCart();
  const c = document.getElementById('cartCount');
  c.style.transform = 'scale(1.5)';
  setTimeout(() => c.style.transform = 'scale(1)', 220);
}

function updateCart() {
  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s,i) => s + i.qty, 0);
  const countEl = document.getElementById('cartCount');
  if (count > 0) { countEl.style.display = 'flex'; countEl.textContent = count; }
  else { countEl.style.display = 'none'; }
  document.getElementById('cartTotal').textContent = '$' + total.toFixed(2);
  document.getElementById('checkoutBtn').disabled = cart.length === 0;
  const con = document.getElementById('cartItems');
  if (cart.length === 0) {
    con.innerHTML = '<div class="cart-empty"><span>🐡</span>Your cart is swimming empty.<br>Add something from the menu!</div>';
    return;
  }
  con.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <span class="ci-emoji">${item.emoji}</span>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">$${(item.price * item.qty).toFixed(2)}</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty(${i},-1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${i},1)">+</button>
      </div>
      <button class="remove-btn" onclick="removeItem(${i})">✕</button>
    </div>
  `).join('');
}

function changeQty(i, d) { cart[i].qty += d; if (cart[i].qty <= 0) cart.splice(i,1); updateCart(); }
function removeItem(i) { cart.splice(i,1); updateCart(); }

function openCart() {
  document.getElementById('cartOverlay').classList.add('open');
  document.getElementById('cartDrawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartOverlay').classList.remove('open');
  document.getElementById('cartDrawer').classList.remove('open');
  document.body.style.overflow = '';
}

function openOrderModal() {
  closeCart();
  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  document.getElementById('orderSummaryMini').innerHTML =
    cart.map(i => `<div class="osm-item"><span>${i.emoji} ${i.name} ×${i.qty}</span><span>$${(i.price*i.qty).toFixed(2)}</span></div>`).join('') +
    `<div class="osm-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
  document.getElementById('formView').style.display = 'block';
  document.getElementById('successView').style.display = 'none';
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeOrderModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function toggleDelivery() {
  document.getElementById('deliveryFields').style.display =
    document.getElementById('orderType').value === 'delivery' ? 'block' : 'none';
}

function vf(id, fn, eid) {
  const el = document.getElementById(id);
  const err = document.getElementById(eid || 'err-' + id);
  if (!fn(el.value)) { el.classList.add('invalid'); if(err) err.style.display='block'; return false; }
  el.classList.remove('invalid'); if(err) err.style.display='none'; return true;
}

function placeOrder() {
  let ok = true;
  ok &= vf('firstName', v => v.trim().length > 0);
  ok &= vf('lastName', v => v.trim().length > 0);
  ok &= vf('email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  ok &= vf('phone', v => v.trim().length >= 6);
  if (document.getElementById('orderType').value === 'delivery')
    ok &= vf('address', v => v.trim().length > 0);
  if (!ok) return;
  document.getElementById('successName').textContent =
    document.getElementById('firstName').value + ' ' + document.getElementById('lastName').value;
  document.getElementById('successEmail').textContent = document.getElementById('email').value;
  document.getElementById('orderNum').textContent = 'ORDER #' + Math.floor(100000 + Math.random()*900000);
  document.getElementById('formView').style.display = 'none';
  document.getElementById('successView').style.display = 'block';
}

function resetAll() {
  cart = []; updateCart(); closeOrderModal();
  ['firstName','lastName','email','phone','address','city','zip','notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('invalid'); }
  });
  document.querySelectorAll('.field-error').forEach(e => e.style.display = 'none');
  document.getElementById('deliveryFields').style.display = 'none';
  document.getElementById('orderType').value = 'dine-in';
}

document.querySelectorAll('input, select').forEach(el => {
  el.addEventListener('input', () => {
    el.classList.remove('invalid');
    const err = document.getElementById('err-' + el.id);
    if (err) err.style.display = 'none';
  });
});

document.getElementById('modalOverlay').addEventListener('click', function(e) {
  if (e.target === this) closeOrderModal();
});