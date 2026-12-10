
## Live Demo

Hosted via GitHub Pages: `(https://shawarmalver17.github.io/reading-corner/)`  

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
├── index.html          # Main storefront page (carousel, search, collection, modals, cart drawer)
├── books.xml           # Structured XML catalog of all books
├── books.dtd           # Document Type Definition validating books.xml
├── books.xsl           # XSLT stylesheet for viewing books.xml directly in a browser
├── css/                # Stylesheets for layout, animations, modals, and responsive design
├── images/             # Book cover artwork
└── js/
    ├── data.js         # Hardcoded fallback catalog and async XML loader/parser
    ├── store.js        # Application state, currency conversion, and localStorage cart logic
    ├── ui.js           # DOM rendering, HTML templates, toast alerts, modals, and drawers
    └── main.js         # Entry point, event delegation, and app initialization

