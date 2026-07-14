import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getAllRestaurants } from '../../api/restaurantApi';
import { getRestaurantMenu, addMenuItem, updateMenuItem, deleteMenuItem } from '../../api/menuItemApi';
import { Trash2, Edit2, Plus } from 'lucide-react';
import '../customer/RestaurantDetailPage.css'; // Reuse menu grid CSS

const ManageMenuPage = () => {
  const { user } = useAuth();
  const [restaurantId, setRestaurantId] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', isAvailable: true });

  const fetchMenu = async (resId) => {
    try {
      const response = await getRestaurantMenu(resId);
      setMenu(response.data.data);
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
          await fetchMenu(myRes.id);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) init();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateMenuItem(editingItem.id, { ...formData, price: parseFloat(formData.price) });
      } else {
        await addMenuItem(restaurantId, { ...formData, price: parseFloat(formData.price) });
      }
      setShowForm(false);
      setEditingItem(null);
      setFormData({ name: '', description: '', price: '', isAvailable: true });
      fetchMenu(restaurantId);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save menu item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({ name: item.name, description: item.description, price: item.price, isAvailable: item.isAvailable });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this menu item?")) {
      try {
        await deleteMenuItem(id);
        fetchMenu(restaurantId);
      } catch (error) {
        alert('Failed to delete');
      }
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;
  if (!restaurantId) return <div className="text-center">Please create a restaurant profile first.</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-lg">
        <h1>Manage Menu</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditingItem(null); setFormData({ name: '', description: '', price: '', isAvailable: true }); }}>
          <Plus size={16} /> Add Item
        </button>
      </div>

      {showForm && (
        <div className="card mb-lg">
          <h2>{editingItem ? 'Edit Item' : 'New Item'}</h2>
          <form onSubmit={handleSubmit} className="mt-md">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input type="text" className="form-control" name="description" value={formData.description} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Price</label>
              <input type="number" step="0.01" className="form-control" name="price" value={formData.price} onChange={handleChange} required />
            </div>
            <div className="form-group flex items-center gap-sm">
              <input type="checkbox" id="isAvailable" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} />
              <label htmlFor="isAvailable" className="form-label mb-0" style={{marginBottom: 0}}>Available</label>
            </div>
            <div className="flex gap-sm mt-md">
              <button type="submit" className="btn btn-primary">Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="menu-grid">
        {menu.map(item => (
          <div key={item.id} className="card menu-card" style={{opacity: item.isAvailable ? 1 : 0.6}}>
            <div className="menu-card-info">
              <h3>{item.name} {!item.isAvailable && '(Unavailable)'}</h3>
              <p className="menu-desc">{item.description}</p>
              <p className="menu-price">${item.price.toFixed(2)}</p>
            </div>
            <div className="flex flex-col gap-sm">
              <button className="btn btn-secondary btn-icon-only" onClick={() => handleEdit(item)}><Edit2 size={16}/></button>
              <button className="btn btn-secondary btn-icon-only" style={{color: 'var(--status-cancelled)'}} onClick={() => handleDelete(item.id)}><Trash2 size={16}/></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageMenuPage;
