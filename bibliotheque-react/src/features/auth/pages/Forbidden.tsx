import { Link } from 'react-router-dom';
import { useTranslation } from '../../../contexts/I18nContext';

export default function Forbidden() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[calc(100vh-72px)] flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-5 text-6xl opacity-60">🔒</div>
      <h2 className="mb-2.5">{t('forbidden.title')}</h2>
      <p className="mb-7 max-w-sm" style={{ color: 'var(--text-secondary)' }}>
        {t('forbidden.text')}
      </p>
      <Link to="/" className="inline-flex items-center gap-2 rounded-md bg-[var(--color-accent)] px-5 py-2.5 font-semibold text-[var(--text-on-accent)] no-underline transition-all hover:bg-[var(--color-accent-hover)]">
        {t('forbidden.home')}
      </Link>
    </div>
  );
}
