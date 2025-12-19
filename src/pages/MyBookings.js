import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingsAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import './MyBookings.css';

const MyBookings = () => {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const fetchBookings = async () => {
    try {
      const response = await bookingsAPI.getUserBookings();
      setBookings(response.data.data);
    } catch (err) {
      setError('Failed to fetch bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingsAPI.cancel(bookingId);
      alert('Booking cancelled successfully');
      fetchBookings(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="loading">Loading your bookings...</div>;
  }

  return (
    <div className="my-bookings-container">
      <div className="container">
        <h1>My Bookings</h1>

        {error && <div className="error-message">{error}</div>}

        {bookings.length === 0 ? (
          <div className="no-bookings">
            <p>You haven't made any bookings yet.</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map((booking) => (
              <div key={booking._id} className="booking-card">
                <div className="booking-poster">
                  <img src={booking.movie.poster} alt={booking.movie.title} />
                </div>
                
                <div className="booking-details">
                  <h3>{booking.movie.title}</h3>
                  <p className="booking-theater">{booking.theater.name}</p>
                  <p className="booking-location">
                    {booking.theater.location.address}, {booking.theater.location.city}
                  </p>
                  
                  <div className="booking-info">
                    <div className="info-item">
                      <strong>Date:</strong> {new Date(booking.showDate).toDateString()}
                    </div>
                    <div className="info-item">
                      <strong>Time:</strong> {booking.showTime}
                    </div>
                    <div className="info-item">
                      <strong>Seats:</strong> {booking.seats.map(s => s.seatNumber).join(', ')}
                    </div>
                    <div className="info-item">
                      <strong>Total Amount:</strong> ₹{booking.totalAmount}
                    </div>
                  </div>

                  <div className="booking-footer">
                    <span className={`booking-status ${booking.status}`}>
                      {booking.status.toUpperCase()}
                    </span>
                    <span className="booking-id">Booking ID: {booking.bookingId}</span>
                  </div>
                </div>

                <div className="booking-actions">
                  {booking.status === 'confirmed' && (
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleCancelBooking(booking._id)}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
