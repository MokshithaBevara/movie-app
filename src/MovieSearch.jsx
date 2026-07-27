import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase'; // Adjust path if your firebase.js is located elsewhere

const API_KEY = 'b2a11dec';

export default function MovieSearch() {
  // Search & UI state
  const [searchTerm, setSearchTerm] = useState('Batman');
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Favorites state: stores an array of favorited movie objects from Firestore
  const [favorites, setFavorites] = useState([]);

  // 1. Fetch initial favorites from Firestore on component mount
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'favorites'));
        const favs = [];
        querySnapshot.forEach((docSnap) => {
          favs.push(docSnap.data());
        });
        setFavorites(favs);
      } catch (err) {
        console.error('Error fetching favorites from Firestore:', err);
      }
    };

    fetchFavorites();
  }, []);

  // 2. Helper to check if a specific movie is in the favorites list
  const isFavorited = (imdbID) => {
    return favorites.some((fav) => fav.imdbID === imdbID);
  };

  // 3. Toggle favorite status in both Firestore and local state
  const toggleFavorite = async (movie) => {
    const favoriteDocRef = doc(db, 'favorites', movie.imdbID);

    try {
      if (isFavorited(movie.imdbID)) {
        await deleteDoc(favoriteDocRef);
        setFavorites((prev) => prev.filter((fav) => fav.imdbID !== movie.imdbID));
      } else {
        const movieData = {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Poster: movie.Poster,
        };
        await setDoc(favoriteDocRef, movieData);
        setFavorites((prev) => [...prev, movieData]);
      }
    } catch (err) {
      console.error('Error updating favorite in Firestore:', err);
    }
  };

  // 4. Core fetch logic, extracted so it can run on load AND on manual search
  const fetchMovies = async (query) => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError('');
    setMovies([]);

    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query.trim())}`
      );

      if (!response.ok) {
        throw new Error('Network response failed. Please try again.');
      }

      const data = await response.json();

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

  // 5. Run a default search once when the page first loads
  useEffect(() => {
    fetchMovies(searchTerm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 6. Form submit handler for user-triggered searches
  const handleSearch = (e) => {
    e.preventDefault();
    fetchMovies(searchTerm);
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
          {movies.map((movie) => {
            const favorited = isFavorited(movie.imdbID);

            return (
              <div key={movie.imdbID} style={styles.card}>
                <div style={styles.posterWrapper}>
                  <img
                    src={
                      movie.Poster !== 'N/A'
                        ? movie.Poster
                        : 'https://via.placeholder.com/300x450?text=No+Poster'
                    }
                    alt={movie.Title}
                    style={styles.poster}
                  />
                  {/* Heart / Favorite Toggle Button */}
                  <button
                    onClick={() => toggleFavorite(movie)}
                    style={{
                      ...styles.favButton,
                      color: favorited ? '#e63946' : '#ccc',
                    }}
                    title={favorited ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    {favorited ? '♥' : '♡'}
                  </button>
                </div>

                <div style={styles.cardContent}>
                  <h3 style={styles.title}>{movie.Title}</h3>
                  <p style={styles.year}>{movie.Year}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Styles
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
  posterWrapper: {
    position: 'relative',
    width: '100%',
    height: '300px',
  },
  poster: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  favButton: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    border: 'none',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    fontSize: '20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
    transition: 'transform 0.1s ease',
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
