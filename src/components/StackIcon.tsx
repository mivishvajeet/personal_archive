import React from 'react';

interface StackIconProps {
  name: string;
}

export const StackIcon: React.FC<StackIconProps> = ({ name }) => {
  const cls = 'w-3.5 h-3.5 shrink-0';

  switch (name) {
    case 'Python':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M11.9 3C8.5 3 8.8 4.5 8.8 4.5V6.6H12.2V7.4H7.2C7.2 7.4 4.5 7.1 4.5 11.2C4.5 15.3 6.8 15.1 6.8 15.1H8.2V13.1C8.2 13.1 8.1 10.8 10.4 10.8H14C14 10.8 16 10.8 16 8.8V5.1C16 5.1 16.3 3 11.9 3ZM10.1 4.4C10.5 4.4 10.8 4.7 10.8 5.1C10.8 5.5 10.5 5.8 10.1 5.8C9.7 5.8 9.4 5.5 9.4 5.1C9.4 4.7 9.7 4.4 10.1 4.4Z"
            fill="#3776AB"
          />
          <path
            d="M12.1 21C15.5 21 15.2 19.5 15.2 19.5V17.4H11.8V16.6H16.8C16.8 16.6 19.5 16.9 19.5 12.8C19.5 8.7 17.2 8.9 17.2 8.9H15.8V10.9C15.8 10.9 15.9 13.2 13.6 13.2H10C10 13.2 8 13.2 8 15.2V18.9C8 18.9 7.7 21 12.1 21ZM13.9 19.6C13.5 19.6 13.2 19.3 13.2 18.9C13.2 18.5 13.5 18.2 13.9 18.2C14.3 18.2 14.6 18.5 14.6 18.9C14.6 19.3 14.3 19.6 13.9 19.6Z"
            fill="#FFD43B"
          />
        </svg>
      );

    case 'SQL':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7.5" ry="3" stroke="#0EA5E9" strokeWidth="1.8" />
          <path d="M4.5 6V12C4.5 13.7 7.9 15 12 15C16.1 15 19.5 13.7 19.5 12V6" stroke="#0EA5E9" strokeWidth="1.8" />
          <path d="M4.5 12V18C4.5 19.7 7.9 21 12 21C16.1 21 19.5 19.7 19.5 18V12" stroke="#0EA5E9" strokeWidth="1.8" />
        </svg>
      );

    case 'PostgreSQL':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M12 4C8.2 4 5.5 6.8 5.5 10.5C5.5 13.5 7 15.8 9.2 16.8L8.8 20L11.8 18.4C12.2 18.5 12.6 18.5 13 18.4C16.4 18 18.5 14.8 18.5 10.5C18.5 6.8 15.8 4 12 4Z"
            stroke="#336791"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="9.8" cy="9.8" r="1.1" fill="#336791" />
          <path d="M13.5 10C15 10 15.5 11.5 15.5 13.8C15.5 15.2 14.7 16 14 16" stroke="#336791" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'JavaScript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#F7DF1E" />
          <path d="M10.5 11.5V16.2C10.5 17.3 9.8 17.8 8.8 17.8C8.1 17.8 7.5 17.4 7.2 16.9" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M17.2 12.7C16.8 12.1 16.1 11.8 15.2 11.8C14.1 11.8 13.4 12.4 13.4 13.2C13.4 14.1 14.1 14.4 15.3 14.8C16.5 15.2 17.3 15.6 17.3 16.7C17.3 17.6 16.4 18.2 15.1 18.2C13.9 18.2 13.1 17.7 12.6 17" stroke="#18181B" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'Apache Spark':
    case 'PySpark':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M12.8 3L14.9 9.1L21 9.8L16.2 13.9L17.6 20L12.1 16.6L6.6 19.8L8.1 13.8L3.4 9.6L9.6 9L12.8 3Z"
            fill="#E25A1C"
          />
        </svg>
      );

    case 'dbt':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M6.5 6.5L12 10L17.5 6.5L14 12L17.5 17.5L12 14L6.5 17.5L10 12L6.5 6.5Z"
            fill="#FF694B"
          />
        </svg>
      );

    case 'BigQuery':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="#4285F4" strokeWidth="1.8" />
          <path d="M8.5 13V11M11 13V8.5M13.5 13V10" stroke="#4285F4" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16.2 16.2L20 20" stroke="#4285F4" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'Databricks':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path d="M12 4L20 8.5L12 13L4 8.5L12 4Z" stroke="#FF3621" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M4 12.5L12 17L20 12.5" stroke="#FF3621" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16.2L12 20.5L20 16.2" stroke="#FF3621" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Kafka':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="10" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="10" cy="5" r="2" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="10" cy="19" r="2" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="17.5" cy="8.2" r="2" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="17.5" cy="15.8" r="2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M10 7V9.2M10 14.8V17M12.5 10.8L15.7 9.1M12.5 13.2L15.7 14.9" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'Apache Beam':
    case 'Dataflow':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path d="M4 7H11L15 12L11 17H4" stroke="#F97316" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 12H20" stroke="#4285F4" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="19" cy="12" r="2" fill="#4285F4" />
        </svg>
      );

    case 'Google Cloud':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M7.5 17.5H17C19.2 17.5 21 15.8 21 13.6C21 11.6 19.5 10 17.5 9.8C16.9 6.9 14.4 5 11.5 5C8.3 5 5.8 7.5 5.6 10.6C4 11.1 3 12.6 3 14.3C3 16.1 4.5 17.5 6.4 17.5H7.5Z"
            stroke="#4285F4"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2" fill="#EA4335" />
        </svg>
      );

    case 'AWS':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path d="M5 14.5C8.5 17.5 15.5 17.5 19 14.5" stroke="#FF9900" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M17.5 13.8L19.8 14.2L19 16.5" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 11.5L9.5 6.5L11.5 11.5M8.2 10H10.8M13.5 6.5L14.8 11.5L16.2 7.8L17.6 11.5L18.8 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Docker':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <rect x="6" y="9" width="3" height="2.6" fill="#2496ED" rx="0.4" />
          <rect x="9.7" y="9" width="3" height="2.6" fill="#2496ED" rx="0.4" />
          <rect x="13.4" y="9" width="3" height="2.6" fill="#2496ED" rx="0.4" />
          <rect x="9.7" y="5.8" width="3" height="2.6" fill="#2496ED" rx="0.4" />
          <path
            d="M3.5 13H19.5C19.5 13 21.5 11.8 21.5 10.5C20.2 10.4 19.3 10.9 18.8 11.5C18.3 15.5 15.6 18 11 18C6.4 18 3.5 16 3.5 13Z"
            fill="#2496ED"
          />
        </svg>
      );

    case 'GitHub Actions':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="#2088FF" strokeWidth="1.8" />
          <path d="M10 8.5L16 12L10 15.5V8.5Z" fill="#2088FF" />
        </svg>
      );

    case 'Terraform':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path d="M4.5 5L9.5 7.9V13.6L4.5 10.7V5Z" fill="#7B42BC" />
          <path d="M10.5 8.4L15.5 11.3V17L10.5 14.1V8.4Z" fill="#7B42BC" />
          <path d="M16.5 11.3L20.5 9V14.7L16.5 17V11.3Z" fill="#5C4EE5" />
          <path d="M10.5 15.2L15.5 18.1V21L10.5 18.1V15.2Z" fill="#7B42BC" />
        </svg>
      );

    case 'OpenCode':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 9.5L11.5 12L8.5 14.5M12.5 14.5H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'AI Studio':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M12 3C12.7 8.1 15.9 11.3 21 12C15.9 12.7 12.7 15.9 12 21C11.3 15.9 8.1 12.7 3 12C8.1 11.3 11.3 8.1 12 3Z"
            fill="#4285F4"
          />
        </svg>
      );

    case 'Claude':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M12 3.5V20.5M3.5 12H20.5M6 6L18 18M18 6L6 18M8.7 4.2L15.3 19.8M15.3 4.2L8.7 19.8"
            stroke="#D97757"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Codex':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9.2 9.2L6.8 12L9.2 14.8M14.8 9.2L17.2 12L14.8 14.8M13 8.5L11 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'FastAPI':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#009688" />
          <path d="M12.8 6.5L8.3 13H12L11.2 17.5L15.7 11H12L12.8 6.5Z" fill="#FFFFFF" />
        </svg>
      );

    case 'React':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="1.9" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#61DAFB" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      );

    case 'Next.js':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9 15.5V8.8L16.4 17.8M15 8.8V13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'RAG':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="6.5" cy="12" r="2.2" stroke="var(--accent)" strokeWidth="1.7" />
          <circle cx="17.5" cy="7" r="2.2" stroke="var(--accent)" strokeWidth="1.7" />
          <circle cx="17.5" cy="17" r="2.2" stroke="var(--accent)" strokeWidth="1.7" />
          <path d="M8.6 11L15.4 7.9M8.6 13L15.4 16.1" stroke="var(--accent)" strokeWidth="1.6" />
        </svg>
      );
  }
};
