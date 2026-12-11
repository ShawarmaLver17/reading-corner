
## Live Demo

Hosted via GitHub Pages: `https://shawarmalver17.github.io/reading-corner/`  

## What it does
- **Books loaded from XML:** Reads the book list from `books.xml` (with `books.dtd` and `books.xsl` included), and has a backup list in JS just in case.
- **Top Sellers Carousel:** Looping carousel at the top showing the first 10 books.
- **Filter & Sort:** Filter by genre using the buttons or dropdown, and sort by price or title (A–Z).
- **Search:** Live search bar that checks titles, authors, genres, and ISBNs as you type.
- **USD / MUR Toggle:** Switch prices between Dollars (`$`) and Rupees (`Rs`), saved in `localStorage`.
- **Shopping Cart:** Add books, change quantities, remove items, clear the cart, or checkout. Everything stays saved if you refresh the page.
- **Book Details Popup:** Click any book card or the **Info** button to see the description and ISBN.

---

## Project Structure 

```text
├── index.html          # Main page
├── books.xml           # Book data
├── books.dtd           # XML structure rules
├── books.xsl           # Styling for viewing books.xml directly
├── images/             # Book covers
├── css/
│   ├── base.css        # Variables, resets, fonts, and general page layout
│   ├── components.css  # Navbar, book cards, buttons, and search bar
│   ├── carousel.css    # Infinite scrolling animation for Top Sellers
│   └── overlays.css    # Slide-out cart drawer, book details modal, and toast popup
└── js/
    ├── data.js         # Backup book list + XML loader
    ├── store.js        # Cart, currency switch, and localStorage
    ├── ui.js           # Renders cards, modals, cart drawer, and toasts
    └── main.js         # Button clicks and startup
    └── xml_page.js     # Search, filter, currency, and cart logic for books.xml

Note: If the XML page does not display or function correctly, you may need to download and install the appropriate browser extensions to enable XML and XSLT support.
