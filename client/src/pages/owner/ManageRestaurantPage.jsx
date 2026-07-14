import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getAllRestaurants, createRestaurant, updateRestaurant } from '../../api/restaurantApi';

const ManageRestaurantPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurantId, setRestaurantId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    cuisineType: '',
    isActive: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchMyRestaurant = async () => {
      try {
        const response = await getAllRestaurants();
        const myRes = response.data.data.find(r => r.ownerId === user.id);
        if (myRes) {
          setRestaurantId(myRes.id);
          setFormData({
            name: myRes.name,
            description: myRes.description,
            address: myRes.address,
            cuisineType: myRes.cuisineType,
            isActive: myRes.isActive
          });
        }
      } catch (error) {
        console.error('Failed to fetch restaurant', error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchMyRestaurant();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      if (restaurantId) {
        await updateRestaurant(restaurantId, formData);
        setMessage('Restaurant updated successfully!');
      } else {
        const res = await createRestaurant(formData);
        setRestaurantId(res.data.data.id);
        setMessage('Restaurant created successfully!');
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div className="max-w-md mx-auto" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1>{restaurantId ? 'Edit Restaurant' : 'Create Restaurant'}</h1>
      
      <div className="card mt-lg">
        {message && <div className="error-banner" style={{backgroundColor: message.includes('success') ? 'rgba(82,196,26,0.1)' : undefined, color: message.includes('success') ? '#52c41a' : undefined}}>{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Restaurant Name</label>
            <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" name="description" rows="3" value={formData.description} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input type="text" className="form-control" name="address" value={formData.address} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Cuisine Type</label>
            <input type="text" className="form-control" name="cuisineType" value={formData.cuisineType} onChange={handleChange} required />
          </div>
          <div className="form-group flex items-center gap-sm">
            <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange} />
            <label htmlFor="isActive" className="form-label mb-0" style={{marginBottom: 0}}>Restaurant is open and accepting orders</label>
          </div>
          <div className="mt-lg flex gap-sm">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Restaurant'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/owner/dashboard')}>Back</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManageRestaurantPage;
