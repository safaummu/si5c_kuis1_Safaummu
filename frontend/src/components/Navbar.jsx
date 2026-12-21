import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const role = localStorage.getItem('gym-members-role');
  const isLoggedIn = Boolean(localStorage.getItem('gym-members-token') && role);

  const logout = () => {
    localStorage.removeItem('gym-members-token');
    localStorage.removeItem('gym-members-role');
    navigate(role === 'owner' ? '/login/owner' : '/login/member');
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" aria-label="Gym Members, beranda">
        <span className="navbar-logo" aria-hidden="true">G</span>
        <span className="navbar-brand-name">Gym Members</span>
        <span className="navbar-owner-name">Safa Ummu Najwa · 2428240131</span>
      </Link>

      <nav className="navbar-links" aria-label="Navigasi utama">
        {isLoggedIn && <NavLink to="/" end>Data anggota</NavLink>}
        {isLoggedIn && <NavLink to="/attendance">Kehadiran</NavLink>}
        {role === 'owner' && <NavLink to="/members/new">Tambah member</NavLink>}
      </nav>

      <div className="navbar-right">
        {isLoggedIn ? (
          <>
            <span className="navbar-caption">
              {role === 'owner' ? 'Pemilik' : 'Anggota'}
            </span>
            <button className="nav-action" type="button" onClick={logout}>
              Keluar
            </button>
          </>
        ) : (
          <>
            <Link
              className={location.pathname === '/login/owner' ? 'nav-action nav-action-active' : 'nav-action'}
              to="/login/owner"
            >
              Masuk pemilik
            </Link>
            <Link
              className={location.pathname === '/login/member' ? 'nav-action nav-action-active' : 'nav-action'}
              to="/login/member"
            >
              Masuk anggota
            </Link>
            <Link className="nav-register" to="/register">Daftar anggota</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
