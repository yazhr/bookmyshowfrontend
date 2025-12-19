import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { showsAPI, bookingsAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import SuccessModal from '../components/SuccessModal';
import './BookingPage.css';

const BookingPage = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useContext(AuthContext);
  
  const [show, setShow] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [selectedFood, setSelectedFood] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('card');

  const foodMenu = [
    { id: 1, name: 'Popcorn (Large)', price: 250, image: '🍿' },
    { id: 2, name: 'Popcorn (Medium)', price: 180, image: '🍿' },
    { id: 3, name: 'Coke (Large)', price: 150, image: '🥤' },
    { id: 4, name: 'Coke (Medium)', price: 100, image: '🥤' },
    { id: 5, name: 'Nachos with Cheese', price: 200, image: '🧀' },
    { id: 6, name: 'Hot Dog', price: 180, image: '🌭' },
    { id: 7, name: 'Combo (Popcorn + Coke)', price: 350, image: '🍿🥤' },
    { id: 8, name: 'Pizza Slice', price: 120, image: '🍕' },
  ];

  const promoCodes = {
    'FIRST': { discount: 100, description: 'First booking discount' },
    'MOVIE50': { discount: 50, description: '₹50 off' },
    'WEEKEND': { discount: 75, description: 'Weekend special' },
    'SAVE100': { discount: 100, description: '₹100 off' },
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchShowDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showId, isAuthenticated]);

  const fetchShowDetails = async () => {
    try {
      const response = await showsAPI.getById(showId);
      setShow(response.data.data);
    } catch (err) {
      setError('Failed to fetch show details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateSeats = () => {
    if (!show) return [];
    
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const seatsPerRow = 15;
    const seats = [];

    for (let row of rows) {
      let category = 'Normal';
      let price = show.price;
      
      // Assign seat categories
      if (['A', 'B'].includes(row)) {
        category = 'Normal';
        price = show.price;
      } else if (['C', 'D', 'E', 'F'].includes(row)) {
        category = 'Premium';
        price = show.price + 50;
      } else {
        category = 'Recliner';
        price = show.price + 150;
      }

      for (let col = 1; col <= seatsPerRow; col++) {
        const seatNumber = `${row}${col}`;
        const isBooked = show.bookedSeats.some(seat => seat.seatNumber === seatNumber);
        seats.push({
          seatNumber,
          row,
          column: col,
          isBooked,
          category,
          price,
        });
      }
    }
    return seats;
  };

  const handleFoodToggle = (item) => {
    const existing = selectedFood.find(f => f.id === item.id);
    if (existing) {
      setSelectedFood(selectedFood.filter(f => f.id !== item.id));
    } else {
      setSelectedFood([...selectedFood, { ...item, quantity: 1 }]);
    }
  };

  const updateFoodQuantity = (itemId, delta) => {
    setSelectedFood(selectedFood.map(item => {
      if (item.id === itemId) {
        const newQuantity = Math.max(0, item.quantity + delta);
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const applyPromoCode = () => {
    const promo = promoCodes[promoCode.toUpperCase()];
    if (promo) {
      setDiscount(promo.discount);
      alert(`Promo code applied! You saved ₹${promo.discount}`);
    } else {
      setDiscount(0);
      alert('Invalid promo code');
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.isBooked) return;

    const isSelected = selectedSeats.some(s => s.seatNumber === seat.seatNumber);
    
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(s => s.seatNumber !== seat.seatNumber));
    } else {
      if (selectedSeats.length < 10) {
        setSelectedSeats([...selectedSeats, seat]);
      } else {
        alert('You can select maximum 10 seats');
      }
    }
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }

    setBookingLoading(true);
    setError('');

    // Simulate payment processing
    setTimeout(async () => {
      try {
        const response = await bookingsAPI.create({
          showId: show._id,
          seats: selectedSeats,
        });

        const booking = response.data.data;
        const foodTotal = selectedFood.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const seatsTotal = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
        const grandTotal = seatsTotal + foodTotal - discount;

        setBookingDetails({
          bookingId: booking.bookingId,
          movie: show.movie.title,
          theater: show.theater.name,
          showDate: booking.showDate,
          showTime: booking.showTime,
          seats: selectedSeats.map(s => s.seatNumber).join(', '),
          amount: grandTotal,
          paymentMethod: paymentMethod,
          foodItems: selectedFood,
        });
        setShowSuccessModal(true);
      } catch (err) {
        console.error('Booking error:', err);
        const errorMessage = err.response?.data?.message || 'Booking failed. Please try again.';
        setError(errorMessage);
        alert(errorMessage);
      } finally {
        setBookingLoading(false);
      }
    }, 2000); // Simulate payment delay
  };

  if (loading) {
    return <div className="loading">Loading show details...</div>;
  }

  if (error && !show) {
    return <div className="error-message">{error}</div>;
  }

  if (!show) {
    return <div className="error-message">Show not found</div>;
  }

  const seats = generateSeats();
  const seatsTotal = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const foodTotal = selectedFood.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const subtotal = seatsTotal + foodTotal;
  const convenienceFee = Math.round(subtotal * 0.02); // 2% convenience fee
  const grandTotal = subtotal + convenienceFee - discount;

  return (
    <div className="booking-container">
      <div className="booking-header">
        <div className="container">
          <h2>{show.movie.title}</h2>
          <p>{show.theater.name} | {new Date(show.showDate).toDateString()} | {show.showTime}</p>
        </div>
      </div>

      <div className="container">
        <div className="booking-content">
          <div className="seats-section">
            <h3>Select Seats</h3>
            
            <div className="seat-categories-info">
              <div className="category-info">
                <span className="category-dot normal"></span>
                <span>Normal - ₹{show.price}</span>
              </div>
              <div className="category-info">
                <span className="category-dot premium"></span>
                <span>Premium - ₹{show.price + 50}</span>
              </div>
              <div className="category-info">
                <span className="category-dot recliner"></span>
                <span>Recliner - ₹{show.price + 150}</span>
              </div>
            </div>

            <div className="screen">
              <div className="screen-label">SCREEN</div>
            </div>

            <div className="seats-grid">
              {seats.map((seat) => {
                const isSelected = selectedSeats.some(s => s.seatNumber === seat.seatNumber);
                
                return (
                  <div
                    key={seat.seatNumber}
                    className={`seat ${seat.category.toLowerCase()} ${seat.isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSeatClick(seat)}
                    title={`${seat.seatNumber} - ${seat.category} - ₹${seat.price}`}
                  >
                    {seat.column}
                  </div>
                );
              })}
            </div>

            <div className="seat-legend">
              <div className="legend-item">
                <div className="seat available"></div>
                <span>Available</span>
              </div>
              <div className="legend-item">
                <div className="seat selected"></div>
                <span>Selected</span>
              </div>
              <div className="legend-item">
                <div className="seat booked"></div>
                <span>Booked</span>
              </div>
            </div>

            {/* Food & Beverages Section */}
            <div className="food-section">
              <h3>🍿 Food & Beverages</h3>
              <div className="food-grid">
                {foodMenu.map(item => {
                  const selectedItem = selectedFood.find(f => f.id === item.id);
                  return (
                    <div key={item.id} className="food-item">
                      <div className="food-icon">{item.image}</div>
                      <div className="food-info">
                        <h4>{item.name}</h4>
                        <p>₹{item.price}</p>
                      </div>
                      {selectedItem ? (
                        <div className="quantity-controls">
                          <button onClick={() => updateFoodQuantity(item.id, -1)}>-</button>
                          <span>{selectedItem.quantity}</span>
                          <button onClick={() => updateFoodQuantity(item.id, 1)}>+</button>
                        </div>
                      ) : (
                        <button className="add-btn" onClick={() => handleFoodToggle(item)}>Add</button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="booking-summary">
            <h3>Booking Summary</h3>
            
            <div className="summary-item">
              <span>Selected Seats:</span>
              <span>
                {selectedSeats.length > 0 
                  ? selectedSeats.map(s => s.seatNumber).join(', ')
                  : 'None'}
              </span>
            </div>

            <div className="summary-item">
              <span>Number of Seats:</span>
              <span>{selectedSeats.length}</span>
            </div>

            {selectedSeats.length > 0 && (
              <div className="summary-item">
                <span>Seats Total:</span>
                <span>₹{seatsTotal}</span>
              </div>
            )}

            {selectedFood.length > 0 && (
              <>
                <div className="food-summary">
                  <h4>Food Items:</h4>
                  {selectedFood.map(item => (
                    <div key={item.id} className="summary-item small">
                      <span>{item.name} x{item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="summary-item">
                  <span>Food Total:</span>
                  <span>₹{foodTotal}</span>
                </div>
              </>
            )}

            <div className="summary-item">
              <span>Subtotal:</span>
              <span>₹{subtotal}</span>
            </div>

            <div className="summary-item">
              <span>Convenience Fee (2%):</span>
              <span>₹{convenienceFee}</span>
            </div>

            {/* Promo Code Section */}
            <div className="promo-section">
              <h4>Apply Promo Code</h4>
              <div className="promo-input-group">
                <input
                  type="text"
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                />
                <button onClick={applyPromoCode}>Apply</button>
              </div>
              <div className="promo-suggestions">
                <small>Try: FIRST, MOVIE50, WEEKEND, SAVE100</small>
              </div>
            </div>

            {discount > 0 && (
              <div className="summary-item discount">
                <span>Discount:</span>
                <span>- ₹{discount}</span>
              </div>
            )}

            <div className="summary-item total">
              <span>Grand Total:</span>
              <span>₹{grandTotal}</span>
            </div>

            {/* Payment Method Selection */}
            <div className="payment-section">
              <h4>Select Payment Method</h4>
              <div className="payment-options">
                <label className={`payment-option ${paymentMethod === 'card' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>💳 Credit/Debit Card</span>
                </label>
                <label className={`payment-option ${paymentMethod === 'upi' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>📱 UPI</span>
                </label>
                <label className={`payment-option ${paymentMethod === 'wallet' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="wallet"
                    checked={paymentMethod === 'wallet'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>👛 Wallet</span>
                </label>
                <label className={`payment-option ${paymentMethod === 'netbanking' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="netbanking"
                    checked={paymentMethod === 'netbanking'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>🏦 Net Banking</span>
                </label>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button
              className="btn btn-primary btn-block"
              onClick={handleBooking}
              disabled={selectedSeats.length === 0 || bookingLoading}
            >
              {bookingLoading ? '💳 Processing Payment...' : `💰 Pay ₹${grandTotal}`}
            </button>
          </div>
        </div>
      </div>

      {showSuccessModal && bookingDetails && (
        <SuccessModal 
          booking={bookingDetails} 
          onClose={() => navigate('/my-bookings')} 
        />
      )}
    </div>
  );
};

export default BookingPage;
