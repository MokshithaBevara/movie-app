import React, { useState } from 'react';

// Replace this with your actual OMDB API key
const API_KEY = 'b2a11dec';

export default function MovieSearch() {
  // 1. State Management
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 2. Fetch Handler
  const handleSearch = async (e) => {
    e.preventDefault();

    // Avoid searching if input is empty or just whitespace
    if (!searchTerm.trim()) return;

    // Reset state prior to new search
    setIsLoading(true);
    setError('');
    setMovies([]);

    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm.trim())}`
      );

      if (!response.ok) {
        throw new Error('Network response failed. Please try again.');
      }

      const data = await response.json();

      // OMDB returns { Response: "True", Search: [...] } or { Response: "False", Error: "..." }
      if (data.Response === 'True') {
        setMovies(data.Search);
      } else {
        setError(data.Error || 'No movies found.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Search Bar Form */}
      <form onSubmit={handleSearch} style={styles.form}>
        <input
          type="text"
          placeholder="Search for movies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.input}
        />
        <button type="submit" disabled={isLoading} style={styles.button}>
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Loading State */}
      {isLoading && <p style={styles.statusText}>Loading movies...</p>}

      {/* Error State */}
      {error && <p style={styles.errorText}>{error}</p>}

      {/* Results Grid */}
      {!isLoading && !error && movies.length > 0 && (
        <div style={styles.grid}>
          {movies.map((movie) => (
            <div key={movie.imdbID} style={styles.card}>
              <img
                src={
                  movie.Poster !== 'N/A'
                    ? movie.Poster
                    : 'https://via.placeholder.com/300x450?text=No+Poster'
                }
                alt={movie.Title}
                style={styles.poster}
              />
              <div style={styles.cardContent}>
                <h3 style={styles.title}>{movie.Title}</h3>
                <p style={styles.year}>{movie.Year}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 3. Simple inline styles for clean, responsive layout out-of-the-box
const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'sans-serif',
  },
  form: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  input: {
    flex: '1',
    padding: '12px 16px',
    fontSize: '16px',
    borderRadius: '6px',
    border: '1px solid #ccc',
  },
  button: {
    padding: '12px 24px',
    fontSize: '16px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#0070f3',
    color: '#fff',
    cursor: 'pointer',
  },
  statusText: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#555',
  },
  errorText: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#d32f2f',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  card: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
  },
  poster: {
    width: '100%',
    height: '300px',
    objectFit: 'cover',
  },
  cardContent: {
    padding: '12px',
  },
  title: {
    fontSize: '16px',
    margin: '0 0 6px 0',
  },
  year: {
    fontSize: '14px',
    color: '#666',
    margin: '0',
  },
};