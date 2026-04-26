// i18n básica (pt e en)
const translations = {
  pt: {
    'nav.home': 'Início',
    'nav.products': 'Produtos',
    'nav.checkout': 'Finalizar',
    'hero.title': 'Bem-vindo à nossa loja',
    'hero.subtitle': 'Produtos de qualidade com entrega rápida.',
    'search': '🔎 Pesquisar',
    'cart.title': 'Carrinho',
    'cart.checkout': 'Finalizar compra',
  },
  en: {
    'nav.home': 'Home',
    'nav.products': 'Products',
    'nav.checkout': 'Checkout',
    'hero.title': 'Welcome to our store',
    'hero.subtitle': 'Quality products with fast delivery.',
    'search': '🔎 Search',
    'cart.title': 'Cart',
    'cart.checkout': 'Checkout',
  }
};

let currentLang = 'pt';
const cartKey = 'cart';
let CART = [];

function t(key) {
  return translations[currentLang][key] ?? key;
}

// Aplicar traduções no carregamento
function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
}

// Carregar estado do carrinho
function loadCart() {
  const saved = localStorage.getItem(cartKey);
  CART = saved ? JSON.parse(saved) : [];
  renderCartCount();
  renderCartPanel();
}

// Salvar carrinho
function saveCart() {
  localStorage.setItem(cartKey, JSON.stringify(CART));
  renderCartCount();
  renderCartPanel();
}

// Contador de itens no carrinho
function renderCartCount() {
  const count = CART.reduce((acc, item) => acc + item.qty, 0);
  document.getElementById('cartCount').textContent = count;
}

// Encontrar produto por id
function findProduct(id) {
  return window.PRODUCTS.find(p => p.id === id);
}

// Adicionar ao carrinho
function addToCart(id, qty = 1) {
  const p = findProduct(id);
  if (!p) return;
  const idx = CART.findIndex(i => i.id === id);
  if (idx >= 0) {
    CART[idx].qty += qty;
  } else {
    CART.push({ id, qty });
  }
  saveCart();
}

// Remover item do carrinho
function removeFromCart(id) {
  CART = CART.filter(i => i.id !== id);
  saveCart();
}

// Alterar quantidade
function updateQty(id, delta) {
  const item = CART.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else saveCart();
}

// Render de produtos
function renderProducts(filter = '') {
  const container = document.getElementById('produtos');
  const search = document.getElementById('search').value.toLowerCase();
  const category = document.querySelectorAll('.category-chip.active').length
    ? Array.from(document.querySelectorAll('.category-chip.active')).map(el => el.dataset.cat)
    : [];

  container.innerHTML = '';
  const items = window.PRODUCTS.filter(p => {
    const fitsSearch = p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search);
    const fitsCat = category.length ? category.includes(p.category) : true;
    return fitsSearch && fitsCat;
  });

  items.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}" class="card-image" />
      <div class="card-content">
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description}</p>
        <div class="card-meta">
          <span class="price">R$ ${p.price.toFixed(2)}</span>
          <span class="stock">${p.stock} em estoque</span>
        </div>
        <button class="btn-primary add-to-cart" data-id="${p.id}">Adicionar ao carrinho</button>
      </div>
    `;
    container.appendChild(card);
  });

  // Eventos de adicionar ao carrinho
  container.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id, 1));
  });
}

// Render das categorias (chips)
function renderCategories() {
  const container = document.getElementById('categories');
  const cats = Array.from(new Set(window.PRODUCTS.map(p => p.category)));
  container.innerHTML = '';
  cats.forEach(c => {
    const chip = document.createElement('button');
    chip.className = 'category-chip';
    chip.dataset.cat = c;
    chip.textContent = c;
    chip.addEventListener('click', () => {
      chip.classList.toggle('active');
      renderProducts();
    });
    container.appendChild(chip);
  });
}

// Carrinho painel
function renderCartPanel() {
  const panel = document.getElementById('cartItems');
  panel.innerHTML = '';
  if (!CART.length) {
    panel.innerHTML = '<p class="empty">O carrinho está vazio.</p>';
    document.getElementById('cartTotal').textContent = 'Total: R$ 0,00';
    return;
  }

  CART.forEach(item => {
    const p = findProduct(item.id);
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <span class="cart-item-name">${p.name}</span>
      <div class="cart-qty-controls">
        <button class="qty-btn" data-id="${p.id}" data-delta="-1">-</button>
        <span class="qty">${item.qty}</span>
        <button class="qty-btn" data-id="${p.id}" data-delta="1">+</button>
      </div>
      <span class="cart-item-price">R$ ${(p.price * item.qty).toFixed(2)}</span>
      <button class="remove-btn" data-id="${p.id}">Remover</button>
    `;
    panel.appendChild(row);
  });

  // eventos de qty
  panel.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => updateQty(btn.dataset.id, parseInt(btn.dataset.delta)));
  });
  // remover
  panel.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
  });

  // total
  const total = CART.reduce((sum, item) => {
    const p = findProduct(item.id);
    return sum + p.price * item.qty;
  }, 0);
  document.getElementById('cartTotal').textContent = `Total: R$ ${total.toFixed(2)}`;
}

// UI helpers
function openCart() {
  renderCartPanel();
  document.getElementById('cartPanel').hidden = false;
}
function closeCart() {
  document.getElementById('cartPanel').hidden = true;
}

// inicialização
document.addEventListener('DOMContentLoaded', () => {
  applyTranslations();
  loadCart();
  renderCategories();
  renderProducts();

  // busca
  document.getElementById('search').addEventListener('input', () => renderProducts());

  // abrir/fechar carrinho
  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);

  // idioma
  document.getElementById('langBtn').addEventListener('click', () => {
    currentLang = currentLang === 'pt' ? 'en' : 'pt';
    document.getElementById('langBtn').textContent = currentLang === 'pt' ? 'PT' : 'EN';
    applyTranslations();
  });
  // inicializa o botão de idioma
  document.getElementById('langBtn').textContent = currentLang === 'pt' ? 'PT' : 'EN';
});
