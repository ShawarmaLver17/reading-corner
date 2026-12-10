<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
    <xsl:output method="html" encoding="UTF-8"/>

    <!-- main html layout -->
    <xsl:template match="/">
        <html lang="en">
            <head>
                <meta charset="UTF-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>Our Collection - The Reading Corner</title>
                <link rel="stylesheet" href="css/xml_page.css"/>
            </head>
            <body>
                <!-- top navbar -->
                <header class="xml-header">
                    <h1>The Reading Corner</h1>
                    <p>Full XML Catalogue</p>
                    <nav class="xml-nav">
                        <a href="index.html">Return to Home</a>
                        <button type="button" id="xml-currency-btn" class="xml-btn-outline">Currency: USD ($)</button>
                        <a href="index.html#open-cart" class="xml-cart-link">Cart (<span id="xml-cart-count">0</span>)</a>
                    </nav>
                </header>

                <!-- main section with search + table -->
                <main>
                    <section>
                        <h2>Our Collection of Books</h2>
                        <xsl:call-template name="filter-controls"/>
                        <xsl:call-template name="books-table"/>
                    </section>
                    <p class="back-wrap">
                        <a href="index.html">&#8592; Return to Home</a>
                    </p>
                </main>

                <!-- load the js logic -->
                <xsl:call-template name="page-script"/>
            </body>
        </html>
    </xsl:template>

    <!-- search bar and genre dropdown -->
    <xsl:template name="filter-controls">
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
    </xsl:template>

    <!-- books table -->
    <xsl:template name="books-table">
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
                    <!-- loop through every book in books.xml -->
                    <xsl:apply-templates select="bookstore/book"/>
                </tbody>
            </table>
        </div>
    </xsl:template>

    <!-- single book row -->
    <xsl:template match="book">
        <!-- grab the number without the $ sign so we dont repeat this -->
        <xsl:variable name="usd" select="translate(price, '$', '')"/>
        <tr data-genre="{genre}">
            <td><strong><xsl:value-of select="title"/></strong></td>
            <td><xsl:value-of select="author"/></td>
            <td><span class="genre-pill"><xsl:value-of select="genre"/></span></td>
            <td class="xml-price" data-usd="{$usd}"><xsl:value-of select="price"/></td>
            <td><xsl:value-of select="ISBN"/></td>
            <td>
                <!-- save book details on the button so js can read it on click -->
                <button type="button" class="xml-add-btn"
                    data-id="{@id}" data-title="{title}" data-author="{author}"
                    data-genre="{genre}" data-price="{$usd}" data-image="{image}">
                    Add to Cart
                </button>
            </td>
        </tr>
    </xsl:template>

    <!-- js script -->
    <xsl:template name="page-script">
        <script>
        <![CDATA[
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
        ]]>
        </script>
    </xsl:template>
</xsl:stylesheet>
