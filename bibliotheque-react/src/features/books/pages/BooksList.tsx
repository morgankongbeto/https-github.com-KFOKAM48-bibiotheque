import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksApi } from '../api/books';
import type { Book } from '../../../shared/types';
import { useTranslation } from '../../../contexts/I18nContext';
import livreImage from '../../../assets/livre.jpeg';

export default function BooksList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setBooks(await booksApi.list());
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer ce livre ?')) return;
    try {
      await booksApi.delete(id);
      setBooks((prev) => prev.filter((b) => b.bookId !== id));
    } catch {}
  };

  return (
    <div className="relative min-h-[calc(100vh-72px)]">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${livreImage})` }} />
        <div className="absolute inset-0" style={{ backgroundColor: 'var(--bg-body)', opacity: 0.6 }} />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-8 pb-12 page-enter">
      {/* Header */}
      <div className="animate-fade-in-up mb-8 border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="mb-1 text-[1.9rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('books.title')}</h2>
            <p className="m-0 text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('books.subtitle')}</p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-[0.9rem] font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)] hover:-translate-y-px hover:shadow-[0_4px_16px_var(--color-accent-glow)]" onClick={() => navigate('/create-book')}>
            {t('books.add')}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-blue-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400" /> {t('books.loading')}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="animate-fade-in mb-4 flex items-center gap-2.5 rounded-lg border border-red-900/25 px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          {error}
          <button className="ml-auto rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={load}>
            {t('books.retry')}
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && books.length === 0 && (
        <div className="animate-fade-in flex items-center justify-center rounded-lg border border-[var(--border)] px-4 py-3.5 text-[0.92rem]" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
          {t('books.empty')}
        </div>
      )}

      {/* Table */}
      {!loading && !error && books.length > 0 && (
        <div className="animate-fade-in-up delay-2 overflow-x-auto rounded-2xl border border-[var(--border)]" style={{ backgroundColor: 'var(--bg-surface)' }}>
          <table className="w-full border-collapse">
            <thead style={{ backgroundColor: 'var(--bg-card)' }}>
              <tr>
                {[t('books.id'), t('books.name'), t('books.author'), t('books.genre'), t('books.copies'), t('books.actions')].map((h) => (
                  <th key={h} className="whitespace-nowrap border-b border-[var(--border)] px-4 py-3.5 text-left text-[0.8rem] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.bookId} className="animate-fade-in transition-colors hover:bg-[var(--bg-card)]" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{book.bookId}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}><strong>{book.bookName}</strong></td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{book.bookAuthor}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>{book.bookGenre}</td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span className={`inline-block rounded-full px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-wide ${book.noOfCopies === 0 ? 'bg-red-100/10 text-red-500' : 'bg-green-100/10 text-green-500'}`}
                      style={book.noOfCopies === 0 ? { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' } : { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
                      {book.noOfCopies}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[0.92rem]" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="flex flex-wrap gap-2">
                      <button className="rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={() => navigate(`/book-details/${book.bookId}`)}>
                        {t('books.view')}
                      </button>
                      <button className="rounded-md border border-[var(--accent)] bg-transparent px-3.5 py-1.5 text-[0.82rem] font-semibold text-[var(--color-accent)] transition-all hover:bg-[var(--color-accent-muted)]" onClick={() => navigate(`/update-book/${book.bookId}`)}>
                        {t('books.edit')}
                      </button>
                      <button className="rounded-md bg-[var(--color-danger)] px-3.5 py-1.5 text-[0.82rem] font-semibold text-white transition-all hover:bg-[#d46a6a] hover:-translate-y-px" onClick={() => handleDelete(book.bookId)}>
                        {t('books.delete')}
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
    </div>
  );
}
