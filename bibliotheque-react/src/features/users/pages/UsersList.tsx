import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../api/users';
import type { User } from '../../../shared/types';
import { useTranslation } from '../../../contexts/I18nContext';

export default function UsersList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setUsers(await usersApi.list());
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 pb-12 page-enter">
      <div className="animate-fade-in-up mb-8 border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="mb-1 text-[1.9rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('users.title')}</h2>
            <p className="m-0 text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('users.subtitle')}</p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-[0.9rem] font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)]" onClick={() => navigate('/register-user')}>
            {t('users.add')}
          </button>
        </div>
      </div>

      {loading && (
        <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-blue-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400" /> {t('users.loading')}
        </div>
      )}

      {error && (
        <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-red-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          {error}
          <button className="ml-auto rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={load}>
            {t('books.retry')}
          </button>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="animate-fade-in flex items-center justify-center rounded-lg border border-[var(--border)] px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
          {t('users.empty')}
        </div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="animate-fade-in-up delay-2 overflow-x-auto rounded-2xl border border-[var(--border)]" style={{ backgroundColor: 'var(--bg-surface)' }}>
          <table className="w-full border-collapse">
            <thead style={{ backgroundColor: 'var(--bg-card)' }}>
              <tr>
                {[t('users.id'), t('users.name'), t('users.username'), t('users.role'), t('books.actions')].map((h) => (
                  <th key={h} className="whitespace-nowrap border-b border-[var(--border)] px-4 py-3.5 text-left text-[0.8rem] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.userId} className="animate-fade-in transition-colors hover:bg-[var(--bg-card)]" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{u.userId}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}><strong>{u.name}</strong></td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{u.username}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span className="inline-block rounded-full px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-wide"
                      style={['Admin', 'BIBLIOTHECAIRE'].includes(u.role[0]?.roleName) ? { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' } : { backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}>
                      {u.role[0]?.roleName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="flex flex-wrap gap-2">
                      {u.role[0]?.roleName === 'ADHERENT' && (
                        <button className="rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={() => navigate(`/user-details/${u.userId}`)}>
                          {t('users.history')}
                        </button>
                      )}
                      <button className="rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={() => navigate(`/update-user/${u.userId}`)}>
                        {t('users.edit')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
