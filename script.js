
const products = [
    {
        id: 1,
        name: "chic robe",
        price: 7000,
        image: "ROBE2.jpeg",
        description: "."
    },
    {
        id: 2,
        name: "chic robe",
        price: 8000,
        image: "ROBE1.jpeg",
        description: "."
    },
    {
        id: 3,
        name: "chic robe",
        price: 8000,
        image: "ROBE3.jpeg",
        description: "."
    },
    {
        id: 1,
        name: "chic robe",
        price: 10000,
        image: "ROBE5.jpeg",
        description: "."
    }
];


let cart = [];


function loadCart() {
    const savedCart = localStorage.getItem('kasCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    updateCartDisplay();
    updateCartCount();
}

// Sauvegarder le panier
function saveCart() {
    localStorage.setItem('kasCart', JSON.stringify(cart));
}

// Ajouter au panier
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
    updateCartCount();
    showNotification(`${product.name} ajouté au panier !`);
}

// Supprimer du panier
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    updateCartCount();
}

// Mettre à jour la quantité
function updateQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartDisplay();
            updateCartCount();
        }
    }
}

// Calculer le total
function calculateTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Mettre à jour l'affichage du panier
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
        if (cartTotal) cartTotal.textContent = '0 FCFA';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">${item.price.toLocaleString()} FCFA</div>
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                    <span class="cart-item-remove" onclick="removeFromCart(${item.id})">
                        <i class="las la-trash"></i>
                    </span>
                </div>
            </div>
        </div>
    `).join('');
    
    if (cartTotal) cartTotal.textContent = calculateTotal().toLocaleString() + ' FCFA';
}

// Mettre à jour le compteur du panier
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCount = document.getElementById('cartCount');
    if (cartCount) cartCount.textContent = count;
}

// Afficher les produits
function displayProducts() {
    const container = document.getElementById('productsContainer');
    if (!container) return;
    
    container.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">${product.price.toLocaleString()} FCFA</div>
                <p class="product-desc">${product.description.substring(0, 80)}...</p>
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    <i class="las la-shopping-cart"></i> Ajouter au panier
                </button>
            </div>
        </div>
    `).join('');
}

// Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Ouvrir le panier
function openCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartSidebar) cartSidebar.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('active');
}

// Fermer le panier
function closeCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartSidebar) cartSidebar.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('active');
}

// Créer le modal de commande
function showCheckoutModal() {
    if (cart.length === 0) {
        showNotification('Votre panier est vide !');
        return;
    }
    
    const total = calculateTotal();
    const modal = document.getElementById('checkoutModal');
    
    if (modal) {
        modal.classList.add('active');
        updateModalTotal(total);
    } else {
        createCheckoutModal(total);
    }
}

function updateModalTotal(total) {
    const totalSpan = document.getElementById('modalTotal');
    if (totalSpan) totalSpan.textContent = total.toLocaleString() + ' FCFA';
}

function createCheckoutModal(total) {
    const modal = document.createElement('div');
    modal.id = 'checkoutModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h3>Valider votre commande</h3>
            <p>Total: <strong id="modalTotal">${total.toLocaleString()} FCFA</strong></p>
            <input type="text" id="customerName" placeholder="Votre nom complet" required>
            <input type="tel" id="customerPhone" placeholder="Votre numéro WhatsApp" required>
            <textarea id="customerAddress" rows="3" placeholder="Votre adresse de livraison"></textarea>
            <button id="submitOrderBtn">Envoyer la commande</button>
        </div>
    `;
    document.body.appendChild(modal);
    modal.classList.add('active');
    
    modal.querySelector('.close-modal').onclick = () => modal.classList.remove('active');
    modal.querySelector('#submitOrderBtn').onclick = () => submitOrder();
}

function submitOrder() {
    const name = document.getElementById('customerName')?.value;
    const phone = document.getElementById('customerPhone')?.value;
    const address = document.getElementById('customerAddress')?.value;
    
    if (!name || !phone) {
        showNotification('Veuillez remplir tous les champs');
        return;
    }
    
    const total = calculateTotal();
    const items = cart.map(item => `${item.name} x${item.quantity} = ${(item.price * item.quantity).toLocaleString()} FCFA`).join('%0A');
    
    const message = `*NOUVELLE COMMANDE KAS BOUTIQUE*%0A%0A*Client:* ${name}%0A*Téléphone:* ${phone}%0A*Adresse:* ${address || 'Non spécifiée'}%0A%0A*Détails de la commande:*%0A${items}%0A%0A*Total:* ${total.toLocaleString()} FCFA%0A%0AMerci pour votre confiance !`;
    
    window.open(`https://wa.me/225078944961?text=${message}`, '_blank');
    
    // Fermer le modal et vider le panier
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.remove('active');
    
    cart = [];
    saveCart();
    updateCartDisplay();
    updateCartCount();
    closeCart();
    showNotification('Commande envoyée ! Vous serez contacté.');
}

// Newsletter
function subscribeNewsletter() {
    const email = document.getElementById('newsletterEmail')?.value;
    if (email && email.includes('@')) {
        showNotification('Merci pour votre abonnement !');
        document.getElementById('newsletterEmail').value = '';
    } else {
        showNotification('Veuillez entrer un email valide');
    }
}

// Recherche
function searchProducts() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase();
    const container = document.getElementById('productsContainer');
    
    if (!container) return;
    
    if (!searchTerm) {
        displayProducts();
        return;
    }
    
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.description.toLowerCase().includes(searchTerm)
    );
    
    if (filteredProducts.length === 0) {
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding: 50px;">Aucun produit trouvé</p>';
    } else {
        container.innerHTML = filteredProducts.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <div class="product-price">${product.price.toLocaleString()} FCFA</div>
                    <p class="product-desc">${product.description.substring(0, 80)}...</p>
                    <button class="add-to-cart" onclick="addToCart(${product.id})">
                        <i class="las la-shopping-cart"></i> Ajouter au panier
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    displayProducts();
    loadCart();
    
    // Événements
    const cartIcon = document.getElementById('cartIcon');
    const closeCartBtn = document.getElementById('closeCart');
    const cartOverlay = document.getElementById('cartOverlay');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const newsletterBtn = document.getElementById('newsletterBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (cartIcon) cartIcon.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
    if (checkoutBtn) checkoutBtn.addEventListener('click', showCheckoutModal);
    if (newsletterBtn) newsletterBtn.addEventListener('click', subscribeNewsletter);
    if (searchInput) searchInput.addEventListener('input', searchProducts);
});