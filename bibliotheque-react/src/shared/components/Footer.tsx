import { Link } from 'react-router-dom';
import { useTranslation } from '../../contexts/I18nContext';

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[var(--border)] transition-all duration-300" style={{ backgroundColor: 'var(--bg-surface)' }}>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[2fr_1fr_1fr]">
        {/* Brand */}
        <div>
          <Link className="mb-3.5 inline-flex flex-col no-underline" to="/">
            <span className="font-display text-2xl font-bold text-[var(--color-accent)] leading-tight">
              {t('brand.name')}
            </span>
            <span className="text-[0.65rem] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">
              {t('brand.sub')}
            </span>
          </Link>
          <p className="mt-0 max-w-xs text-[0.9rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t('footer.desc')}
          </p>
        </div>

        {/* Nav */}
        <div>
          <h4 className="mb-4 text-[0.78rem] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            {t('footer.nav')}
          </h4>
          <ul className="m-0 list-none p-0">
            <li className="mb-2.5"><Link to="/books" className="text-[0.9rem] no-underline transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--text-secondary)' }}>{t('footer.books')}</Link></li>
            <li className="mb-2.5"><Link to="/users" className="text-[0.9rem] no-underline transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--text-secondary)' }}>{t('footer.users')}</Link></li>
            <li className="mb-2.5"><Link to="/reservations" className="text-[0.9rem] no-underline transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--text-secondary)' }}>{t('footer.reservations')}</Link></li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className="mb-4 text-[0.78rem] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            {t('footer.legal')}
          </h4>
          <ul className="m-0 list-none p-0">
            <li className="mb-2.5"><a href="#" className="text-[0.9rem] no-underline transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--text-secondary)' }}>{t('footer.privacy')}</a></li>
            <li className="mb-2.5"><a href="#" className="text-[0.9rem] no-underline transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--text-secondary)' }}>{t('footer.terms')}</a></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between border-t border-[var(--border)] px-6 py-4 text-[0.82rem]" style={{ color: 'var(--text-muted)' }}>
        <span>&copy; {year} {t('brand.name')}. {t('footer.rights')}</span>
        
      </div>
    </footer>
  );
}
