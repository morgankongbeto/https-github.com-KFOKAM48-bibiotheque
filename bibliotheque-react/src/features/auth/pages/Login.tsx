import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, User, Lock, BookOpen, Info } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useTranslation } from '../../../contexts/I18nContext';
import bgImage from '../../../assets/bg.jpeg';

export default function Login() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      await login(username, password);
      navigate('/books');
    } catch {
      setError(true);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-10">
       <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }} />
        <div className="absolute inset-0" style={{ backgroundColor: 'var(--bg-body)', opacity: 0.5 }} />
      </div>
      <div className="animate-fade-in w-full max-w-[440px] rounded-2xl border border-[var(--border)] p-9 shadow-xl" style={{ backgroundColor: 'var(--bg-surface)' }}>
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4">
            <BookOpen size={32} className="mx-auto text-[var(--color-accent)]" />
          </div>
          <h1 className="mb-1.5 text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {t('login.title')}
          </h1>
          <p className="m-0 text-[0.9rem]" style={{ color: 'var(--text-secondary)' }}>
            {t('login.subtitle')}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-red-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
            <span className="text-lg">⚠️</span> {t('login.error')}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="username">
              <User size={16} className="inline" /> {t('login.username')}
            </label>
            <input
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]"
              style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('login.username.ph')}
              required
              autoFocus
            />
            <small className="mt-1.5 flex items-center gap-1.5 text-[0.8rem]" style={{ color: 'var(--text-muted)' }}>
              <Info size={14} /> {t('login.username.hint')}
            </small>
          </div>

          <div className="mb-5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="password">
              <Lock size={16} className="inline" /> {t('login.password')}
            </label>
            <input
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]"
              style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('login.password.ph')}
              required
            />
          </div>

          <button
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[var(--color-accent)] px-6 py-3 text-base font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)] hover:-translate-y-px hover:shadow-[0_4px_16px_var(--color-accent-glow)] disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none disabled:shadow-none"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <LogIn size={18} />
            )}
            {t('login.submit')}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-7 border-t border-[var(--border)] pt-5 text-center">
          <span className="block text-[0.9rem]" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-display)' }}>
            {t('login.brand')}
          </span>
          <span className="block text-[0.7rem] uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>
            {t('brand.sub')}
          </span>
        </div>
      </div>
    </div>
  );
}
