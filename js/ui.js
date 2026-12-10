import { state, formatPrice, getCart } from './store.js';

// Shorthand helper for document.getElementById
export const $ = id => document.getElementById(id);

// Escapes special HTML characters to prevent XSS injection
const esc = str => String(str).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Generates HTML markup for a single book card
export const bookCardHTML = b => `
    <article class="card" data-book-id="${esc(b.id)}">
        <div class="card-clickable" data-action="details" data-id="${esc(b.id)}" title="Click for book details">
            ${b.image
                ? `<img src="${esc(b.image)}" alt="Cover of ${esc(b.title)}">`
                : `<div class="cover-placeholder" role="img" aria-label="Cover for ${esc(b.title)}">${esc(b.title)}<span>${esc(b.author)}</span></div>`}
            <h3>${esc(b.title)}</h3>
            <p>Author: ${esc(b.author)}</p>
            <span class="genre-tag">${esc(b.genre)}</span>
            <p class="price">${formatPrice(b.price)}</p>
        </div>
        <div class="card-actions">
            <button type="button" class="btn-add-cart" data-action="add" data-id="${esc(b.id)}">Add to Cart</button>
            <button type="button" class="btn-details" data-action="details" data-id="${esc(b.id)}" aria-label="Details for ${esc(b.title)}">Info</button>
        </div>
    </article>`;

let toastTimer = null; // Stores active timeout ID for toast auto-hide
// Displays a temporary notification message at the bottom/corner of the screen
export const showToast = msg => {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = msg; // Set notification text
    toast.classList.add('show'); // Make toast visible
    clearTimeout(toastTimer); // Reset previous timer if triggered rapidly
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200); // Hide after 2.2 seconds
};

// Populates the infinite-scroll Top Sellers carousel and its seamless clone
export const renderTopSellers = () => {
    const html = state.books.slice(0, 10).map(bookCardHTML).join(''); // Render first 10 books
    if ($('carousel-group-primary')) $('carousel-group-primary').innerHTML = html; // Fill primary track
    if ($('carousel-group-clone')) $('carousel-group-clone').innerHTML = html; // Fill duplicate track
};

// Filters, sorts, and renders the main book collection grid
export const renderCollection = () => {
    const grid = $('collection-grid');
    if (!grid) return;

    if ($('collection-genre-select')) $('collection-genre-select').value = state.genre; // Sync dropdown
    document.querySelectorAll('.genre-button').forEach(btn =>
        btn.classList.toggle('active', btn.dataset.genre === state.genre) // Highlight active genre pill
    );

    // Filter books by selected genre (case-insensitive)
    let list = state.genre === 'all'
        ? [...state.books]
        : state.books.filter(b => b.genre.toLowerCase() === state.genre.toLowerCase());

    // Sort functions mapped by sort key
    const sorters = {
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        'title-asc': (a, b) => a.title.localeCompare(b.title)
    };
    if (sorters[state.sort]) list.sort(sorters[state.sort]); // Apply sort if not 'default'

    grid.innerHTML = list.map(bookCardHTML).join(''); // Render filtered & sorted cards
    if ($('collection-count')) $('collection-count').textContent = `Showing ${list.length} of ${state.books.length} books`; // Update counter
};

// Searches books by title, author, genre, or ISBN and displays live results
export const runSearch = raw => {
    const box = $('search-results');
    const q = raw.trim().toLowerCase(); // Normalize search query
    if (!box) return;
    if (!q) return box.classList.remove('show'), (box.innerHTML = ''); // Hide results if query is empty

    // Find all books matching query across 4 fields
    const matches = state.books.filter(b =>
        [b.title, b.author, b.genre].some(f => f.toLowerCase().includes(q)) || b.isbn.includes(q)
    );

    box.classList.add('show'); // Show search dropdown/panel
    box.innerHTML = matches.length
        ? `<p class="search-message">Found ${matches.length} result${matches.length === 1 ? '' : 's'} for "${esc(raw)}":</p>
           <div class="search-grid">${matches.map(bookCardHTML).join('')}</div>`
        : `<p class="search-message">No books found matching "${esc(raw)}".</p>`; // Empty state message
};

// Updates cart badge count, subtotal, and drawer item list
export const updateCartUI = () => {
    const cart = getCart(); // Retrieve current cart items
    const qty = cart.reduce((sum, i) => sum + i.qty, 0); // Calculate total item count
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0); // Calculate total USD price

    if ($('nav-cart-count')) $('nav-cart-count').textContent = qty; // Update navbar badge
    if ($('cart-subtotal')) $('cart-subtotal').textContent = formatPrice(subtotal); // Update formatted subtotal

    const list = $('cart-items-list');
    if (!list) return;

    // Render empty state or list of cart items
    list.innerHTML = cart.length ? cart.map(i => `
        <div class="cart-item">
            ${i.image ? `<img src="${esc(i.image)}" alt="${esc(i.title)}">` : `<div class="cart-item-placeholder">${esc(i.title)}</div>`}
            <div class="cart-item-info">
                <p class="cart-item-title">${esc(i.title)}</p>
                <p class="cart-item-price">${formatPrice(i.price)} each</p>
                <div class="qty-controls">
                    <button type="button" class="qty-btn" data-cart-action="dec" data-id="${esc(i.id)}" aria-label="Decrease quantity">-</button>
                    <span>${i.qty}</span>
                    <button type="button" class="qty-btn" data-cart-action="inc" data-id="${esc(i.id)}" aria-label="Increase quantity">+</button>
                    <button type="button" class="remove-item-btn" data-cart-action="remove" data-id="${esc(i.id)}">Remove</button>
                </div>
            </div>
        </div>`).join('')
        : `<div class="cart-empty"><p>Your cart is currently empty.</p><p>Browse our Top Sellers or Collection to add books!</p></div>`;
};

// Updates the currency toggle button label
export const updateCurrencyButton = () => {
    if ($('currency-toggle-btn')) {
        $('currency-toggle-btn').textContent = state.currency === 'MUR' ? 'Currency: MUR (Rs)' : 'Currency: USD ($)';
    }
};

// Syncs backdrop visibility depending on whether cart drawer or book modal is open
const syncBackdrop = () => {
    const anyOpen = $('cart-drawer')?.classList.contains('open') || $('book-modal')?.classList.contains('open');
    $('overlay-backdrop')?.classList.toggle('open', Boolean(anyOpen));
};

// Opens or closes the slide-out cart drawer
export const toggleCart = open => {
    if (open) toggleModal(false); // Ensure modal is closed before opening cart
    $('cart-drawer')?.classList.toggle('open', open);
    syncBackdrop();
};

// Opens or closes the book details modal (populates data if bookId is passed)
export const toggleModal = (open, bookId = null) => {
    const modal = $('book-modal');
    if (!modal) return;

    if (open && bookId) {
        const b = state.books.find(x => x.id === bookId); // Look up selected book
        if (!b) return;
        $('modal-book-title').textContent = b.title;
        $('modal-book-author').textContent = b.author;
        $('modal-book-genre').textContent = b.genre;
        $('modal-book-isbn').textContent = b.isbn;
        $('modal-book-desc').textContent = b.description || 'Available in paperback and hardcover at The Reading Corner.';
        $('modal-book-price').textContent = formatPrice(b.price);
        $('modal-image-wrap').innerHTML = b.image
            ? `<img src="${esc(b.image)}" alt="Cover of ${esc(b.title)}">`
            : `<div class="cover-placeholder">${esc(b.title)}<span>${esc(b.author)}</span></div>`;
        $('modal-add-btn').dataset.id = b.id; // Attach book ID to modal's Add button
        toggleCart(false); // Ensure cart is closed before opening modal
    }
    modal.classList.toggle('open', open);
    syncBackdrop();
};
