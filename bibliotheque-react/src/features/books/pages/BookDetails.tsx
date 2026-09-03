import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { booksApi } from '../api/books';
import { borrowApi } from '../../borrow/api/borrow';
import type { Book, Borrow } from '../../../shared/types';
import { useTranslation } from '../../../contexts/I18nContext';

export default function BookDetails() {
  const { t } = useTranslation();
  const { bookId } = useParams<{ bookId: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!bookId) return;
    setLoading(true);
    setError('');
    try {
      const [b, history] = await Promise.all([
        booksApi.getById(Number(bookId)),
        borrowApi.getByBook(Number(bookId)),
      ]);
      setBook(b);
      setBorrows(history);
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [bookId]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 pb-12 page-enter">
      <div className="animate-fade-in-up mb-8 border-b border-[var(--border)] pb-5">
        <h2 className="mb-1 text-[1.9rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('book.details.title')}</h2>
        <p className="m-0 text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('book.details.book')} : <strong>{book?.bookName ?? '—'}</strong></p>
      </div>

      {loading && (
        <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-blue-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400" /> {t('book.details.loading')}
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

      {!loading && !error && (
        <div className="animate-fade-in-up delay-2 overflow-x-auto rounded-2xl border border-[var(--border)]" style={{ backgroundColor: 'var(--bg-surface)' }}>
          <table className="w-full border-collapse">
            <thead style={{ backgroundColor: 'var(--bg-card)' }}>
              <tr>
                {[t('book.details.userId'), t('book.details.issue'), t('book.details.return')].map((h) => (
                  <th key={h} className="whitespace-nowrap border-b border-[var(--border)] px-4 py-3.5 text-left text-[0.8rem] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {borrows.map((b) => (
                <tr key={b.borrowId} className="animate-fade-in transition-colors hover:bg-[var(--bg-card)]" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{b.userId}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{new Date(b.issueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    {b.returnDate ? (
                      new Date(b.returnDate).toLocaleDateString()
                    ) : (
                      <span className="inline-block rounded-full px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-wide" style={{ backgroundColor: 'var(--color-accent-muted)', color: 'var(--color-accent)' }}>{t('book.details.notReturned')}</span>
                    )}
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
