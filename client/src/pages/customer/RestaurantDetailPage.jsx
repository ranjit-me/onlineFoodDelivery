import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getRestaurantById } from '../../api/restaurantApi';
import { getRestaurantMenu } from '../../api/menuItemApi';
import { useCart } from '../../hooks/useCart';
import { MapPin, Plus } from 'lucide-react';
import './RestaurantDetailPage.css';

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resRes, menuRes] = await Promise.all([
          getRestaurantById(id),
          getRestaurantMenu(id)
        ]);
        setRestaurant(resRes.data.data);
        setMenu(menuRes.data.data);
      } catch (error) {
        console.error('Error fetching restaurant details', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="text-center">Loading...</div>;
  if (!restaurant) return <div className="text-center">Restaurant not found</div>;

  return (
    <div className="restaurant-detail">
      <div className="restaurant-header">
        <div className="restaurant-header-info">
          <h1>{restaurant.name}</h1>
          <p className="cuisine-type">{restaurant.cuisineType}</p>
          <div className="restaurant-meta">
            <span className="flex items-center gap-xs text-secondary"><MapPin size={16} /> {restaurant.address}</span>
            <span>{restaurant.description}</span>
          </div>
        </div>
      </div>

      <div className="menu-section">
        <h2>Menu</h2>
        <div className="menu-grid">
          {menu.map(item => (
            <div key={item.id} className="card menu-card">
              <div className="menu-card-info">
                <h3>{item.name}</h3>
                <p className="menu-desc">{item.description}</p>
                <p className="menu-price">${item.price.toFixed(2)}</p>
              </div>
              <div className="menu-card-action">
                <button 
                  className="btn btn-secondary btn-icon-only" 
                  onClick={() => addItem(item, restaurant.id)}
                  disabled={!item.isAvailable}
                  title={item.isAvailable ? 'Add to Cart' : 'Unavailable'}
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
        {menu.length === 0 && <p>No menu items available.</p>}
      </div>
    </div>
  );
};

export default RestaurantDetailPage;
