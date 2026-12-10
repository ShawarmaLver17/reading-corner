import { loadBooks } from './data.js';
import { state, formatPrice, toggleCurrency, getCart, addToCart, changeQty, removeFromCart, clearCart } from './store.js';
import { $, showToast, renderTopSellers, renderCollection, runSearch, updateCartUI, updateCurrencyButton, toggleCart, toggleModal } from './ui.js';

// Re-renders all UI sections that display prices or cart counts
const refreshAll = () => {
    renderTopSellers();
    renderCollection();
    updateCartUI();
    updateCurrencyButton();
    const q = $('search-input')?.value || '';
    if (q.trim()) runSearch(q); // Re-run search if active so prices update
};

// Main initialization function
async function init() {
    state.books = await loadBooks(); // Load XML or fallback books into state
    refreshAll(); // Render initial UI

    // Global click delegation for book cards and cart item buttons
    document.addEventListener('click', e => {
        const actEl = e.target.closest('[data-action]'); // Check for card Add/Details click
        if (actEl) {
            const { id, action } = actEl.dataset;
            if (action === 'add') {
                const book = addToCart(id); // Add item to storage
                if (book) showToast(`Added "${book.title}" to cart`);
                updateCartUI(); // Refresh cart badge and list
                const prev = actEl.textContent;
                actEl.classList.add('added'); // Visual feedback state
                actEl.textContent = 'Added!';
                setTimeout(() => { actEl.classList.remove('added'); actEl.textContent = prev; }, 800); // Revert button after 0.8s
            } else if (action === 'details') {
                toggleModal(true, id); // Open details modal
            }
            return;
        }

        const cartEl = e.target.closest('[data-cart-action]'); // Check for cart +, -, or Remove click
        if (cartEl) {
            const { id, cartAction } = cartEl.dataset;
            if (cartAction === 'inc') changeQty(id, 1); // Increase quantity
            if (cartAction === 'dec') changeQty(id, -1); // Decrease quantity
            if (cartAction === 'remove') removeFromCart(id); // Delete item
            updateCartUI(); // Refresh cart display
        }
    });

    // Search form submit, live typing, and clear button
    const searchInput = $('search-input');
    $('search-form')?.addEventListener('submit', e => { e.preventDefault(); runSearch(searchInput.value); });
    searchInput?.addEventListener('input', () => runSearch(searchInput.value));
    $('clear-search-btn')?.addEventListener('click', () => {
        searchInput.value = ''; // Clear text
        runSearch(''); // Hide results
        searchInput.focus(); // Return focus to input
    });

    // Genre filter buttons (toggles off if clicked twice) and smooth scroll
    document.querySelectorAll('.genre-button').forEach(btn => btn.addEventListener('click', e => {
        e.preventDefault();
        const g = btn.dataset.genre || 'all';
        state.genre = state.genre === g ? 'all' : g; // Toggle filter
        renderCollection();
        $('collection')?.scrollIntoView({ behavior: 'smooth' }); // Scroll to collection grid
    }));

    // Genre and Sort <select> dropdown listeners
    $('collection-genre-select')?.addEventListener('change', e => { state.genre = e.target.value; renderCollection(); });
    $('collection-sort-select')?.addEventListener('change', e => { state.sort = e.target.value; renderCollection(); });

    // Currency toggle button (USD <-> MUR)
    $('currency-toggle-btn')?.addEventListener('click', () => { toggleCurrency(); refreshAll(); });

    // Drawer & Modal open/close controls
    $('open-cart-btn')?.addEventListener('click', () => toggleCart(true));
    $('close-cart-btn')?.addEventListener('click', () => toggleCart(false));
    $('close-modal-btn')?.addEventListener('click', () => toggleModal(false));
    $('overlay-backdrop')?.addEventListener('click', () => { toggleCart(false); toggleModal(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { toggleCart(false); toggleModal(false); } }); // Close on Escape key

    // Modal "Add to Cart" button
    $('modal-add-btn')?.addEventListener('click', e => {
        const book = addToCart(e.currentTarget.dataset.id);
        if (book) showToast(`Added "${book.title}" to cart`);
        updateCartUI();
        toggleModal(false); // Close modal after adding
    });

    // Clear Cart button
    $('clear-cart-btn')?.addEventListener('click', () => {
        clearCart();
        updateCartUI();
        $('checkout-banner')?.classList.remove('show'); // Hide confirmation banner if visible
    });

    // Checkout button
    $('checkout-btn')?.addEventListener('click', () => {
        const cart = getCart();
        const banner = $('checkout-banner');
        if (!banner) return;
        if (!cart.length) return showToast('Add at least one book before checking out.'); // Prevent empty checkout

        const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0); // Calculate final order total
        banner.textContent = `Order confirmed! Thank you for shopping at The Reading Corner (${formatPrice(total)}).`;
        banner.classList.add('show'); // Show order confirmation
        clearCart(); // Empty cart
        updateCartUI();
    });

    // Automatically open cart if URL hash is #open-cart
    if (window.location.hash === '#open-cart') toggleCart(true);
}

// Start app when HTML document is fully parsed
document.addEventListener('DOMContentLoaded', init);
