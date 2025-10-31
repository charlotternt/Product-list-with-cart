let cart = [];
let products = [];

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
});

async function loadProducts() {
  try {
    const response = await fetch('./data.json');
    products = await response.json();
    renderProducts();
  } catch (error) {
    console.error('Erreur lors du chargement des produits:', error);
  }
}

function renderProducts() {
  const container = document.querySelector('.products-container');
  
  container.innerHTML = products.map((product, index) => `
    <div class="card" data-product-index="${index}">
      <div class="image-container">
        <picture>
          <source media="(max-width: 767px)" srcset="${product.image.mobile}">
          <source media="(max-width: 1023px)" srcset="${product.image.tablet}">
          <img src="${product.image.desktop}" alt="${product.name}">
        </picture>
        <button class="add-to-cart-btn" data-index="${index}">
          <img src="./assets/images/icon-add-to-cart.svg" alt="cart icon">
          Add to Cart
        </button>
      </div>
      <p class="category">${product.category}</p>
      <p class="name">${product.name}</p>
      <p class="price">$${product.price.toFixed(2)}</p>
    </div>
  `).join('');
  
  attachCartEvents();
}

function attachCartEvents() {
  document.querySelectorAll('.add-to-cart-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.dataset.index);
      addToCart(index);
    });
  });
}

function addToCart(productIndex) {
  const product = products[productIndex];
  const existingItem = cart.find(item => item.index === productIndex);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      index: productIndex,
      quantity: 1
    });
  }
  
  updateCartDisplay();
  updateButtonState(productIndex);
}

function increaseQuantity(productIndex) {
  const item = cart.find(item => item.index === productIndex);
  if (item) {
    item.quantity += 1;
    updateCartDisplay();
    updateButtonState(productIndex);
  }
}

function decreaseQuantity(productIndex) {
  const item = cart.find(item => item.index === productIndex);
  if (item) {
    item.quantity -= 1;
    if (item.quantity === 0) {
      removeFromCart(productIndex);
    } else {
      updateCartDisplay();
      updateButtonState(productIndex);
    }
  }
}


function removeFromCart(productIndex) {
  cart = cart.filter(item => item.index !== productIndex);
  updateCartDisplay();
  updateButtonState(productIndex);
}

function updateButtonState(productIndex) {
  const card = document.querySelector(`[data-product-index="${productIndex}"]`);
  const cartItem = cart.find(item => item.index === productIndex);
  const imageContainer = card.querySelector('.image-container');
  
  if (cartItem) {
    card.classList.add('active');
    imageContainer.innerHTML = `
      <picture>
        <source media="(max-width: 767px)" srcset="${products[productIndex].image.mobile}">
        <source media="(max-width: 1023px)" srcset="${products[productIndex].image.tablet}">
        <img src="${products[productIndex].image.desktop}" alt="${products[productIndex].name}">
      </picture>
      <div class="quantity-controls">
        <button class="quantity-btn decrease" data-index="${productIndex}">
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="2" fill="none" viewBox="0 0 10 2">
            <path fill="currentColor" d="M0 .375h10v1.25H0V.375Z"/>
          </svg>
        </button>
        <span class="quantity-display">${cartItem.quantity}</span>
        <button class="quantity-btn increase" data-index="${productIndex}">
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
            <path fill="currentColor" d="M10 4.375H5.625V0h-1.25v4.375H0v1.25h4.375V10h1.25V5.625H10v-1.25Z"/>
          </svg>
        </button>
      </div>
    `;
    
    imageContainer.querySelector('.decrease').addEventListener('click', () => decreaseQuantity(productIndex));
    imageContainer.querySelector('.increase').addEventListener('click', () => increaseQuantity(productIndex));
  } else {
    card.classList.remove('active');
    imageContainer.innerHTML = `
      <picture>
        <source media="(max-width: 767px)" srcset="${products[productIndex].image.mobile}">
        <source media="(max-width: 1023px)" srcset="${products[productIndex].image.tablet}">
        <img src="${products[productIndex].image.desktop}" alt="${products[productIndex].name}">
      </picture>
      <button class="add-to-cart-btn" data-index="${productIndex}">
        <img src="./assets/images/icon-add-to-cart.svg" alt="cart icon">
        Add to Cart
      </button>
    `;
    
    imageContainer.querySelector('.add-to-cart-btn').addEventListener('click', () => addToCart(productIndex));
  }
}

function updateCartDisplay() {
  const cartElement = document.querySelector('.cart');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  if (cart.length === 0) {
    cartElement.innerHTML = `
      <h2>Your Cart (0)</h2>
      <div class="cart-empty">
        <img 
          src="./assets/images/illustration-empty-cart.svg" 
          alt="Empty cart illustration"
        />
        <p>Your added items will appear here</p>
      </div>
    `;
    return;
  }
  
  const cartItemsHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <div class="cart-item-details">
          <span class="cart-item-quantity">${item.quantity}x</span>
          <span class="cart-item-price">@ $${item.price.toFixed(2)}</span>
          <span class="cart-item-total">$${(item.quantity * item.price).toFixed(2)}</span>
        </div>
      </div>
      <button class="remove-item" data-index="${item.index}" aria-label="Remove ${item.name}">
        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
          <path fill="#CAAFA7" d="M8.375 9.375 5 6 1.625 9.375l-1-1L4 5 .625 1.625l1-1L5 4 8.375.625l1 1L6 5l3.375 3.375-1 1Z"/>
        </svg>
      </button>
    </div>
  `).join('');
  
  const total = cart.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  
  cartElement.innerHTML = `
    <h2>Your Cart (${totalItems})</h2>
    <div class="cart-items">
      ${cartItemsHTML}
    </div>
    <div class="cart-total">
      <span>Order Total</span>
      <span class="total-price">$${total.toFixed(2)}</span>
    </div>
    <div class="carbon-neutral">
      <img src="./assets/images/icon-carbon-neutral.svg" alt="Carbon neutral delivery">
      <p>This is a <strong>carbon-neutral</strong> delivery</p>
    </div>
    <button class="confirm-order-btn">Confirm Order</button>
  `;
  
  attachRemoveEvents();
  attachConfirmEvent();
}

function attachRemoveEvents() {
  document.querySelectorAll('.remove-item').forEach(button => {
    button.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.dataset.index);
      removeFromCart(index);
    });
  });
}

function attachConfirmEvent() {
  const confirmBtn = document.querySelector('.confirm-order-btn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', confirmOrder);
  }
}

function confirmOrder() {
  const total = cart.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  alert(`Order confirmed!\n\nTotal: $${total.toFixed(2)}\nItems: ${cart.length}`);

  cart = [];
  updateCartDisplay();

  products.forEach((_, index) => updateButtonState(index));
}

function confirmOrder() {
  const modal = document.getElementById('orderModal');
  const modalItems = document.getElementById('modalItems');
  const modalTotal = document.getElementById('modalTotal');

  const modalItemsHTML = cart.map(item => `
    <div class="modal-item">
      <img 
        src="${item.image.thumbnail}" 
        alt="${item.name}" 
        class="modal-item-image"
      />
      <div class="modal-item-info">
        <p class="modal-item-name">${item.name}</p>
        <div class="modal-item-details">
          <span class="modal-item-quantity">${item.quantity}x</span>
          <span class="modal-item-price">@ $${item.price.toFixed(2)}</span>
        </div>
      </div>
      <span class="modal-item-total">$${(item.quantity * item.price).toFixed(2)}</span>
    </div>
  `).join('');

  const total = cart.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  modalItems.innerHTML = modalItemsHTML;
  modalTotal.textContent = `$${total.toFixed(2)}`;

  modal.classList.add('active');

  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = document.getElementById('orderModal');

  modal.classList.remove('active');
  
  document.body.style.overflow = 'auto';
  
  cart = [];
  updateCartDisplay();
  
  products.forEach((_, index) => updateButtonState(index));
}

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  
  const startNewOrderBtn = document.getElementById('startNewOrder');
  if (startNewOrderBtn) {
    startNewOrderBtn.addEventListener('click', closeModal);
  }
  
  const modalOverlay = document.getElementById('orderModal');
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });
});
