<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
    <xsl:output method="html" encoding="UTF-8"/>
    <xsl:template match="/">
        <html lang="en">
            <head>
                <meta charset="UTF-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>Our Collection - The Reading Corner</title>
                <link rel="stylesheet" href="css/xml_page.css"/>
            </head>
            <body>
                <header class="xml-header">
                    <h1>The Reading Corner</h1>
                    <p>Full XML Catalogue</p>
                    <nav class="xml-nav">
                        <a href="index.html">Return to Home</a>
                        <button type="button" id="xml-currency-btn" class="xml-btn-outline">Currency: USD ($)</button>
                        <a href="index.html#open-cart" class="xml-cart-link">Cart (<span id="xml-cart-count">0</span>)</a>
                    </nav>
                </header>
                <main>
                    <section>
                        <h2>Our Collection of Books</h2>
                        <div class="xml-controls">
                            <input type="search" id="xml-search" placeholder="Filter table by title, author, genre, or ISBN..."/>
                            <select id="xml-genre-filter">
                                <option value="all">All Genres</option>
                                <option value="Fantasy">Fantasy</option>
                                <option value="Science Fiction">Science Fiction</option>
                                <option value="Romance">Romance</option>
                                <option value="Comedy">Comedy</option>
                                <option value="Adventure">Adventure</option>
                                <option value="Thriller">Thriller</option>
                                <option value="World History">World History</option>
                                <option value="Geography">Geography</option>
                                <option value="Horror">Horror</option>
                            </select>
                        </div>
                        <div class="table-wrap">
                            <table id="xml-books-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Author</th>
                                        <th>Genre</th>
                                        <th>Price</th>
                                        <th>ISBN</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <xsl:for-each select="bookstore/book">
                                        <tr data-genre="{genre}">
                                            <td><strong><xsl:value-of select="title"/></strong></td>
                                            <td><xsl:value-of select="author"/></td>
                                            <td><span class="genre-pill"><xsl:value-of select="genre"/></span></td>
                                            <td class="xml-price" data-usd="{translate(price, '$', '')}"><xsl:value-of select="price"/></td>
                                            <td><xsl:value-of select="ISBN"/></td>
                                            <td>
                                                <button type="button"
                                                    class="xml-add-btn"
                                                    data-id="{@id}"
                                                    data-title="{title}"
                                                    data-author="{author}"
                                                    data-genre="{genre}"
                                                    data-price="{translate(price, '$', '')}"
                                                    data-image="{image}">
                                                    Add to Cart
                                                </button>
                                            </td>
                                        </tr>
                                    </xsl:for-each>
                                </tbody>
                            </table>
                        </div>
                    </section>
                    <p class="back-wrap">
                        <a href="index.html">&#8592; Return to Home</a>
                    </p>
                </main>
                <script>
                <![CDATA[
                (function() {
                    const CART_KEY = 'reading_corner_cart_v1';
                    const CURR_KEY = 'reading_corner_currency';
                    const MUR_RATE = 46;

                    function getCart() {
                        try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
                        catch (e) { return []; }
                    }
                    function saveCart(cart) {
                        localStorage.setItem(CART_KEY, JSON.stringify(cart));
                        updateBadge();
                    }
                    function updateBadge() {
                        const count = getCart().reduce((sum, item) => sum + item.qty, 0);
                        const el = document.getElementById('xml-cart-count');
                        if (el) el.textContent = count;
                    }

                    let currency = localStorage.getItem(CURR_KEY) || 'USD';
                    const currBtn = document.getElementById('xml-currency-btn');

                    function renderPrices() {
                        document.querySelectorAll('.xml-price').forEach(cell => {
                            const usd = parseFloat(cell.dataset.usd || '0');
                            cell.textContent = currency === 'MUR'
                                ? 'Rs ' + Math.round(usd * MUR_RATE)
                                : '$' + usd.toFixed(2);
                        });
                        if (currBtn) {
                            currBtn.textContent = currency === 'MUR' ? 'Currency: MUR (Rs)' : 'Currency: USD ($)';
                        }
                    }

                    if (currBtn) {
                        currBtn.addEventListener('click', () => {
                            currency = currency === 'USD' ? 'MUR' : 'USD';
                            localStorage.setItem(CURR_KEY, currency);
                            renderPrices();
                        });
                    }

                    document.querySelectorAll('.xml-add-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const cart = getCart();
                            const id = btn.dataset.id;
                            const existing = cart.find(i => i.id === id);
                            if (existing) {
                                existing.qty += 1;
                            } else {
                                cart.push({
                                    id: id,
                                    title: btn.dataset.title,
                                    author: btn.dataset.author,
                                    genre: btn.dataset.genre,
                                    price: parseFloat(btn.dataset.price),
                                    image: btn.dataset.image || '',
                                    qty: 1
                                });
                            }
                            saveCart(cart);
                            const orig = btn.textContent;
                            btn.textContent = 'Added!';
                            btn.classList.add('added');
                            setTimeout(() => {
                                btn.textContent = orig;
                                btn.classList.remove('added');
                            }, 900);
                        });
                    });

                    const searchInput = document.getElementById('xml-search');
                    const genreSelect = document.getElementById('xml-genre-filter');
                    const rows = Array.from(document.querySelectorAll('#xml-books-table tbody tr'));

                    function filterTable() {
                        const q = (searchInput.value || '').trim().toLowerCase();
                        const g = genreSelect.value;
                        rows.forEach(row => {
                            const text = row.textContent.toLowerCase();
                            const rowGenre = row.dataset.genre;
                            const matchesQ = !q || text.includes(q);
                            const matchesG = g === 'all' || rowGenre === g;
                            row.style.display = (matchesQ && matchesG) ? '' : 'none';
                        });
                    }

                    searchInput.addEventListener('input', filterTable);
                    genreSelect.addEventListener('change', filterTable);

                    const params = new URLSearchParams(window.location.search);
                    if (params.get('genre')) {
                        genreSelect.value = params.get('genre');
                        filterTable();
                    }

                    renderPrices();
                    updateBadge();
                })();
                ]]>
                </script>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>
