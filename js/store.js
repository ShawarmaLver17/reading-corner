const CART_KEY = 'reading_corner_cart_v1'; // localStorage key for shopping cart
const CURR_KEY = 'reading_corner_currency'; // localStorage key for selected currency
const MUR_RATE = 46; // USD to Mauritian Rupee exchange rate

export const state = {
    books: [], // Active list of books
    genre: 'all', // Current genre filter
    sort: 'default', // Current sort order
    currency: localStorage.getItem(CURR_KEY) || 'USD' // Load saved currency or default to USD
};

// Converts a USD price into the active currency string
export const formatPrice = usd => {
    const val = Number(usd) || 0; // Ensure numeric input
    return state.currency === 'MUR' ? `Rs ${Math.round(val * MUR_RATE)}` : `$${val.toFixed(2)}`; // Format MUR or USD
};

// Switches between USD and MUR and saves preference
export const toggleCurrency = () => {
    state.currency = state.currency === 'USD' ? 'MUR' : 'USD'; // Flip currency
    localStorage.setItem(CURR_KEY, state.currency); // Persist choice
};

// Safely reads and parses the cart array from localStorage
export const getCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch { return []; } // Return empty array if JSON is corrupted
};

// Saves updated cart array to localStorage
export const saveCart = cart => localStorage.setItem(CART_KEY, JSON.stringify(cart));

// Adds a book to the cart or increments its quantity if already present
export const addToCart = bookId => {
    const book = state.books.find(b => b.id === bookId); // Find book details
    if (!book) return null; // Exit if book ID is invalid

    const cart = getCart(); // Load current cart
    const item = cart.find(i => i.id === bookId); // Check if already in cart
    if (item) {
        item.qty += 1; // Increment existing item quantity
    } else {
        const { id, title, author, genre, price, image } = book; // Destructure needed fields
        cart.push({ id, title, author, genre, price, image, qty: 1 }); // Add new item with qty 1
    }
    saveCart(cart); // Save updated cart
    return book; // Return book so UI can show its title in toast
};

// Adjusts item quantity by delta (+1 or -1) and removes item if qty drops to 0
export const changeQty = (bookId, delta) => {
    const cart = getCart()
        .map(i => i.id === bookId ? { ...i, qty: i.qty + delta } : i) // Update matching item qty
        .filter(i => i.qty > 0); // Automatically remove items with 0 or negative qty
    saveCart(cart); // Save updated cart
};

// Removes a specific book completely from the cart
export const removeFromCart = bookId => saveCart(getCart().filter(i => i.id !== bookId));

// Empties the entire cart
export const clearCart = () => saveCart([]);
