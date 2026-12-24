import { useNavigate } from 'react-router';
import { ClickableCardRow, ExpandableCard } from '../ui';

const COLLAPSED_EPISODE_COUNT = 3;

export interface EpisodeListItem {
    id: number;
    number: number;
    title: string;
    events: string[];
    href: string;
}

export interface EpisodeListProps {
    /** Newest first. */
    episodes: EpisodeListItem[];
}

export function EpisodeList({ episodes }: EpisodeListProps) {
    const navigate = useNavigate();
    const rows = episodes.map(episode => (
        <ClickableCardRow
            key={episode.id}
            title={`${episode.number}. ${episode.title}`}
            subtitle={episode.events.join(' · ')}
            onClick={() => navigate(episode.href)}
        />
    ));
    const hiddenRows = rows.slice(COLLAPSED_EPISODE_COUNT);

    return (
        // An empty array is truthy, so without the length check a short list would still get a button
        <ExpandableCard more={hiddenRows.length > 0 && hiddenRows}>
            {rows.slice(0, COLLAPSED_EPISODE_COUNT)}
        </ExpandableCard>
    );
}
