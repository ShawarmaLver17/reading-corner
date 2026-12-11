 //importing functions from other files to be used in main.js
import { loadBooks } from './data.js'; //loading book list
import { state, formatPrice, toggleCurrency, getCart, addToCart, changeQty, removeFromCart, clearCart } from './store.js'; //loading data for cart,currency,filters
import { $, showToast, renderTopSellers, renderCollection, runSearch, updateCartUI, updateCurrencyButton, toggleCart, toggleModal } from './ui.js'; //calls right functions for respective buttons or interactions

// Attach an event listener to add interactions by element id (skips missing elements using "?")
const on = (id, event, fn) => $(id)?.addEventListener(event, fn);

// Re-render everything that shows prices or cart counts
const refreshAll = () => {
    renderTopSellers();
    renderCollection();
    updateCartUI();
    updateCurrencyButton();
    const q = $('search-input')?.value || ''; //checking whether search box is empty or not
    if (q.trim()) runSearch(q); // keep search results' prices up to date and finds book 
};

// Add a book to the cart and show a toast (small message)
const add = id => {
    const book = addToCart(id);// adds book in cart or increments its quantity if already there
    if (book) showToast(`Added "${book.title}" to cart`);// if book is found and added, this toast is displayed
    updateCartUI();
};

// Briefly change a button to "Added!"
const flash = btn => {
    const prev = btn.textContent; // saves button's current text
    btn.classList.add('added'); // adds the CSS class added to the button
    btn.textContent = 'Added!'; // gives the button the different CSS style breifly 
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = prev; }, 800); // a function to make the change only .8s
};

const closeAll = () => { toggleCart(false); toggleModal(false); };// function to close cart drawer and book details

// Cart +, - and Remove buttons
const cartActions = {
    inc: id => changeQty(id, 1),
    dec: id => changeQty(id, -1),
    remove: removeFromCart
};

// checkout button
const checkout = () => {
    const cart = getCart(); // fetched the current cart
    const banner = $('checkout-banner'); // finds the box in the cart showing confirmation message
    if (!banner) return;
    if (!cart.length) return showToast('Add at least one book before checking out.');// validation check

    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);// calculates total with initial sum=0
    banner.textContent = `Order confirmed! Thank you for shopping at The Reading Corner (${formatPrice(total)}).`;
    banner.classList.add('show');
    clearCart();
    updateCartUI();
};

// init is the function that starts the whole page, it runs once when the HTML has loaded
// async is needed to use await for slow tasks like loading a file
async function init() {
    state.books = await loadBooks();
    refreshAll();

    // One click handler for book cards and cart items
    document.addEventListener('click', e => { //e is the event object, the browser creates it for each click and it describes what happened
        const el = e.target.closest('[data-action]'); // e.target is the exact element clicked, ensuring a proper area to click on image
        if (el) {
            const { id, action } = el.dataset;
            if (action === 'add') { add(id); flash(el); }
            if (action === 'details') toggleModal(true, id);
            return;
        }
        // checking if clicks are in for the cart buttons
        const cartEl = e.target.closest('[data-cart-action]');
        if (cartEl) {
            cartActions[cartEl.dataset.cartAction]?.(cartEl.dataset.id);
            updateCartUI();
        }
    });

    // Search
    const search = $('search-input');
    on('search-form', 'submit', e => { e.preventDefault(); runSearch(search.value); });// prevents the page from being reloaded but finds book(s) instead
    on('search-input', 'input', () => runSearch(search.value)); // updates search with every character typed in
    on('clear-search-btn', 'click', () => { search.value = ''; runSearch(''); search.focus(); });// reset the search bar

    // Genre buttons (click again to show all) and dropdowns
    document.querySelectorAll('.genre-button').forEach(btn => btn.addEventListener('click', e => { // finds all elements with class genre-button, gives each button its own listener
        e.preventDefault();
        const g = btn.dataset.genre || 'all';// defaults tthe genre to all until changed
        state.genre = state.genre === g ? 'all' : g;// if new genre selected is same as old one, switch to all
        renderCollection();// redraws the book grid accordingly
        $('collection')?.scrollIntoView({ behavior: 'smooth' });// scrolls page to results
    }));
    on('collection-genre-select', 'change', e => { state.genre = e.target.value; renderCollection(); });
    on('collection-sort-select', 'change', e => { state.sort = e.target.value; renderCollection(); });

    // Currency
    on('currency-toggle-btn', 'click', () => { toggleCurrency(); refreshAll(); });

    // Cart drawer and book modal
    on('open-cart-btn', 'click', () => toggleCart(true));
    on('close-cart-btn', 'click', () => toggleCart(false));
    on('close-modal-btn', 'click', () => toggleModal(false));
    on('overlay-backdrop', 'click', closeAll);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
    on('modal-add-btn', 'click', e => { add(e.currentTarget.dataset.id); toggleModal(false); });

    // Cart buttons
    on('clear-cart-btn', 'click', () => { clearCart(); updateCartUI(); $('checkout-banner')?.classList.remove('show'); });
    on('checkout-btn', 'click', checkout);

    if (location.hash === '#open-cart') toggleCart(true);
}

document.addEventListener('DOMContentLoaded', init);// running init once the browser read the HTML
