import { useAuth } from '../context/AuthContext';
import OwnerSummary from '../components/OwnerSummary';
import PlayerSummary from '../components/PlayerSummary';

export default function Home() {
  const { user } = useAuth();
  return (
    <div style={{ padding: '2rem' }}>
      <h2>Welcome, {user.name}</h2>
      <p>You are logged in as {user.role === 'owner' ? 'a venue manager' : 'a player'}.</p>
      {user.role === 'owner' ? <OwnerSummary /> : <PlayerSummary />}
    </div>
  );
}
