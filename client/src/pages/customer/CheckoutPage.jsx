import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { placeOrder } from '../../api/orderApi';
import { processPayment } from '../../api/paymentApi';
import { Trash2, Minus, Plus } from 'lucide-react';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const { cartItems, total, restaurantId, clearCart, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (cartItems.length === 0) {
    return (
      <div className="text-center mt-xl">
        <h2>Your cart is empty</h2>
        <button className="btn btn-primary mt-md" onClick={() => navigate('/')}>Browse Restaurants</button>
      </div>
    );
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // 1. Place order
      const orderData = {
        restaurantId,
        items: cartItems.map(item => ({ menuItemId: item.id, quantity: item.quantity })),
        deliveryAddress: address
      };
      
      const orderRes = await placeOrder(orderData);
      const newOrder = orderRes.data.data;
      
      // 2. Process payment
      const paymentData = {
        orderId: newOrder.id,
        amount: newOrder.totalAmount, // Trust backend total
        paymentMethod: paymentMethod
      };
      
      await processPayment(paymentData);
      
      // Success!
      clearCart();
      navigate(`/orders/${newOrder.id}/track`);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      {error && <div className="error-banner">{error}</div>}
      
      <div className="checkout-grid">
        <div className="checkout-form-section card">
          <h2>Delivery Details</h2>
          <form id="checkout-form" onSubmit={handleCheckout}>
            <div className="form-group">
              <label className="form-label">Delivery Address</label>
              <textarea 
                className="form-control" 
                rows="3"
                value={address} 
                onChange={e => setAddress(e.target.value)} 
                required 
              />
            </div>
            
            <h2 className="mt-lg">Payment Method</h2>
            <div className="form-group">
              <select className="form-control" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                <option value="CARD">Credit/Debit Card</option>
                <option value="COD">Cash on Delivery</option>
              </select>
            </div>
          </form>
        </div>
        
        <div className="checkout-summary-section card">
          <h2>Order Summary</h2>
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus size={14}/></button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={14}/></button>
                  </div>
                  <button type="button" className="btn-remove" onClick={() => removeItem(item.id)}><Trash2 size={16}/></button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button 
            type="submit" 
            form="checkout-form" 
            className="btn btn-primary w-100 place-order-btn"
            disabled={loading}
          >
            {loading ? 'Processing...' : `Pay $${total.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
