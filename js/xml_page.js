(() => { //wraps everything in a function that immediately starts
    // same localStorage keys as index.html so the cart and currency stay in sync
    const CART_KEY = 'reading_corner_cart_v1';
    const CURR_KEY = 'reading_corner_currency';
    const MUR_RATE = 46;
    const $ = id => document.getElementById(id);
    const on = (id, event, fn) => $(id)?.addEventListener(event, fn); //find the element by id and if it exists, run function(fn) when event happens.

    let currency = localStorage.getItem(CURR_KEY) || 'USD';

    // read the cart, or an empty list if there isn't one yet
    const getCart = () => {
        try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }//handling errors, JSON.parse(...) turns that text back into a JavaScript array
        catch { return []; }
    };

    // show the number of books in the cart in the navbar
    const updateBadge = () => {
        const badge = $('xml-cart-count');
        if (badge) badge.textContent = getCart().reduce((sum, i) => sum + i.qty, 0);
    };

    // show every price, and the button label, in the chosen currency
    const renderPrices = () => {
        const mur = currency === 'MUR';
        document.querySelectorAll('.xml-price').forEach(cell => {
            const usd = parseFloat(cell.dataset.usd || '0');
            cell.textContent = mur ? `Rs ${Math.round(usd * MUR_RATE)}` : `$${usd.toFixed(2)}`;
        });
        const btn = $('xml-currency-btn');
        if (btn) btn.textContent = mur ? 'Currency: MUR (Rs)' : 'Currency: USD ($)';
    };

    // switch USD <-> MUR and remember the choice
    const toggleCurrency = () => {
        currency = currency === 'USD' ? 'MUR' : 'USD';
        localStorage.setItem(CURR_KEY, currency);
        renderPrices();
    };

    // add the clicked book to the cart, or +1 if it's already there
    const addToCart = btn => {
        const cart = getCart();
        const { id, title, author, genre, price, image } = btn.dataset;
        const item = cart.find(i => i.id === id);
        if (item) item.qty += 1;
        else cart.push({ id, title, author, genre, price: parseFloat(price), image: image || '', qty: 1 });
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateBadge();

        // show "Added!" for a moment
        const orig = btn.textContent;
        btn.textContent = 'Added!';
        btn.classList.add('added');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('added'); }, 900);
    };

    // hide rows that don't match the search text and chosen genre
    const filterTable = () => {
        const q = ($('xml-search')?.value || '').trim().toLowerCase();
        const g = $('xml-genre-filter')?.value || 'all';
        document.querySelectorAll('#xml-books-table tbody tr').forEach(row => {
            const show = row.textContent.toLowerCase().includes(q) && (g === 'all' || row.dataset.genre === g);
            row.style.display = show ? '' : 'none';
        });
    };

    // hook up the controls
    on('xml-currency-btn', 'click', toggleCurrency);
    on('xml-search', 'input', filterTable);
    on('xml-genre-filter', 'change', filterTable);
    on('xml-books-table', 'click', e => {
        const btn = e.target.closest('.xml-add-btn');
        if (btn) addToCart(btn);
    });

    // a link like books.html?genre=Fantasy filters the table straight away
    const urlGenre = new URLSearchParams(location.search).get('genre');
    if (urlGenre && $('xml-genre-filter')) {
        $('xml-genre-filter').value = urlGenre;
        filterTable();
    }

    renderPrices();
    updateBadge();
})();
