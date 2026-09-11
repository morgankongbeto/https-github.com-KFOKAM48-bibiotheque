import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../api/users';
import { useTranslation } from '../../../contexts/I18nContext';

export default function RegisterUser() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ADHERENT');
  const [error, setError] = useState('');

  const getErrorMessage = (err: any) => {
    const status = err?.response?.status ?? 0;
    const message = err?.response?.data?.message;

    if (message) return message;
    if (status === 0) return t('error.serverOffline');
    if (status === 401) return t('error.sessionExpired');
    if (status === 403) return t('user.error.createForbidden');
    if (status === 409) return t('user.error.createConflict');
    return t('user.error.createFallback');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await usersApi.create({ name, username, password, role: [{ roleName: role }] } as any);
      navigate('/users');
    } catch (err: any) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 pb-12 page-enter">
      <div className="animate-fade-in-up mb-8 border-b border-[var(--border)] pb-5">
        <h2 className="mb-1 text-[1.9rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('user.create.title')}</h2>
        <p className="m-0 text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('user.create.subtitle')}</p>
      </div>

      {error && (
        <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-red-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          {error}
        </div>
      )}

      <div className="animate-fade-in-up delay-2 max-w-[600px] rounded-2xl border border-[var(--border)] p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="name">{t('user.fullName')}</label>
            <input type="text" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('user.fullName.ph')} />
          </div>
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="username">{t('user.username')}</label>
            <input type="text" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder={t('user.username.ph')} />
          </div>
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="password">{t('user.password')}</label>
            <input type="password" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('user.password.ph')} />
          </div>
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="role">{t('user.role')}</label>
            <select className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="ADHERENT">{t('user.role.adherent')}</option>
              <option value="BIBLIOTHECAIRE">{t('user.role.bibliothecaire')}</option>
              <option value="Admin">{t('user.role.admin')}</option>
            </select>
          </div>
          <div className="mt-6 flex gap-3">
            <button className="inline-flex items-center gap-2 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-[0.9rem] font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)]" type="submit">{t('user.create.submit')}</button>
            <button className="rounded-md border border-[var(--border)] bg-transparent px-5 py-2.5 text-[0.9rem] font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)]" type="button" onClick={() => navigate('/users')}>{t('book.cancel')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
