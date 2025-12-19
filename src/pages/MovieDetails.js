import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { moviesAPI, showsAPI } from '../services/api';
import './MovieDetails.css';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMovieDetails();
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (selectedDate) {
      fetchShows();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const fetchMovieDetails = async () => {
    try {
      const response = await moviesAPI.getById(id);
      setMovie(response.data.data);
    } catch (err) {
      setError('Failed to fetch movie details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchShows = async () => {
    try {
      const response = await showsAPI.getAll({
        movieId: id,
        date: selectedDate,
      });
      setShows(response.data.data);
    } catch (err) {
      console.error('Failed to fetch shows:', err);
    }
  };

  const getDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const formatDate = (date) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const groupShowsByTheater = () => {
    const grouped = {};
    shows.forEach((show) => {
      const theaterId = show.theater._id;
      if (!grouped[theaterId]) {
        grouped[theaterId] = {
          theater: show.theater,
          shows: [],
        };
      }
      grouped[theaterId].shows.push(show);
    });
    return Object.values(grouped);
  };

  const handleShowClick = (showId) => {
    navigate(`/booking/${showId}`);
  };

  if (loading) {
    return <div className="loading">Loading movie details...</div>;
  }

  if (error || !movie) {
    return <div className="error-message">{error || 'Movie not found'}</div>;
  }

  return (
    <div className="movie-details-container">
      <div className="movie-banner">
        <div className="movie-banner-content">
          <img src={movie.poster} alt={movie.title} className="movie-banner-poster" />
          <div className="movie-banner-info">
            <h1>{movie.title}</h1>
            <div className="movie-meta-info">
              <span className="rating">⭐ {movie.rating}/10</span>
              <span>{movie.duration} mins</span>
              <span>{movie.genre.join(', ')}</span>
              <span>{movie.language}</span>
            </div>
            <p className="movie-description">{movie.description}</p>
            <div className="movie-credits">
              <p><strong>Director:</strong> {movie.director}</p>
              {movie.cast && movie.cast.length > 0 && (
                <p><strong>Cast:</strong> {movie.cast.map(c => c.name).join(', ')}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="shows-section">
          <h2>Book Tickets</h2>
          
          <div className="date-selector">
            {getDates().map((date) => (
              <button
                key={date.toISOString()}
                className={`date-btn ${selectedDate === date.toISOString().split('T')[0] ? 'active' : ''}`}
                onClick={() => setSelectedDate(date.toISOString().split('T')[0])}
              >
                {formatDate(date)}
              </button>
            ))}
          </div>

          {shows.length === 0 ? (
            <p className="no-shows">No shows available for this date.</p>
          ) : (
            <div className="theaters-list">
              {groupShowsByTheater().map((item) => (
                <div key={item.theater._id} className="theater-card">
                  <div className="theater-info">
                    <h3>{item.theater.name}</h3>
                    <p>{item.theater.location.address}, {item.theater.location.city}</p>
                  </div>
                  <div className="show-times">
                    {item.shows.map((show) => (
                      <button
                        key={show._id}
                        className="show-time-btn"
                        onClick={() => handleShowClick(show._id)}
                        disabled={show.availableSeats === 0}
                      >
                        <div className="show-time">{show.showTime}</div>
                        <div className="show-price">₹{show.price}</div>
                        <div className="show-seats">
                          {show.availableSeats > 0 ? (
                            <span className="available">{show.availableSeats} seats</span>
                          ) : (
                            <span className="housefull">HOUSEFULL</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
