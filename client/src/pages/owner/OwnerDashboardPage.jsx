import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getRestaurantOrders } from '../../api/orderApi';
import { getAllRestaurants } from '../../api/restaurantApi';
import './OwnerDashboard.css';

const OwnerDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalOrders: 0, revenue: 0, pendingOrders: 0 });
  const [myRestaurant, setMyRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resList = await getAllRestaurants();
        const myRes = resList.data.data.find(r => r.ownerId === user.id);
        
        if (myRes) {
          setMyRestaurant(myRes);
          const ordersRes = await getRestaurantOrders(myRes.id);
          const orders = ordersRes.data.data;
          
          setStats({
            totalOrders: orders.length,
            revenue: orders.filter(o => o.status !== 'CANCELLED').reduce((sum, o) => sum + o.totalAmount, 0),
            pendingOrders: orders.filter(o => ['PLACED', 'CONFIRMED', 'PREPARING'].includes(o.status)).length
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchData();
  }, [user]);

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div className="owner-dashboard">
      <h1>Owner Dashboard</h1>
      
      {!myRestaurant ? (
        <div className="card text-center mt-lg">
          <h2>Welcome to FoodDelivery!</h2>
          <p className="mt-md mb-lg">You haven't set up a restaurant yet.</p>
          <Link to="/owner/restaurant" className="btn btn-primary">Create Restaurant</Link>
        </div>
      ) : (
        <>
          <div className="stats-grid mt-lg">
            <div className="card stat-card">
              <h3>Total Orders</h3>
              <div className="stat-value">{stats.totalOrders}</div>
            </div>
            <div className="card stat-card">
              <h3>Total Revenue</h3>
              <div className="stat-value">${stats.revenue.toFixed(2)}</div>
            </div>
            <div className="card stat-card">
              <h3>Pending Orders</h3>
              <div className="stat-value text-primary">{stats.pendingOrders}</div>
            </div>
          </div>
          
          <div className="dashboard-actions mt-xl">
            <Link to="/owner/restaurant" className="card action-card">
              <h3>Manage Profile</h3>
              <p>Update restaurant details and address.</p>
            </Link>
            <Link to="/owner/menu" className="card action-card">
              <h3>Manage Menu</h3>
              <p>Add, edit, or remove menu items.</p>
            </Link>
            <Link to="/owner/orders" className="card action-card">
              <h3>Incoming Orders</h3>
              <p>View and update order statuses.</p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default OwnerDashboardPage;
