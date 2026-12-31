import { getCastawayHref } from '../../routes';
import { CardHeaderLink } from '../ui';

export interface CastawayLinkProps {
  id: number;
  shortName: string;
  eliminated: boolean;
}

export function CastawayLink({ id, shortName, eliminated }: CastawayLinkProps) {
  return (
    <CardHeaderLink muted={eliminated} href={getCastawayHref(id)}>
      {shortName}
    </CardHeaderLink>
  );
}
