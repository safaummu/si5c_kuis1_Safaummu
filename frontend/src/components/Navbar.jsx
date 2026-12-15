import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('gym-members-token'));

  const logout = () => {
    localStorage.removeItem('gym-members-token');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" aria-label="Gym Members, beranda">
        <span className="navbar-logo" aria-hidden="true">G</span>
        <span>Gym Members</span>
      </Link>

      <nav className="navbar-links" aria-label="Navigasi utama">
        <NavLink to="/" end>Data anggota</NavLink>
        <NavLink to="/members/new">Tambah member</NavLink>
      </nav>

      <div className="navbar-right">
        <span className="navbar-caption">Member management</span>
        {isLoggedIn ? (
          <button className="nav-action" type="button" onClick={logout}>
            Keluar
          </button>
        ) : (
          <>
            <Link
              className={location.pathname === '/login' ? 'nav-action nav-action-active' : 'nav-action'}
              to="/login"
            >
              Masuk
            </Link>
            <Link className="nav-register" to="/register">Buat akun</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
