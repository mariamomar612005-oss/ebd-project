
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo">Padel<span>Match</span></Link>
      <span className="spacer" />
      {user ? (
        <>
         <NavLink to="/home">Home</NavLink>
         <NavLink to="/book-court">Book a Court</NavLink>
         <NavLink to="/create-match">Create Match</NavLink>
         <NavLink to="/matches">Find a Match</NavLink>
         <NavLink to="/ratings">Ratings</NavLink>
          {user.role === 'owner' && <NavLink to="/venue">My venue</NavLink>}
          <span className="hi">Hi, {user.name}</span>
          <button className="secondary" onClick={handleLogout}>Log out</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Log in</NavLink>
          <NavLink to="/register">Register</NavLink>
        </>
      )}
    </header>
  );
}
