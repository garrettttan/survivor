import { useEffect, useState } from 'react';
import { fetchEpisode, type EpisodeResponse } from '../../api/episode';
import { TeamName } from '../../components/team-name/TeamName';
import { Button, Card, CardRow, ClickableCardRow, TitleHeader } from '../../components/ui';
import { formatPoints } from '../../format-points';
import { getTeamHref } from '../../routes';
import { getTeamColors } from '../../team-colors';
import './EpisodePage.css';

export interface EpisodePageProps {
  episodeId: number;
}

export function EpisodePage({ episodeId }: EpisodePageProps) {
  // Undefined while loading, null when there is no such episode
  const [episode, setEpisode] = useState<EpisodeResponse | null>();

  useEffect(() => {
    // A hash change keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchEpisode(episodeId).then(setEpisode);
  }, [episodeId]);

  if (episode === undefined) {
    return (
      <main className="page">
        <h1>Loading</h1>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="episode-header">
        <Button variant="ground" icon="arrow-left" aria-label="Back" onClick={() => window.history.back()} />
        {episode ? <EpisodeHeader {...episode} /> : <h1 className="episode-not-found">Episode not found</h1>}
      </header>
      {episode && <EpisodeContent episode={episode} />}
    </main>
  );
}

function EpisodeHeader({ number, title, airDate }: EpisodeResponse) {
  // A date-only string parses as midnight UTC, which is the day before in US time zones
  const monthAndDay = new Date(airDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const date = (
    <time dateTime={airDate} className="episode-date">
      <span className="episode-month-and-day">{monthAndDay}</span>
      {airDate.slice(0, 4)}
    </time>
  );
  return <TitleHeader title={`Episode ${number}`} caption={title} rightCaption={date} onGround />;
}

function EpisodeContent({ episode }: { episode: EpisodeResponse }) {
  const { headlines, teams } = episode;
  const teamColors = getTeamColors(teams.map(({ id }) => id));

  return (
    <>
      <Card>
        {headlines.map(headline => <CardRow key={headline} title={headline} />)}
      </Card>
      <section aria-labelledby="team-points-heading" className="page-section">
        <h2 id="team-points-heading" className="page-section-heading">Team points</h2>
        <Card>
          {teams.map(({ id, name, points }) => (
            <ClickableCardRow
              key={id}
              title={<TeamName name={name} color={teamColors[id]} />}
              rightText={formatPoints(points)}
              onClick={() => { window.location.hash = getTeamHref(id); }}
            />
          ))}
        </Card>
      </section>
    </>
  );
}
