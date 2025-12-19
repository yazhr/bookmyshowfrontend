import React, { useState, useEffect } from 'react';
import { moviesAPI } from '../services/api';
import MovieCard from '../components/MovieCard';
import './Home.css';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    filterMovies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, selectedLanguage, selectedGenre, sortBy, movies]);

  const fetchMovies = async () => {
    try {
      const response = await moviesAPI.getAll();
      setMovies(response.data.data);
      setFilteredMovies(response.data.data);
    } catch (err) {
      setError('Failed to fetch movies');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterMovies = () => {
    let filtered = movies;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Language filter
    if (selectedLanguage !== 'All') {
      filtered = filtered.filter(movie => movie.language === selectedLanguage);
    }

    // Genre filter
    if (selectedGenre !== 'All') {
      filtered = filtered.filter(movie => movie.genre.includes(selectedGenre));
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'latest') {
        return new Date(b.releaseDate) - new Date(a.releaseDate);
      }
      return 0;
    });

    setFilteredMovies(filtered);
  };

  const languages = ['All', 'English', 'Hindi', 'Telugu', 'Tamil'];
  const genres = ['All', ...new Set(movies.flatMap(m => m.genre))];

  if (loading) {
    return <div className="loading">Loading movies...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Book Your Favorite Movies</h1>
        <p>Experience the best of cinema at your nearest theaters</p>
      </div>

      <div className="container">
        <div className="filters-section">
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Search movies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-buttons">
            <div className="filter-group">
              <label>Language:</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="filter-select"
              >
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Genre:</label>
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="filter-select"
              >
                {genres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Sort By:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="rating">Rating (High to Low)</option>
                <option value="title">Title (A-Z)</option>
                <option value="latest">Latest Release</option>
              </select>
            </div>
          </div>
        </div>

        <h2 className="section-title">
          Now Showing ({filteredMovies.length} {filteredMovies.length === 1 ? 'movie' : 'movies'})
        </h2>
        
        {filteredMovies.length === 0 ? (
          <p className="no-movies">No movies found matching your criteria.</p>
        ) : (
          <div className="movies-grid">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
