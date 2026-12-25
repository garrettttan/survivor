import { useLocation, useNavigate, useSearchParams } from 'react-router';
import type { TeamResponse } from 'shared/team';
import { getOpenTeamId } from '../../routes';
import { TeamSheet } from './TeamSheet';

export interface UrlTeamSheetProps {
  /** Returns the team if the page already has it. Without it, the sheet loads the team itself. */
  getTeamData?: (teamId: number) => TeamResponse | undefined;
}

// The sheet of the team in the URL's ?team=, over whichever page renders this. Shows nothing without one.
export function UrlTeamSheet({ getTeamData }: UrlTeamSheetProps) {
  const { key, pathname } = useLocation();
  const navigate = useNavigate();
  const openTeamId = getOpenTeamId(useSearchParams()[0]);

  if (openTeamId === undefined) return null;

  const close = () => {
    // 'default' means the app was opened at this URL, so going back would leave the site
    if (key === 'default') navigate(pathname, { replace: true });
    // Replacing here would put this page in the history twice, and the Back button would seem to do nothing
    else navigate(-1);
  };

  return (
    <TeamSheet
      key={openTeamId}   // a fresh sheet for each team, so one's data doesn't show while the next loads
      teamId={openTeamId}
      teamData={getTeamData?.(openTeamId)}
      onClose={close}
    />
  );
}
