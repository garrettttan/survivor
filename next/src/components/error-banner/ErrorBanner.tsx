import './ErrorBanner.css';

export interface ErrorBannerProps {
  title: string;
  errors: string[];
}

export function ErrorBanner({ title, errors }: ErrorBannerProps) {
  return (
    <div role="alert" className="error-banner">
      <h2 className="error-banner-title">{title}</h2>
      <ul className="error-banner-list">
        {errors.map(error => <li key={error}>{error}</li>)}
      </ul>
    </div>
  );
}
