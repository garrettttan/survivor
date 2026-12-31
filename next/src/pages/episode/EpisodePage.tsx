import { useEffect, useState } from 'react';
import type { EpisodeResponse } from 'shared/episode';
import { fetchEpisode } from '../../api/episode';
import { EpisodeHeader } from '../../components/episode-header/EpisodeHeader';
import { EventGroupCard } from '../../components/event-group-card/EventGroupCard';
import { TeamName } from '../../components/team-name/TeamName';
import { UrlTeamSheet } from '../../components/team-sheet/UrlTeamSheet';
import { Button, ButtonLink, Card, CardRow, ClickableCardRow } from '../../components/ui';
import { formatPoints } from '../../format-points';
import { getEpisodeHref, getTeamHref } from '../../routes';
import { getTeamColors } from '../../team-colors';
import './EpisodePage.css';

export interface EpisodePageProps {
  episodeId: number;
}

export function EpisodePage({ episodeId }: EpisodePageProps) {
  // Undefined while loading, null when there is no such episode
  const [episode, setEpisode] = useState<EpisodeResponse | null>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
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
      <EpisodeHeader episode={episode} onBack={() => window.history.back()} />
      {episode && <EpisodeContent episode={episode} />}
      <UrlTeamSheet />
    </main>
  );
}

function EpisodeContent({ episode }: { episode: EpisodeResponse }) {
  const { id: episodeId, headlines, teams, events, previousEpisodeId, nextEpisodeId } = episode;
  const teamColors = getTeamColors(teams.map(({ id }) => id));

  return (
    <>
      {headlines.length > 0 && (
        <Card>
          {headlines.map(headline => <CardRow key={headline} title={headline} />)}
        </Card>
      )}
      <section aria-labelledby="team-points-heading" className="page-section">
        <h2 id="team-points-heading" className="page-section-heading">Team points</h2>
        <Card>
          {teams.map(({ id, name, points }) => (
            <ClickableCardRow
              key={id}
              title={<TeamName name={name} color={teamColors[id]} />}
              rightText={formatPoints(points)}
              href={getTeamHref(id, getEpisodeHref(episodeId))}
            />
          ))}
        </Card>
      </section>
      {events.length > 0 && (
        <section aria-labelledby="what-happened-heading" className="page-section">
          <h2 id="what-happened-heading" className="page-section-heading">What happened</h2>
          {events.map((event, i) => <EventGroupCard key={i} group={event} />)}
        </section>
      )}
      <nav aria-label="Episode navigation" className="episode-nav">
        <EpisodeNavButton label="Previous episode" icon="arrow-left" episodeId={previousEpisodeId} />
        <EpisodeNavButton label="Next episode" icon="arrow-right" episodeId={nextEpisodeId} />
      </nav>
    </>
  );
}

interface EpisodeNavButtonProps {
  label: string;
  icon: 'arrow-left' | 'arrow-right';
  /** Without one, the button is disabled. */
  episodeId?: number;
}

function EpisodeNavButton({ label, icon, episodeId }: EpisodeNavButtonProps) {
  if (episodeId === undefined) return <Button variant="secondary-ground" label={label} icon={icon} disabled />;
  return <ButtonLink variant="secondary-ground" label={label} icon={icon} href={getEpisodeHref(episodeId)} />;
}
