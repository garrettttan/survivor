import { useNavigate } from 'react-router';
import { getCastawayHref } from '../../routes';
import { CardHeaderLink } from '../ui';

export interface CastawayLinkProps {
  id: number;
  name: string;
  eliminated: boolean;
}

export function CastawayLink({ id, name, eliminated }: CastawayLinkProps) {
  const navigate = useNavigate();
  return (
    <CardHeaderLink muted={eliminated} onClick={() => navigate(getCastawayHref(id))}>
      {name}
    </CardHeaderLink>
  );
}
