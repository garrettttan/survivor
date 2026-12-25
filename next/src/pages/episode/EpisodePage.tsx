import { useEffect, useState } from 'react';
import type { EpisodeEvent, EpisodeResponse } from 'shared/episode';
import { fetchEpisode } from '../../api/episode';
import { CastawayLink } from '../../components/castaway-link/CastawayLink';
import { TeamName } from '../../components/team-name/TeamName';
import { UrlTeamSheet } from '../../components/team-sheet/UrlTeamSheet';
import { Button, ButtonLink, Card, CardHeader, CardRow, ClickableCardRow, TitleHeader } from '../../components/ui';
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
      <header className="episode-header">
        <Button variant="secondary-ground" icon="arrow-left" aria-label="Back" onClick={() => window.history.back()} />
        {episode ? <EpisodeHeader {...episode} /> : <h1 className="episode-not-found">Episode not found</h1>}
      </header>
      {episode && <EpisodeContent episode={episode} />}
      <UrlTeamSheet />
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
  const { id: episodeId, headlines, teams, eventGroups, previousEpisodeId, nextEpisodeId } = episode;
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
              href={getTeamHref(id, getEpisodeHref(episodeId))}
            />
          ))}
        </Card>
      </section>
      {eventGroups.length > 0 && (
        <section aria-labelledby="what-happened-heading" className="page-section">
          <h2 id="what-happened-heading" className="page-section-heading">What happened</h2>
          {eventGroups.map(({ label, events }, i) => (
            <Card key={i}>
              <CardHeader>{label}</CardHeader>
              {events.map((event, j) => <EventRow key={j} event={event} />)}
            </Card>
          ))}
        </section>
      )}
      <nav aria-label="Episode navigation" className="episode-nav">
        <EpisodeNavButton label="Previous episode" icon="arrow-left" episodeId={previousEpisodeId} />
        <EpisodeNavButton label="Next episode" icon="arrow-right" episodeId={nextEpisodeId} />
      </nav>
    </>
  );
}

function EventRow({ event }: { event: EpisodeEvent }) {
  return <div className="episode-event">{event.type === 'votes' ? <VotesRow {...event} /> : <OutcomeRow {...event} />}</div>;
}

function OutcomeRow({ text, castaway, points }: Extract<EpisodeEvent, { type: 'outcome' }>) {
  return <CardRow title={<>{text} · <CastawayLink {...castaway} /></>} rightText={formatPoints(points)} />;
}

function VotesRow({ target, voters, pointsEach }: Extract<EpisodeEvent, { type: 'votes' }>) {
  return (
    <CardRow
      title={<>{voters.length} {voters.length === 1 ? 'vote' : 'votes'} for <CastawayLink {...target} /></>}
      subtitle={
        <span className="episode-voters">
          {voters.map(voter => <CastawayLink key={voter.id} {...voter} />)}
        </span>
      }
      rightText={<>{formatPoints(pointsEach)} <span className="episode-points-each">ea</span></>}
    />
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
