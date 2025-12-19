import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './MovieCard.css';

const MovieCard = ({ movie }) => {
  const [imageError, setImageError] = useState(false);
  
  const defaultPoster = 'https://via.placeholder.com/300x450/667eea/ffffff?text=' + encodeURIComponent(movie.title);

  return (
    <div className="movie-card">
      <Link to={`/movie/${movie._id}`} className="movie-card-link">
        <div className="movie-poster">
          <img 
            src={imageError ? defaultPoster : movie.poster} 
            alt={movie.title}
            onError={() => setImageError(true)}
            loading="lazy"
          />
          <div className="movie-rating">
            <span>⭐ {movie.rating}/10</span>
          </div>
        </div>
        <div className="movie-info">
          <h3 className="movie-title">{movie.title}</h3>
          <div className="movie-meta">
            <span className="movie-genre">{movie.genre.slice(0, 2).join(', ')}</span>
            <span className="movie-language">{movie.language}</span>
          </div>
          <div className="movie-duration">{movie.duration} mins</div>
        </div>
      </Link>
      <Link to={`/movie/${movie._id}`} className="book-now-btn">
        Book Now
      </Link>
    </div>
  );
};

export default MovieCard;
