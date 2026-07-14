import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getOrderById, cancelOrder } from '../../api/orderApi';
import './OrderHistory.css'; // Reuse CSS

const STATUS_STEPS = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const OrderTrackingPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState(false);

  const fetchOrder = async () => {
    try {
      const response = await getOrderById(id);
      setOrder(response.data.data);
    } catch (error) {
      console.error('Error fetching order', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCanceling(true);
    try {
      await cancelOrder(id);
      fetchOrder();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCanceling(false);
    }
  };

  if (loading && !order) return <div className="text-center">Loading...</div>;
  if (!order) return <div className="text-center">Order not found</div>;

  const currentStepIndex = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="order-tracking-page">
      <div className="card">
        <div className="order-header">
          <h2>Tracking Order #{order.orderNumber}</h2>
          <div className={`status-badge status-${order.status.toLowerCase().replace(/_/g, '-')}`}>
            {order.status}
          </div>
        </div>

        {isCancelled ? (
          <div className="error-banner mt-md">This order has been cancelled.</div>
        ) : (
          <div className="tracker-stepper mt-lg">
            {STATUS_STEPS.map((step, index) => (
              <div key={step} className={`tracker-step ${index <= currentStepIndex ? 'completed' : ''}`}>
                <div className="step-circle">{index + 1}</div>
                <div className="step-label">{step.replace(/_/g, ' ')}</div>
              </div>
            ))}
          </div>
        )}

        <div className="order-details mt-xl">
          <h3>Order Details</h3>
          <p><strong>Restaurant:</strong> {order.restaurantName}</p>
          <p><strong>Delivery To:</strong> {order.deliveryAddress}</p>
          <p><strong>Total:</strong> ${order.totalAmount.toFixed(2)}</p>
        </div>

        {order.status === 'PLACED' && (
          <div className="mt-lg">
            <button className="btn btn-secondary" onClick={handleCancel} disabled={canceling}>
              Cancel Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTrackingPage;
