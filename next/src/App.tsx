import { BrowserRouter, Route, Routes, useParams } from 'react-router';
import { AdminPage } from './pages/admin/AdminPage';
import { AdminEpisodePage } from './pages/admin-episode/AdminEpisodePage';
import { CastawayPage } from './pages/castaway/CastawayPage';
import { EpisodePage } from './pages/episode/EpisodePage';
import { HomePage } from './pages/home/HomePage';
import { TribeChangePage } from './pages/tribe-change/TribeChangePage';
import './styles/tokens.css';
import './App.css';

export function App() {
  return (
    // Vite's base path, because the app isn't at the root of the domain on GitHub Pages or the dev server
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/castaways/:id" element={<CastawayRoute />} />
        <Route path="/episodes/:id" element={<EpisodeRoute />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/episodes/:id" element={<AdminEpisodeRoute />} />
        <Route path="/admin/episodes/:id/tribe-change/new" element={<NewTribeChangeRoute />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

// The key gives each castaway a fresh page, so one's data and open drawers don't carry over to the next
function CastawayRoute() {
  const castawayId = Number(useParams().id);
  return <CastawayPage key={castawayId} castawayId={castawayId} />;
}

function EpisodeRoute() {
  const episodeId = Number(useParams().id);
  return <EpisodePage key={episodeId} episodeId={episodeId} />;
}

function AdminEpisodeRoute() {
  const episodeId = Number(useParams().id);
  return <AdminEpisodePage key={episodeId} episodeId={episodeId} />;
}

function NewTribeChangeRoute() {
  const episodeId = Number(useParams().id);
  return <TribeChangePage key={episodeId} episodeId={episodeId} />;
}
