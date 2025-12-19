import React from 'react';
import './SuccessModal.css';

const SuccessModal = ({ booking, onClose }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="success-icon">✓</div>
        <h2>Booking Confirmed!</h2>
        <p className="success-message">Your tickets have been booked successfully</p>

        <div className="booking-details-card">
          <div className="detail-row">
            <span className="detail-label">Booking ID:</span>
            <span className="detail-value booking-id">{booking.bookingId}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Movie:</span>
            <span className="detail-value">{booking.movie}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Theater:</span>
            <span className="detail-value">{booking.theater}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Date & Time:</span>
            <span className="detail-value">{formatDate(booking.showDate)} at {booking.showTime}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Seats:</span>
            <span className="detail-value">{booking.seats}</span>
          </div>

          <div className="detail-row total-row">
            <span className="detail-label">Total Amount:</span>
            <span className="detail-value">₹{booking.amount}</span>
          </div>
        </div>

        <div className="ticket-info">
          <p>📧 A confirmation email has been sent to your registered email</p>
          <p>📱 Show this booking ID at the theater counter</p>
        </div>

        <button className="btn btn-primary" onClick={onClose}>
          View My Bookings
        </button>
      </div>
    </div>
  );
};

export default SuccessModal;
