
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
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
        <Route path="/book-court" element={<ProtectedRoute><BookCourt /></ProtectedRoute>} />
        <Route path="/create-match" element={<ProtectedRoute><CreateMatch /></ProtectedRoute>} />
        <Route path="/matches" element={<ProtectedRoute><FindMatches /></ProtectedRoute>} />
        <Route path="/ratings" element={<ProtectedRoute><RatePlayers /></ProtectedRoute>} />
        <Route path="/venue" element={<ProtectedRoute><VenueManager /></ProtectedRoute>} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
