import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { ShoppingCart, LogOut, Store } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <Store size={24} color="var(--primary-color)" />
          <span>FoodDelivery</span>
        </Link>

        <nav className="navbar-nav">
          {!user ? (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </>
          ) : (
            <>
              {user.role === 'ROLE_CUSTOMER' && (
                <>
                  <Link to="/orders" className="nav-link">My Orders</Link>
                  <Link to="/checkout" className="cart-link">
                    <ShoppingCart size={20} />
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </Link>
                </>
              )}
              {user.role === 'ROLE_RESTAURANT_OWNER' && (
                <>
                  <Link to="/owner/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/owner/orders" className="nav-link">Orders</Link>
                </>
              )}
              <div className="user-menu">
                <span className="user-greeting">Hi, {user.name}</span>
                <button onClick={handleLogout} className="btn-icon" aria-label="Logout">
                  <LogOut size={20} />
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
