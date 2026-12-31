import { BrowserRouter, Navigate, Route, Routes, useParams, useSearchParams } from 'react-router';
import { AdminPage } from './pages/admin/AdminPage';
import { AdminEpisodePage } from './pages/admin-episode/AdminEpisodePage';
import { AdvantagePage } from './pages/advantage/AdvantagePage';
import { CastawayPage } from './pages/castaway/CastawayPage';
import { ChallengePage } from './pages/challenge/ChallengePage';
import { EpisodePage } from './pages/episode/EpisodePage';
import { HomePage } from './pages/home/HomePage';
import { MomentPage } from './pages/moment/MomentPage';
import { TribeChangePage } from './pages/tribe-change/TribeChangePage';
import { getAdminEpisodeHref } from './routes';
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
        <Route path="/admin/episodes/:id/events/new" element={<NewEventRoute />} />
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

// The event has no ID until it's saved, so the URL says which type's form to show
function NewEventRoute() {
  const episodeId = Number(useParams().id);
  const [searchParams] = useSearchParams();
  const position = searchParams.get('position');
  // `replace` keeps this URL out of the history, so Back doesn't land on it and redirect again
  const redirect = <Navigate to={getAdminEpisodeHref(episodeId)} replace />;
  // Without a position, saving would have to guess where the event goes
  if (position === null) return redirect;

  switch (searchParams.get('type')) {
    case 'tribeChange':
      return <TribeChangePage key={episodeId} episodeId={episodeId} position={Number(position)} />;
    case 'advantage':
      return <AdvantagePage key={episodeId} episodeId={episodeId} position={Number(position)} />;
    case 'challenge':
      return <ChallengePage key={episodeId} episodeId={episodeId} position={Number(position)} />;
    case 'moment':
      return <MomentPage key={episodeId} episodeId={episodeId} position={Number(position)} />;
    default:
      return redirect;
  }
}
