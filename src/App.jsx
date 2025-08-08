import React, { useEffect, useState } from 'react';
import './App.css';

const GENRES = [
  'Fiction', 'Mystery', 'Romance', 'Fantasy',
  'Science', 'History', 'Biography', 'Horror',
  'Adventure', 'Poetry'
];

const BOOKS_PER_PAGE = 10;

function App() {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [page, setPage] = useState(1);
  const [notFound, setNotFound] = useState(false);

  // Default fetch on first load
  useEffect(() => {
    setLoading(true);
    fetch(`https://www.googleapis.com/books/v1/volumes?q=fiction`)
      .then((res) => res.json())
      .then((data) => {
        setBooks(data.items || []);
        setLoading(false);
        setNotFound(data.totalItems === 0);
      });
  }, []);

  // Load dark mode preference
  useEffect(() => {
    const storedMode = localStorage.getItem('darkMode');
    if (storedMode) {
      setDarkMode(JSON.parse(storedMode));
    }
  }, []);

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Scroll on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const handleSearch = () => {
    setLoading(true);
    setNotFound(false);
    let finalQuery = query;
    if (genre) finalQuery += `+subject:${genre}`;
    fetch(`https://www.googleapis.com/books/v1/volumes?q=${finalQuery}`)
      .then((res) => res.json())
      .then((data) => {
        setBooks(data.items || []);
        setLoading(false);
        setPage(1);
        setNotFound(!data.items || data.items.length === 0);
      });
  };

  const paginatedBooks = books.slice((page - 1) * BOOKS_PER_PAGE, page * BOOKS_PER_PAGE);
  const totalPages = Math.ceil(books.length / BOOKS_PER_PAGE);

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <div className="mode-toggle-container">
        <button onClick={() => setDarkMode(!darkMode)} className="mode-toggle">
          {darkMode ? '🌞 Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      <div className="hero">
        <h1>BOOK STORE</h1>
        <p className="subtitle">Welcome to the book store application</p>
      </div>

      <div className="search-group">
        <input
          type="text"
          placeholder="Search for books..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">All Genres</option>
          {GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <button onClick={handleSearch}>SEARCH</button>
      </div>

      {notFound && (
        <div className="toast">No books found. Try a different search term or genre.</div>
      )}

      {loading ? (
        <div className="results skeletons">
          {[...Array(10)].map((_, index) => (
            <div className="book skeleton" key={index}>
              <div className="image-placeholder" />
              <div className="text-placeholder title" />
              <div className="text-placeholder author" />
              <div className="button-placeholder" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="results">
            {paginatedBooks.map((book) => (
              <div key={book.id} className="book">
                <img
                  src={book.volumeInfo.imageLinks?.thumbnail}
                  alt={book.volumeInfo.title}
                />
                <h3 title={book.volumeInfo.title}>
                  {book.volumeInfo.title?.slice(0, 50)}{book.volumeInfo.title?.length > 50 ? '...' : ''}
                </h3>
                <p>
                  {book.volumeInfo.authors?.join(', ')?.slice(0, 40)}
                  {book.volumeInfo.authors?.join(', ')?.length > 40 ? '...' : ''}
                </p>
                {book.volumeInfo.previewLink ? (
                  <a
                    className="read-btn"
                    href={book.volumeInfo.previewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    📖 Read
                  </a>
                ) : (
                  <button className="read-btn" disabled>
                    ❌ Not Available
                  </button>
                )}
              </div>
            ))}
          </div>

          {books.length > BOOKS_PER_PAGE && (
            <div className="pagination">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
              >
                ← Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
