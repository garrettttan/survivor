import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import type {
  CastawayAdvantage,
  CastawayEvent,
  CastawayResponse,
  TribeStint,
} from 'shared/castaway';
import type { HomeResponse } from 'shared/home';
import { fetchCastaway } from '../../api/castaway';
import { fetchHome } from '../../api/home';
import { CastawayLink } from '../../components/castaway-link/CastawayLink';
import { TeamName } from '../../components/team-name/TeamName';
import { HomeDataTeamSheet } from '../../components/team-sheet/HomeDataTeamSheet';
import { TribeBadge } from '../../components/tribe-badge/TribeBadge';
import {
  Button,
  Card,
  CardHeaderLink,
  CardRow,
  CardRowGroup,
  ExpandableCardHeader,
  TitleHeader,
} from '../../components/ui';
import { formatPoints } from '../../format-points';
import { getCastawayHref, getOpenTeamId, getTeamHref } from '../../routes';
import { getTeamColors } from '../../team-colors';
import './CastawayPage.css';

export interface CastawayPageProps {
  castawayId: number;
}

export function CastawayPage({ castawayId }: CastawayPageProps) {
  // Undefined while loading, null when there is no such castaway
  const [castaway, setCastaway] = useState<CastawayResponse | null>();
  const [homeData, setHomeData] = useState<HomeResponse>();
  const { key, pathname } = useLocation();
  const navigate = useNavigate();
  const openTeamId = getOpenTeamId(useSearchParams()[0]);
  const sheetNeedsData = openTeamId !== undefined && !homeData;

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchCastaway(castawayId).then(setCastaway);
  }, [castawayId]);

  // The castaway endpoint doesn't have what the team sheet shows, so it comes from the home page's
  useEffect(() => {
    if (sheetNeedsData) fetchHome().then(setHomeData);
  }, [sheetNeedsData]);

  const closeTeamSheet = () => {
    // 'default' means the app was opened at this URL, so going back would leave the site
    if (key === 'default') navigate(pathname, { replace: true });
    // Replacing here would put this page in the history twice, and the Back button would seem to do nothing
    else navigate(-1);
  };

  if (castaway === undefined) {
    return (
      <main className="page">
        <h1>Loading</h1>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="castaway-header">
        <Button variant="ground" icon="arrow-left" aria-label="Back" onClick={() => window.history.back()} />
        {castaway ? <CastawayHeader castaway={castaway} /> : <h1 className="castaway-not-found">Castaway not found</h1>}
      </header>
      {castaway && castaway.advantages.length > 0 && (
        <section aria-labelledby="advantages-heading" className="page-section">
          <h2 id="advantages-heading" className="page-section-heading">Advantages</h2>
          <Card>
            {castaway.advantages.map((advantage, i) => (
              <AdvantageRow key={i} {...advantage} />   // by index because they can have two of the same advantage
            ))}
          </Card>
        </section>
      )}
      {castaway && (
        <section aria-labelledby="their-game-heading" className="page-section">
          <h2 id="their-game-heading" className="page-section-heading">Their game</h2>
          {castaway.stints.map(stint => <TribeStintCard key={stint.firstEpisode} stint={stint} />)}
        </section>
      )}
      {openTeamId !== undefined && homeData && (
        <HomeDataTeamSheet homeData={homeData} teamId={openTeamId} onClose={closeTeamSheet} />
      )}
    </main>
  );
}

function AdvantageRow({ textBefore, name, textAfter, held }: CastawayAdvantage) {
  const nameWithIcon = `◆ ${name}`;
  return (
    <CardRow
      title={
        <span className="castaway-advantage">
          {textBefore} {held ? <strong>{nameWithIcon}</strong> : nameWithIcon} {textAfter}
        </span>
      }
    />
  );
}

function CastawayHeader({ castaway }: { castaway: CastawayResponse }) {
  const { id, name, placement, teamId, teamName, allTeamIds, points } = castaway;
  const caption = (
    <>
      {placement && `${placement} · `}Drafted by{' '}
      <CardHeaderLink href={getTeamHref(teamId, getCastawayHref(id))}>
        <TeamName name={teamName} color={getTeamColors(allTeamIds)[teamId]} />
      </CardHeaderLink>
    </>
  );
  return <TitleHeader title={name} caption={caption} rightText={points} rightCaption="points" onGround />;
}

function TribeStintCard({ stint }: { stint: TribeStint }) {
  const { tribe, firstEpisode, lastEpisode, tribemates, episodes } = stint;
  return (
    <Card>
      <ExpandableCardHeader
        detailsLabel={`${tribemates.length} tribemates`}
        details={tribemates.map(tribemate => <CastawayLink key={tribemate.id} {...tribemate} />)}
      >
        <TribeBadge {...tribe} />
        Ep {firstEpisode === lastEpisode ? firstEpisode : `${firstEpisode}–${lastEpisode}`}
      </ExpandableCardHeader>
      {episodes.map(({ number, events }) => (
        <CardRowGroup key={number} eyebrow={`Episode ${number}`}>
          {events.map((event, i) => <EventRow key={i} {...event} />)}
        </CardRowGroup>
      ))}
    </Card>
  );
}

function EventRow({ text, castaway, points }: CastawayEvent) {
  return (
    <CardRow
      title={castaway ? <>{text} <CastawayLink {...castaway} /></> : text}
      rightText={points === 0 ? <span className="castaway-zero-points">0</span> : points && formatPoints(points)}
    />
  );
}
