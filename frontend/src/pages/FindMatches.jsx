import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function FindMatches() {
  const { user } = useAuth();

  const [matches, setMatches] = useState([]);
  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('');
  const [joiningId, setJoiningId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Get open matches from the API (filtered by skill level if one is chosen)
  const loadMatches = async (level) => {
    setError('');
    try {
      const query = level ? `?skillLevel=${encodeURIComponent(level)}` : '';
      const data = await apiRequest(`/matches${query}`);
      setMatches(data);

      // Build the filter tags from the skill levels of the open matches
      if (!level) {
        setLevels([...new Set(data.map((m) => m.skillLevel))]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Load again every time the chosen filter changes
  useEffect(() => {
    loadMatches(selectedLevel);
  }, [selectedLevel]);

  // Join a match, then show a confirmation and refresh the list
  const handleJoin = async (match) => {
    setJoiningId(match._id);
    setError('');
    setMessage('');
    try {
      await apiRequest(`/matches/${match._id}/join`, { method: 'POST' });
      setMessage(
        `You joined ${match.hostId?.name}'s match on ${match.bookingId?.date} at ` +
        `${match.bookingId?.timeSlot}. Your share is ${match.costPerPlayer} EGP.`
      );
      await loadMatches(selectedLevel);
    } catch (err) {
      setError(err.message);
    } finally {
      setJoiningId('');
    }
  };

  // Leave a match you joined, then refresh the list
  const handleLeave = async (match) => {
    setJoiningId(match._id);
    setError('');
    setMessage('');
    try {
      await apiRequest(`/matches/${match._id}/leave`, { method: 'POST' });
      setMessage(`You left ${match.hostId?.name}'s match.`);
      await loadMatches(selectedLevel);
    } catch (err) {
      setError(err.message);
    } finally {
      setJoiningId('');
    }
  };

  return (
    <div style={{ padding: '0 1rem' }}>
      <div className="card-head">
        <div>
          <h2>Find a Match</h2>
          <p>Browse open matches and join a free slot.</p>
        </div>
      </div>

      {error && <p className="msg-error">{error}</p>}
      {message && <p className="msg-ok">{message}</p>}

      <div className="card">
        {/* Skill level filter tags */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button
            className={selectedLevel === '' ? '' : 'secondary'}
            onClick={() => setSelectedLevel('')}
          >
            All
          </button>
          {levels.map((level) => (
            <button
              key={level}
              className={selectedLevel === level ? '' : 'secondary'}
              onClick={() => setSelectedLevel(level)}
            >
              {level}
            </button>
          ))}
        </div>

        {matches.length === 0 && <p>No open matches right now.</p>}

        {matches.map((match) => {
          const playersNow = match.joinedPlayers.length + 1; // +1 for the host
          const isHost = match.hostId?._id === user.id;
          const alreadyJoined = match.joinedPlayers.some((p) => p._id === user.id);

          return (
            <div key={match._id} className="court-row">
              <div>
                <strong>Hosted by {match.hostId?.name}</strong>
                <span className="tag">{match.skillLevel}</span>
                <p>{match.bookingId?.courtId?.venueName} · {match.bookingId?.courtId?.name}</p>
                <p>Date: {match.bookingId?.date} · Time: {match.bookingId?.timeSlot}</p>
                <p>Players: {playersNow} / {match.maxPlayers}</p>
                <p>Cost per player: <span className="price">{match.costPerPlayer} EGP</span></p>
              </div>

              {alreadyJoined ? (
                <button
                  className="danger"
                  onClick={() => handleLeave(match)}
                  disabled={joiningId === match._id}
                >
                  {joiningId === match._id ? 'Leaving...' : 'Leave match'}
                </button>
              ) : (
                <button
                  onClick={() => handleJoin(match)}
                  disabled={isHost || match.isFull || joiningId === match._id}
                >
                  {isHost ? 'Your match'
                    : match.isFull ? 'Full'
                    : joiningId === match._id ? 'Joining...'
                    : 'Join'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}