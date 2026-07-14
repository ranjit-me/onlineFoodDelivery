import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCustomerOrders } from '../../api/orderApi';
import { useAuth } from '../../hooks/useAuth';
import './OrderHistory.css';

const OrderHistoryPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await getCustomerOrders(user.id);
        setOrders(response.data.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch (error) {
        console.error('Error fetching order history', error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchOrders();
  }, [user]);

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div className="order-history-page">
      <h1>My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center mt-xl">
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="btn btn-primary mt-md">Start Browsing</Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order.id} className="card order-history-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.orderNumber}</h3>
                  <p className="text-secondary">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className={`status-badge status-${order.status.toLowerCase().replace(/_/g, '-')}`}>
                  {order.status}
                </div>
              </div>
              <div className="order-details">
                <p><strong>Restaurant:</strong> {order.restaurantName}</p>
                <p><strong>Total:</strong> ${order.totalAmount.toFixed(2)}</p>
                <p><strong>Items:</strong> {order.items.map(i => `${i.quantity}x ${i.menuItemName}`).join(', ')}</p>
              </div>
              <div className="order-actions">
                <Link to={`/orders/${order.id}/track`} className="btn btn-secondary">Track Order</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
