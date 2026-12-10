(() => {
    // same localStorage keys as index.html so the cart and currency stay synced
    const CART_KEY = 'reading_corner_cart_v1';
    const CURR_KEY = 'reading_corner_currency';
    const MUR_RATE = 46;
    const $ = id => document.getElementById(id); // shortcut so i dont type getElementById every time

    let currency = localStorage.getItem(CURR_KEY) || 'USD';

    // get cart from localStorage, return empty array if nothing is there yet
    const getCart = () => {
        try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
        catch { return []; }
    };

    // save cart and update the navbar count
    const saveCart = cart => {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateBadge();
    };

    // count total books in cart for the top badge
    const updateBadge = () => {
        const total = getCart().reduce((sum, item) => sum + item.qty, 0);
        if ($('xml-cart-count')) $('xml-cart-count').textContent = total;
    };

    // switch all table prices between USD and MUR
    const renderPrices = () => {
        document.querySelectorAll('.xml-price').forEach(cell => {
            const usd = parseFloat(cell.dataset.usd || '0');
            cell.textContent = currency === 'MUR'
                ? `Rs ${Math.round(usd * MUR_RATE)}`
                : `$${usd.toFixed(2)}`;
        });
        if ($('xml-currency-btn')) {
            $('xml-currency-btn').textContent = currency === 'MUR'
                ? 'Currency: MUR (Rs)'
                : 'Currency: USD ($)';
        }
    };

    // flip currency and save it
    const toggleCurrency = () => {
        currency = currency === 'USD' ? 'MUR' : 'USD';
        localStorage.setItem(CURR_KEY, currency);
        renderPrices();
    };

    // add clicked book to cart (or just +1 qty if its already in there)
    const handleAddToCart = btn => {
        const cart = getCart();
        const { id, title, author, genre, price, image } = btn.dataset;
        const existing = cart.find(item => item.id === id);

        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id, title, author, genre, price: parseFloat(price), image: image || '', qty: 1 });
        }
        saveCart(cart);

        // change button text to Added! for a split second
        const orig = btn.textContent;
        btn.textContent = 'Added!';
        btn.classList.add('added');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('added'); }, 900);
    };

    // filter rows based on search input and genre dropdown
    const filterTable = () => {
        const q = ($('xml-search')?.value || '').trim().toLowerCase();
        const g = $('xml-genre-filter')?.value || 'all';

        document.querySelectorAll('#xml-books-table tbody tr').forEach(row => {
            const matchesText = !q || row.textContent.toLowerCase().includes(q);
            const matchesGenre = g === 'all' || row.dataset.genre === g;
            row.style.display = (matchesText && matchesGenre) ? '' : 'none';
        });
    };

    // hook up all events on page load
    const init = () => {
        $('xml-currency-btn')?.addEventListener('click', toggleCurrency);
        $('xml-search')?.addEventListener('input', filterTable);
        $('xml-genre-filter')?.addEventListener('change', filterTable);

        // listen for Add to Cart clicks anywhere inside the table
        $('xml-books-table')?.addEventListener('click', e => {
            const btn = e.target.closest('.xml-add-btn');
            if (btn) handleAddToCart(btn);
        });

        // if user came here with ?genre=Fantasy in the url, filter automatically
        const urlGenre = new URLSearchParams(window.location.search).get('genre');
        if (urlGenre && $('xml-genre-filter')) {
            $('xml-genre-filter').value = urlGenre;
            filterTable();
        }

        renderPrices();
        updateBadge();
    };

    init();
})();
