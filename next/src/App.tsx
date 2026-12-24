import { useEffect, useState } from 'react';
import { CastawayPage } from './pages/castaway/CastawayPage';
import { EpisodePage } from './pages/episode/EpisodePage';
import { HomePage } from './pages/home/HomePage';
import { getCastawayIdFromHash, getEpisodeIdFromPath } from './routes';
import './styles/tokens.css';
import './App.css';

export function App() {
  const [url, setUrl] = useState(window.location.href);

  useEffect(() => {
    const updateUrl = () => setUrl(window.location.href);
    // Fires for Back, Forward and clicks on hash links, and navigate() fires it too
    window.addEventListener('popstate', updateUrl);
    return () => window.removeEventListener('popstate', updateUrl);
  }, []);

  const { pathname, hash } = new URL(url);

  const castawayId = getCastawayIdFromHash(hash);
  // The key gives each castaway a fresh page, so one's data and open drawers don't carry over to the next
  if (castawayId !== undefined) return <CastawayPage key={castawayId} castawayId={castawayId} />;

  const episodeId = getEpisodeIdFromPath(pathname);
  if (episodeId !== undefined) return <EpisodePage key={episodeId} episodeId={episodeId} />;
  return <HomePage />;
}
