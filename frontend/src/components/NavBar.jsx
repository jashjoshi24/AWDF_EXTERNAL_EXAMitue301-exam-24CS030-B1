import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">+</span>
          <div>
            <span className="brand-name">MediSlot</span>
            <span className="brand-subtitle">Clinic Booking</span>
          </div>
        </div>

        {token ? (
          <nav className="navbar-links" aria-label="Primary Navigation">
            <NavLink
              to="/book"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Book Appointment
            </NavLink>
            <NavLink
              to="/my-appointments"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              My Appointments
            </NavLink>
            {role === 'doctor' && (
              <NavLink
                to="/doctor"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Doctor Panel
              </NavLink>
            )}
          </nav>
        ) : null}

        {token && user ? (
          <div className="navbar-user">
            <div className="user-pill">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{role}</span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}

