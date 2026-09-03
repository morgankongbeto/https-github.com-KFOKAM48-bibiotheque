import { Link } from 'react-router-dom';
import { LogIn, BookOpen, MapPin } from 'lucide-react';
import { useTranslation } from '../../../contexts/I18nContext';
import bgImage from '../../../assets/bg.jpeg';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="relative flex min-h-[calc(100vh-72px)] items-center">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }} />
        <div className="absolute inset-0" style={{ backgroundColor: 'var(--bg-body)', opacity: 0.5 }} />
      </div>

      {/* Content */}
      <div className="animate-fade-in relative z-10 mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center">
        {/* Left */}
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-1.5 text-[0.78rem] tracking-wide" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
            <MapPin size={14} />
            {t('home.badge')}
          </div>

          <h1 className="animate-slide-up mb-6 text-6xl font-bold leading-[1.1]" style={{ fontFamily: 'var(--font-display)' }}>
            {t('home.title1')}<br />
            <em className="text-[var(--color-accent)]" style={{ fontStyle: 'italic' }}>{t('home.title2')}</em><br />
            {t('home.title3')}
          </h1>

          <p className="animate-slide-up mb-9 max-w-md text-lg leading-relaxed" style={{ animationDelay: '0.1s', color: 'var(--text-secondary)' }}>
            {t('home.subtitle')}
          </p>

          <div className="animate-slide-up flex flex-wrap gap-3.5" style={{ animationDelay: '0.2s' }}>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--color-accent)] px-8 py-3.5 text-base font-semibold text-[var(--text-on-accent)] no-underline transition-all hover:bg-[var(--color-accent-hover)] hover:-translate-y-px hover:shadow-[0_4px_16px_var(--color-accent-glow)]">
              <LogIn size={20} /> {t('home.cta.login')}
            </Link>
            <Link to="/books" className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--color-accent)] bg-transparent px-8 py-3.5 text-base font-semibold text-[var(--color-accent)] no-underline transition-all hover:bg-[var(--color-accent-muted)] hover:border-[var(--color-accent-hover)]">
              <BookOpen size={20} /> {t('home.cta.catalog')}
            </Link>
          </div>
        </div>

        {/* Right */}
        <div className="animate-fade-in flex flex-col gap-4" style={{ animationDelay: '0.3s' }}>
          {/* Visual Card */}
          <div className="rounded-2xl border border-[var(--border)] p-9 text-right" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <div className="flex flex-col items-end gap-3">
              <div className="text-5xl font-semibold leading-none" style={{ color: 'var(--color-accent)' }}>KGT</div>
              <p className="text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('home.visual.label')}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--border)] p-6 text-center" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="mb-1 block text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-accent)' }}>
                {t('home.stat1.value')}
              </div>
              <div className="block text-[0.78rem] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                {t('home.stat1.label')}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] p-6 text-center" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="mb-1 block text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-accent)' }}>
                {t('home.stat2.value')}
              </div>
              <div className="block text-[0.78rem] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                {t('home.stat2.label')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
