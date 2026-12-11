// Hardcoded fallback catalog used if XML fails or runs locally via file://
export const FALLBACK_BOOKS = [
    { id: 'davinci', title: 'The Da Vinci Code', author: 'Dan Brown', genre: 'Thriller', price: 9.99, isbn: '9780552154017', image: 'images/the_da_vinci_code.jpg', description: "Symbologist Robert Langdon uncovers a trail of cryptic clues hidden in Leonardo da Vinci's works after a murder at the Louvre." },
    { id: 'dune', title: 'Dune', author: 'Frank Herbert', genre: 'Science Fiction', price: 12.19, isbn: '9780441172719', image: 'images/dune.jpg', description: "Set on the desert planet Arrakis, young Paul Atreides navigates political betrayal, prophecy, and the control of the universe's most valuable resource." },
    { id: 'harrypotter', title: 'Harry Potter and the Deathly Hallows', author: 'J.K. Rowling', genre: 'Fantasy', price: 24.99, isbn: '9780747591078', image: 'images/Harry_Potter_and_the_Deathly_Hallows.jpg', description: "Harry, Ron, and Hermione leave Hogwarts behind to hunt down Voldemort's remaining Horcruxes in the final battle for the wizarding world." },
    { id: 'hobbit', title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', price: 14.99, isbn: '9780547928227', image: 'images/the_hobbit.jpg', description: 'Home-loving Bilbo Baggins is swept into an unexpected quest with a company of dwarves to reclaim the Lonely Mountain from the dragon Smaug.' },
    { id: 'book1984', title: '1984', author: 'George Orwell', genre: 'Science Fiction', price: 10.99, isbn: '9780451524935', image: 'images/1984.jpg', description: 'In a totalitarian surveillance state ruled by Big Brother, Winston Smith risks everything for independent thought and truth.' },
    { id: 'pride', title: 'Pride and Prejudice', author: 'Jane Austen', genre: 'Romance', price: 8.99, isbn: '9780141439518', image: 'images/pride_and_prejudice.jpg', description: 'Elizabeth Bennet and the proud Mr. Darcy clash over class, first impressions, and family expectations in Regency-era England.' },
    { id: 'boat', title: 'Three Men in a Boat', author: 'Jerome K. Jerome', genre: 'Comedy', price: 9.49, isbn: '9780140437504', image: 'images/Three Men in a Boat.webp', description: 'Three Victorian friends and their dog Montmorency embark on a misadventure-filled boating holiday up the River Thames.' },
    { id: 'treasure', title: 'Treasure Island', author: 'Robert Louis Stevenson', genre: 'Adventure', price: 11.99, isbn: '9780141321004', image: 'images/Treasure Island.jpg', description: 'Young Jim Hawkins sets sail on the Hispaniola with a mysterious treasure map—and a crew led by the charismatic pirate Long John Silver.' },
    { id: 'gonegirl', title: 'Gone Girl', author: 'Gillian Flynn', genre: 'Thriller', price: 13.99, isbn: '9780307588371', image: 'images/Gone Girl.jpg', description: 'When Amy Dunne vanishes on her fifth wedding anniversary, media scrutiny and dark secrets turn suspicion onto her husband Nick.' },
    { id: 'sapiens', title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'World History', price: 18.99, isbn: '9780062316097', image: 'images/sapiens.jpg', description: 'A sweeping narrative tracing how Homo sapiens evolved from prehistoric foragers to builders of empires, religions, and modern science.' },
    { id: 'geography', title: 'Prisoners of Geography', author: 'Tim Marshall', genre: 'Geography', price: 16.99, isbn: '9781783962433', image: 'images/prisoners_of_geography.jpg', description: 'Ten maps reveal how mountains, rivers, seas, and climate shape world politics and the strategic choices of global powers.' },
    { id: 'dracula', title: 'Dracula', author: 'Bram Stoker', genre: 'Horror', price: 9.99, isbn: '9780141439846', image: 'images/dracula.jpg', description: "Told through letters and diary entries, Jonathan Harker and Professor Van Helsing confront Count Dracula's terror spreading from Transylvania to London." },
    { id: 'martian', title: 'The Martian', author: 'Andy Weir', genre: 'Science Fiction', price: 15.99, isbn: '9780553418026', image: 'images/the_martian.jpg', description: 'Stranded alone on Mars after a dust storm, astronaut Mark Watney uses ingenuity, botany, and dark humor to survive until rescue.' },
    { id: 'romeo', title: 'Romeo and Juliet', author: 'William Shakespeare', genre: 'Romance', price: 7.99, isbn: '9780743477116', image: 'images/romeo_and_juliet.jpg', description: "Shakespeare's timeless tragedy of two young star-crossed lovers caught between the bitter feud of the Montague and Capulet families." },
    { id: 'jurassic', title: 'Jurassic Park', author: 'Michael Crichton', genre: 'Adventure', price: 14.49, isbn: '9780345538987', image: 'images/jurassic_park.jpg', description: "A billionaire's island theme park filled with genetically cloned dinosaurs spirals into chaos when security systems fail." }
];

// Fetches books.xml and returns parsed book objects, or falls back to FALLBACK_BOOKS
export async function loadBooks() {
    try {
        const res = await fetch('books.xml'); // Request the XML file
        if (!res.ok) return [...FALLBACK_BOOKS]; // Return fallback if HTTP status fails

        const doc = new DOMParser().parseFromString(await res.text(), 'application/xml'); // Parse XML text into DOM
        if (doc.querySelector('parsererror')) return [...FALLBACK_BOOKS]; // Return fallback if XML is malformed

        // Map each <book> node into a clean JS object.
        // Namespace-aware lookup is required because books.xml uses a default namespace.
        const bookNodes = [...doc.getElementsByTagNameNS('urn:reading-corner:books', 'book')];
        const parsed = bookNodes.map(n => {
            const text = tag => {
                const element = n.getElementsByTagNameNS('urn:reading-corner:books', tag)[0];
                return element?.textContent?.trim() || '';
            };

            return {
                id: n.getAttribute('id') || '',
                title: text('title'),
                author: text('author'),
                genre: text('genre'),
                price: parseFloat(text('price').replace(/[^0-9.]/g, '')) || 0, // Strip currency symbols and parse float
                isbn: text('ISBN'),
                image: text('image'),
                description: text('description')
            };
        }).filter(b => b.id && b.title); // Keep only valid books with an ID and title

        return parsed.length ? parsed : [...FALLBACK_BOOKS]; // Use parsed books if non-empty, else fallback
    } catch {
        return [...FALLBACK_BOOKS]; // Catch network/CORS errors (e.g., local file://) and return fallback
    }
}
