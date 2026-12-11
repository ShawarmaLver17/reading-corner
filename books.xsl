<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:bk="urn:reading-corner:books"
    exclude-result-prefixes="bk">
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
                    <xsl:apply-templates select="bk:bookstore/bk:book"/>
                </tbody>
            </table>
        </div>
    </xsl:template>

    <!-- single book row -->
    <xsl:template match="bk:book">
        <!-- grab the number without the $ sign so we dont repeat this -->
        <xsl:variable name="usd" select="translate(bk:price, '$', '')"/>
        <tr data-genre="{bk:genre}">
            <td><strong><xsl:value-of select="bk:title"/></strong></td>
            <td><xsl:value-of select="bk:author"/></td>
            <td><span class="genre-pill"><xsl:value-of select="bk:genre"/></span></td>
            <td class="xml-price" data-usd="{$usd}"><xsl:value-of select="bk:price"/></td>
            <td><xsl:value-of select="bk:ISBN"/></td>
            <td>
                <!-- save book details on the button so js can read it on click -->
                <button type="button" class="xml-add-btn"
                    data-id="{@id}" data-title="{bk:title}" data-author="{bk:author}"
                    data-genre="{bk:genre}" data-price="{$usd}" data-image="{bk:image}">
                    Add to Cart
                </button>
            </td>
        </tr>
    </xsl:template>

   <!-- js script -->
    <xsl:template name="page-script">
        <script src="js/xml_page.js"></script>
    </xsl:template>
</xsl:stylesheet>
