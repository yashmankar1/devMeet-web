import { useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { removeUser } from "../utils/userSlice";
import { removeConnections } from "../utils/connectionSlice";
import { addFeed } from "../utils/feedSlice";
import { addRequests } from "../utils/requestSlice";

const links = [
  { to: "/", label: "Discover", end: true },
  { to: "/connections", label: "Connections" },
  { to: "/requests", label: "Requests" },
  { to: "/premium", label: "Premium" },
];

const NavItems = ({ onNavigate }) =>
  links.map(({ to, label, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
    >
      {label}
    </NavLink>
  ));

const NavBar = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const closeProfileMenu = () => {
    if (profileMenuRef.current) profileMenuRef.current.open = false;
  };

  const handleLogout = async () => {
    closeProfileMenu();
    try {
      await axios.post(BASE_URL + "/logout", {}, { withCredentials: true });
      dispatch(removeUser());
      dispatch(removeConnections());
      dispatch(addFeed(null));
      dispatch(addRequests(null));
      navigate("/login");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link to="/" className="brand" aria-label="DevMeet home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
            </svg>
          </span>
          <span className="brand-word">dev<span>Meet</span></span>
        </Link>

        {user && (
          <nav className="primary-nav" aria-label="Main navigation">
            <NavItems />
          </nav>
        )}

        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-greeting">Welcome, {user.firstName}</span>
              <details className="profile-menu" ref={profileMenuRef}>
                <summary aria-label="Open profile menu">
                  <img
                    className="avatar-image"
                    src={user.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName || "developer"}`}
                    alt=""
                  />
                </summary>
                <div>
                  <p className="menu-label">{user.firstName} {user.lastName}</p>
                  <Link className="menu-link" to="/profile" onClick={closeProfileMenu}>Edit profile</Link>
                  <Link className="menu-link" to="/connections" onClick={closeProfileMenu}>My connections</Link>
                  <Link className="menu-link" to="/premium" onClick={closeProfileMenu}>Membership</Link>
                  <button className="menu-action" onClick={handleLogout}>Log out</button>
                </div>
              </details>
              <button
                type="button"
                className="mobile-nav-toggle"
                aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((open) => !open)}
              >
                {mobileOpen ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                )}
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary">Sign in</Link>
          )}
        </div>
      </div>
      {user && mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <NavItems onNavigate={() => setMobileOpen(false)} />
          <NavLink
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Edit profile
          </NavLink>
        </nav>
      )}
    </header>
  );
};

export default NavBar;
