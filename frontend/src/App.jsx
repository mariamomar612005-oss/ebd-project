
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import RatePlayers from './pages/RatePlayers';
import VenueManager from './pages/VenueManager';
import BookCourt from './pages/BookCourt';
import CreateMatch from './pages/CreateMatch';
import FindMatches from './pages/FindMatches';

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/book-court" element={<RoleRoute role="player"><BookCourt /></RoleRoute>} />
        <Route path="/create-match" element={<RoleRoute role="player"><CreateMatch /></RoleRoute>} />
        <Route path="/matches" element={<RoleRoute role="player"><FindMatches /></RoleRoute>} />
        <Route path="/ratings" element={<RoleRoute role="player"><RatePlayers /></RoleRoute>} />
        <Route path="/venue" element={<RoleRoute role="owner"><VenueManager /></RoleRoute>} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
