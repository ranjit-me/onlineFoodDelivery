import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getAllRestaurants } from '../../api/restaurantApi';
import { getRestaurantOrders, updateOrderStatus } from '../../api/orderApi';
import '../customer/OrderHistory.css'; // Reuse CSS

const STATUSES = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

const IncomingOrdersPage = () => {
  const { user } = useAuth();
  const [restaurantId, setRestaurantId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async (resId) => {
    try {
      const response = await getRestaurantOrders(resId);
      // Sort: active first, then by date desc
      const sorted = response.data.data.sort((a, b) => {
        const aActive = !['DELIVERED', 'CANCELLED'].includes(a.status);
        const bActive = !['DELIVERED', 'CANCELLED'].includes(b.status);
        if (aActive && !bActive) return -1;
        if (!aActive && bActive) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      setOrders(sorted);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const response = await getAllRestaurants();
        const myRes = response.data.data.find(r => r.ownerId === user.id);
        if (myRes) {
          setRestaurantId(myRes.id);
          await fetchOrders(myRes.id);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) init();
    
    const interval = setInterval(() => {
      if (restaurantId) fetchOrders(restaurantId);
    }, 15000);
    return () => clearInterval(interval);
  }, [user, restaurantId]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      fetchOrders(restaurantId);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;
  if (!restaurantId) return <div className="text-center">Please create a restaurant profile first.</div>;

  return (
    <div>
      <h1>Incoming Orders</h1>
      <div className="order-list mt-lg">
        {orders.map(order => (
          <div key={order.id} className="card order-history-card">
            <div className="order-header">
              <div>
                <h3>Order #{order.orderNumber}</h3>
                <p className="text-secondary">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <select 
                  className="form-control" 
                  style={{width: 'auto', fontWeight: 'bold'}}
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  disabled={['DELIVERED', 'CANCELLED'].includes(order.status)}
                >
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="order-details">
              <p><strong>Customer ID:</strong> {order.customerId}</p>
              <p><strong>Delivery To:</strong> {order.deliveryAddress}</p>
              <p><strong>Total:</strong> ${order.totalAmount.toFixed(2)}</p>
              <div className="mt-sm">
                <strong>Items:</strong>
                <ul style={{listStylePosition: 'inside', marginTop: '4px'}}>
                  {order.items.map(i => <li key={i.id}>{i.quantity}x {i.menuItemName}</li>)}
                </ul>
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && <p>No orders yet.</p>}
      </div>
    </div>
  );
};

export default IncomingOrdersPage;
