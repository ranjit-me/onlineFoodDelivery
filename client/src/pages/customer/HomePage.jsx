import React, { useEffect, useState } from 'react';
import { getAllRestaurants } from '../../api/restaurantApi';
import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import './HomePage.css';

const HomePage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await getAllRestaurants();
        setRestaurants(response.data.data);
      } catch (error) {
        console.error("Error fetching restaurants", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Craving something delicious?</h1>
        <p>Get the best food from your favorite restaurants delivered to your door.</p>
      </div>
      
      <h2>Popular Restaurants</h2>
      <div className="restaurant-grid">
        {restaurants.map(restaurant => (
          <Link to={`/restaurants/${restaurant.id}`} key={restaurant.id} className="card restaurant-card">
            <div className="restaurant-image">
              <img src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=500&q=80" alt={restaurant.name} />
            </div>
            <div className="restaurant-info">
              <h3>{restaurant.name}</h3>
              <p className="cuisine-type">{restaurant.cuisineType}</p>
              <div className="restaurant-meta">
                <span className="flex items-center gap-xs text-secondary"><MapPin size={16} /> {restaurant.address}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default HomePage;
