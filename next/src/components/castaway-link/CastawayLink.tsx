import { getCastawayHref, navigate } from '../../routes';
import { CardHeaderLink } from '../ui';

export interface CastawayLinkProps {
  id: number;
  name: string;
  eliminated: boolean;
}

export function CastawayLink({ id, name, eliminated }: CastawayLinkProps) {
  return (
    <CardHeaderLink muted={eliminated} onClick={() => navigate(getCastawayHref(id))}>
      {name}
    </CardHeaderLink>
  );
}
