import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { booksApi } from '../api/books';
import { useTranslation } from '../../../contexts/I18nContext';

export default function UpdateBook() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { bookId } = useParams<{ bookId: string }>();
  const [bookName, setBookName] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookGenre, setBookGenre] = useState('');
  const [noOfCopies, setNoOfCopies] = useState(0);

  useEffect(() => {
    if (bookId) {
      booksApi.getById(Number(bookId)).then((book) => {
        setBookName(book.bookName);
        setBookAuthor(book.bookAuthor);
        setBookGenre(book.bookGenre);
        setNoOfCopies(book.noOfCopies);
      });
    }
  }, [bookId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookId) return;
    try {
      await booksApi.update(Number(bookId), { bookId: Number(bookId), bookName, bookAuthor, bookGenre, noOfCopies });
      navigate('/books');
    } catch {}
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 pb-12 page-enter">
      <div className="animate-fade-in-up mb-8 border-b border-[var(--border)] pb-5">
        <h2 className="mb-1 text-[1.9rem] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{t('book.update.title')}</h2>
        <p className="m-0 text-[0.95rem]" style={{ color: 'var(--text-secondary)' }}>{t('book.update.subtitle')}</p>
      </div>

      <div className="animate-fade-in-up delay-2 max-w-[600px] rounded-2xl border border-[var(--border)] p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="bookName">{t('book.name')}</label>
            <input type="text" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="bookName" value={bookName} onChange={(e) => setBookName(e.target.value)} />
          </div>
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="bookAuthor">{t('book.author')}</label>
            <input type="text" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="bookAuthor" value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} />
          </div>
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="bookGenre">{t('book.genre')}</label>
            <input type="text" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="bookGenre" value={bookGenre} onChange={(e) => setBookGenre(e.target.value)} />
          </div>
          <div className="mb-4.5">
            <label className="mb-1.5 block text-[0.85rem] font-medium" style={{ color: 'var(--text-secondary)' }} htmlFor="noOfCopies">{t('book.copies')}</label>
            <input type="number" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.95rem] outline-none transition-all focus:border-[var(--color-accent)] focus:shadow-[0_0_0_3px_var(--color-accent-muted)]" style={{ color: 'var(--text-primary)' }} id="noOfCopies" value={noOfCopies} onChange={(e) => setNoOfCopies(Number(e.target.value))} min={0} />
          </div>
          <div className="mt-6 flex gap-3">
            <button className="inline-flex items-center gap-2 rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-[0.9rem] font-semibold text-[var(--text-on-accent)] transition-all hover:bg-[var(--color-accent-hover)]" type="submit">{t('book.save')}</button>
            <button className="rounded-md border border-[var(--border)] bg-transparent px-5 py-2.5 text-[0.9rem] font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)]" type="button" onClick={() => navigate('/books')}>{t('book.cancel')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
