import { useId, type ReactNode } from 'react';
import './EventFormField.css';

export interface EventFormFieldProps {
  label: string;
  optional?: boolean;
  children: ReactNode;
}

// One labeled part of an event's form, for use inside an EventForm
export function EventFormField({ label, optional = false, children }: EventFormFieldProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="event-form-field">
      <div className="event-form-field-header">
        <h2 id={headingId} className="event-form-field-heading">{label}</h2>
        {optional && <span className="event-form-field-optional">Optional</span>}
      </div>
      {children}
    </section>
  );
}
