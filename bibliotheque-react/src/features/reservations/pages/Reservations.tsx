import { useState, useEffect } from 'react';
import { reservationsApi } from '../api/reservations';
import { booksApi } from '../../books/api/books';
import { usersApi } from '../../users/api/users';
import type { Book, User, ReservationResponse, ReservationStatus } from '../../../shared/types';
import { useTranslation } from '../../../contexts/I18nContext';
import { useAuth } from '../../../contexts/AuthContext';
import { canManageUsers } from '../../../shared/security/roles';

const STATUS_OPTIONS: ReservationStatus[] = ['EN_ATTENTE', 'DISPONIBLE', 'ANNULEE', 'EXPIREE', 'HONOREE'];

export default function Reservations() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [reservations, setReservations] = useState<ReservationResponse[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ReservationStatus | ''>('');

  // Form
  const [livreId, setLivreId] = useState<number | null>(null);
  const [adherentId, setAdherentId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  // Modals
  const [selectedReservation, setSelectedReservation] = useState<ReservationResponse | null>(null);
  const [reservationToCancel, setReservationToCancel] = useState<ReservationResponse | null>(null);
  const [reservationToDelete, setReservationToDelete] = useState<ReservationResponse | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isBibliothecaire = canManageUsers(user?.roles);
  const isAdherent = user?.roles?.some((r) => r.roleName === 'ADHERENT') ?? false;

  const friendlyError = (err: any, fallback: string) => {
    const status = err?.response?.status ?? 0;
    const message = err?.response?.data?.message;

    if (message) return message;
    if (status === 0) return t('error.serverOffline');
    if (status === 400) return t('error.badRequest');
    if (status === 401) return t('error.sessionExpired');
    if (status === 403) return t('error.forbiddenAction');
    if (status === 404) return t('error.notFound');
    if (status === 409) return t('reservations.error.conflict');
    return t(fallback);
  };

  const currentUserAsOption = (): User | null => {
    if (!user) return null;
    return {
      userId: user.userId,
      name: user.name,
      username: user.username || user.name,
      password: '',
      role: user.roles,
    };
  };

  const loadData = async (status?: ReservationStatus) => {
    setLoading(true);
    setError('');
    try {
      const reservationsRequest = status === 'EXPIREE'
        ? reservationsApi.getExpired()
        : reservationsApi.list(status || undefined);

      const [res, bks, usrs] = isBibliothecaire
        ? await Promise.all([reservationsRequest, booksApi.list(), usersApi.list()])
        : await Promise.all([reservationsRequest, booksApi.list(), Promise.resolve(currentUserAsOption() ? [currentUserAsOption() as User] : [])]);

      setReservations(res);
      setBooks(bks);
      setUsers(usrs);
    } catch (err: any) {
      setError(friendlyError(err, 'reservations.error.load'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdherent && user?.userId) {
      setAdherentId(user.userId);
    }
    loadData();
  }, []);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as ReservationStatus | '';
    setSelectedStatus(val);
    loadData(val || undefined);
  };

  const handleCreate = async () => {
    const finalAdherentId = isBibliothecaire ? adherentId : user?.userId ?? null;
    if (livreId === null || finalAdherentId === null) return;
    setCreating(true);
    setError('');
    try {
      await reservationsApi.create({ livreId, adherentId: finalAdherentId });
      setSuccessMessage(t('reservations.success.created'));
      setLivreId(null);
      setAdherentId(isBibliothecaire ? null : finalAdherentId);
      loadData(selectedStatus || undefined);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setError(friendlyError(err, 'reservations.error.create'));
    } finally {
      setCreating(false);
    }
  };

  const handleView = async (reservationId: number) => {
    setError('');
    try {
      setSelectedReservation(await reservationsApi.getById(reservationId));
    } catch (err: any) {
      setError(friendlyError(err, 'reservations.error.view'));
    }
  };

  const handleCancel = async () => {
    if (!reservationToCancel) return;
    setCancelling(true);
    setError('');
    try {
      await reservationsApi.cancel(reservationToCancel.id);
      setReservationToCancel(null);
      loadData(selectedStatus || undefined);
    } catch (err: any) {
      setReservationToCancel(null);
      setError(friendlyError(err, 'reservations.error.cancel'));
    } finally {
      setCancelling(false);
    }
  };

  const handleDelete = async () => {
    if (!reservationToDelete) return;
    setDeleting(true);
    setError('');
    try {
      await reservationsApi.delete(reservationToDelete.id);
      setReservationToDelete(null);
      loadData(selectedStatus || undefined);
    } catch (err: any) {
      setReservationToDelete(null);
      setError(friendlyError(err, 'reservations.error.delete'));
    } finally {
      setDeleting(false);
    }
  };

  const canCancel = (r: ReservationResponse) => ['EN_ATTENTE', 'DISPONIBLE'].includes(r.statut);
  const canSubmitReservation = livreId !== null && (isBibliothecaire ? adherentId !== null : !!user?.userId);

  const badgeStyle = (statut: string) => {
    switch (statut) {
      case 'EN_ATTENTE': return { backgroundColor: 'var(--color-accent-muted)', color: 'var(--color-accent)' };
      case 'DISPONIBLE': return { backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'ANNULEE': return { backgroundColor: 'rgba(112, 104, 88, 0.2)', color: 'var(--text-secondary)' };
      case 'EXPIREE': return { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' };
      case 'HONOREE': return { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' };
      default: return {};
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 pb-12 page-enter">
      {/* Header */}
      <div className="animate-fade-in-up mb-8 border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="mb-1 text-[1.9rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('reservations.title')}</h2>
            <p className="m-0 text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('reservations.subtitle')}</p>
          </div>
          <div className="min-w-[240px]">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="statut">{t('reservations.filter')}</label>
            <select className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="statut" value={selectedStatus} onChange={handleFilterChange}>
              <option value="">—</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Create form */}
      <div className="animate-fade-in-up delay-1 mb-6 rounded-2xl border border-[var(--border)] p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <h3 className="mb-4 text-[1.45rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('reservations.create')}</h3>
        <div className="grid items-end gap-3 md:grid-cols-[2fr_2fr_auto]">
          <div>
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="livreId">{t('reservations.book')}</label>
            <select className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="livreId" value={livreId ?? ''} onChange={(e) => setLivreId(e.target.value ? Number(e.target.value) : null)}>
              <option value="">{t('reservations.book.select')}</option>
              {books.map((b) => (
                <option key={b.bookId} value={b.bookId}>{b.bookName} — {b.bookAuthor} ({b.noOfCopies})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="adherentId">{t('reservations.user')}</label>
            {isBibliothecaire ? (
              <select className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="adherentId" value={adherentId ?? ''} onChange={(e) => setAdherentId(e.target.value ? Number(e.target.value) : null)}>
                <option value="">{t('reservations.user.select')}</option>
                {users.map((u) => (
                  <option key={u.userId} value={u.userId}>{u.name} — {u.username}</option>
                ))}
              </select>
            ) : (
              <input className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] opacity-80 outline-none" style={{ color: 'var(--text-primary)' }} id="adherentId" value={user ? `${user.name} — ${user.username || user.name}` : ''} disabled />
            )}
          </div>
          <div>
            <button className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-[0.9rem] font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-50" onClick={handleCreate} disabled={creating || !canSubmitReservation}>
              {creating && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />} {t('reservations.submit')}
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      {successMessage && <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-green-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}>{successMessage}</div>}
      {loading && <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-blue-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}><span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400" /> {t('reservations.loading')}</div>}
      {error && (
        <div className="animate-fade-in mb-4 flex flex-wrap items-center gap-2.5 rounded-lg border border-red-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          <span>{error}</span>
          <button className="ml-auto rounded-md border px-3.5 py-1.5 text-[0.82rem] font-semibold transition-all hover:bg-white/10" style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} onClick={() => loadData(selectedStatus || undefined)}>
            {t('books.retry')}
          </button>
        </div>
      )}
      {!loading && !error && reservations.length === 0 && <div className="animate-fade-in flex items-center justify-center rounded-lg border border-[var(--border)] px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>{t('reservations.empty')}</div>}

      {/* Table */}
      {!loading && reservations.length > 0 && (
        <div className="animate-fade-in-up delay-2 overflow-x-auto rounded-2xl border border-[var(--border)]" style={{ backgroundColor: 'var(--bg-surface)' }}>
          <table className="w-full border-collapse">
            <thead style={{ backgroundColor: 'var(--bg-card)' }}>
              <tr>
                {[t('reservations.book'), t('reservations.user'), t('reservations.status'), t('reservations.date'), t('reservations.expiry'), t('reservations.actions')].map((h) => (
                  <th key={h} className="whitespace-nowrap border-b border-[var(--border)] px-4 py-3.5 text-left text-[0.8rem] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r.id} className="animate-fade-in transition-colors hover:bg-[var(--bg-card)]" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}><strong>{r.livreNom}</strong></td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{r.adherentUsername}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span className="inline-block rounded-full px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-wide" style={badgeStyle(r.statut)}>{r.statut}</span>
                  </td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{new Date(r.dateReservation).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{new Date(r.dateExpiration).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="flex flex-wrap gap-2">
                      <button className="rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={() => handleView(r.id)}>{t('reservations.view')}</button>
                      {canCancel(r) && <button className="rounded-md bg-[var(--color-danger)] px-3.5 py-1.5 text-[0.82rem] font-semibold text-white transition-all hover:bg-[#d46a6a] hover:-translate-y-px" onClick={() => setReservationToCancel(r)}>{t('reservations.cancel')}</button>}
                      {isBibliothecaire && <button className="rounded-md border px-3.5 py-1.5 text-[0.82rem] font-semibold transition-all" style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} onClick={() => setReservationToDelete(r)}>{t('reservations.delete')}</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {selectedReservation && (
        <>
          <div className="fixed inset-0 z-[1040] animate-fade-in bg-black/60 backdrop-blur-sm" onClick={() => setSelectedReservation(null)} />
          <div className="fixed inset-0 z-[1050] flex items-center justify-center p-5 animate-fade-in">
            <div className="w-full max-w-[540px] rounded-2xl border border-[var(--border)] p-7 shadow-2xl animate-slide-up" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <h3 className="mb-3 text-[1.25rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('reservations.detail.title')}</h3>
              <div className="mt-4 grid gap-3">
                {[
                  [t('reservations.book'), selectedReservation.livreNom],
                  [t('reservations.user'), selectedReservation.adherentUsername],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[160px_1fr] gap-1.5 border-b border-[var(--border)] pb-3">
                    <dt className="text-[0.88rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</dt>
                    <dd className="m-0">{value}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[160px_1fr] gap-1.5 border-b border-[var(--border)] pb-3">
                  <dt className="text-[0.88rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>{t('reservations.status')}</dt>
                  <dd className="m-0"><span className="inline-block rounded-full px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-wide" style={badgeStyle(selectedReservation.statut)}>{selectedReservation.statut}</span></dd>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-1.5 border-b border-[var(--border)] pb-3">
                  <dt className="text-[0.88rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>{t('reservations.date')}</dt>
                  <dd className="m-0">{new Date(selectedReservation.dateReservation).toLocaleString()}</dd>
                </div>
                <div className="grid grid-cols-[160px_1fr] gap-1.5 pb-3">
                  <dt className="text-[0.88rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>{t('reservations.expiry')}</dt>
                  <dd className="m-0">{new Date(selectedReservation.dateExpiration).toLocaleString()}</dd>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2.5">
                <button className="rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-[0.9rem] font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)]" onClick={() => setSelectedReservation(null)}>{t('reservations.detail.close')}</button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Cancel Modal */}
      {reservationToCancel && (
        <>
          <div className="fixed inset-0 z-[1040] animate-fade-in bg-black/60 backdrop-blur-sm" onClick={() => !cancelling && setReservationToCancel(null)} />
          <div className="fixed inset-0 z-[1050] flex items-center justify-center p-5 animate-fade-in">
            <div className="w-full max-w-[540px] rounded-2xl border border-[var(--border)] p-7 shadow-2xl animate-slide-up" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <h3 className="mb-3 text-[1.25rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('reservations.cancel.title')}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                {t('reservations.cancel.confirm')} <strong>{reservationToCancel.livreNom}</strong> {t('reservations.cancel.for')} <strong>{reservationToCancel.adherentUsername}</strong> ?
              </p>
              <div className="mt-5 flex justify-end gap-2.5">
                <button className="rounded-md border border-[var(--border)] bg-transparent px-5 py-2.5 text-[0.9rem] font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)]" onClick={() => setReservationToCancel(null)} disabled={cancelling}>{t('reservations.cancel.keep')}</button>
                <button className="inline-flex items-center gap-2 rounded-md bg-[var(--color-danger)] px-5 py-2.5 text-[0.9rem] font-semibold text-white transition-all hover:bg-[#d46a6a] disabled:cursor-not-allowed disabled:opacity-50" onClick={handleCancel} disabled={cancelling}>
                  {cancelling && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />} {t('reservations.cancel.yes')}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Modal */}
      {reservationToDelete && (
        <>
          <div className="fixed inset-0 z-[1040] animate-fade-in bg-black/60 backdrop-blur-sm" onClick={() => !deleting && setReservationToDelete(null)} />
          <div className="fixed inset-0 z-[1050] flex items-center justify-center p-5 animate-fade-in">
            <div className="w-full max-w-[540px] rounded-2xl border border-[var(--border)] p-7 shadow-2xl animate-slide-up" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <h3 className="mb-3 text-[1.25rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('reservations.delete.title')}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                {t('reservations.delete.confirm')} <strong>{reservationToDelete.livreNom}</strong> {t('reservations.cancel.for')} <strong>{reservationToDelete.adherentUsername}</strong> ?
              </p>
              <div className="mt-5 flex justify-end gap-2.5">
                <button className="rounded-md border border-[var(--border)] bg-transparent px-5 py-2.5 text-[0.9rem] font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)]" onClick={() => setReservationToDelete(null)} disabled={deleting}>{t('reservations.cancel.keep')}</button>
                <button className="inline-flex items-center gap-2 rounded-md bg-[var(--color-danger)] px-5 py-2.5 text-[0.9rem] font-semibold text-white transition-all hover:bg-[#d46a6a] disabled:cursor-not-allowed disabled:opacity-50" onClick={handleDelete} disabled={deleting}>
                  {deleting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />} {t('reservations.delete.yes')}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
