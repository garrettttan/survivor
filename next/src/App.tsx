import { useEffect, useState } from 'react';
import { CastawayPage } from './pages/castaway/CastawayPage';
import { HomePage } from './pages/home/HomePage';
import { getCastawayIdFromHash } from './routes';
import './styles/tokens.css';
import './App.css';

export function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, []);

  const castawayId = getCastawayIdFromHash(hash);
  // The key gives each castaway a fresh page, so one's data and open drawers don't carry over to the next
  if (castawayId !== undefined) return <CastawayPage key={castawayId} castawayId={castawayId} />;
  return <HomePage />;
}
