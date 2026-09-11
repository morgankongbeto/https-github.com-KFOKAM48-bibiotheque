import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Users, Calendar, ArrowLeftRight, Moon, Sun, Globe, LogIn, LogOut, User, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from '../../contexts/I18nContext';
import { canManageReservations, canManageUsers } from '../security/roles';

export default function Header() {
  const { user, isLoggedIn, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { lang, t, toggleLang } = useTranslation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const userCanManageUsers = canManageUsers(user?.roles);
  const userCanManageReservations = canManageReservations(user?.roles);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <nav
      className={`sticky top-0 z-50 border-b border-[var(--border)] backdrop-blur-xl transition-all duration-300 ${
        isScrolled ? 'shadow-lg' : ''
      }`}
      style={{ backgroundColor: 'var(--header-bg)' }}
    >
      <div className="mx-auto flex max-w-6xl  items-center gap-25 px-6" style={{ height: '72px' }}>
        {/* Brand */}
        <Link className="flex flex-col no-underline shrink-0" to="/" onClick={closeMobile}>
          <BookOpen size={28} className="text-[var(--color-accent)]" />
          <span className="font-display text-xl font-bold text-[var(--color-accent)] leading-tight tracking-tight">
            {t('brand.name')}
          </span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="ml-auto cursor-pointer border-none bg-transparent p-2 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          {mobileOpen ? <X size={24} className="text-[var(--text-secondary)]" /> : <Menu size={24} className="text-[var(--text-secondary)]" />}
        </button>

        {/* Nav Links */}
        <div className={`flex items-center gap-1 flex-1 ${mobileOpen ? 'flex' : 'hidden'} md:flex ${mobileOpen ? 'absolute left-0 right-0 top-[72px] flex-col border-b border-[var(--border)] p-3 px-6 pb-5 animate-fade-in-down' : ''}`}
          style={mobileOpen ? { backgroundColor: 'var(--bg-body)' } : undefined}
        >
          <Link to="/books" className="flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] no-underline transition-all hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]" onClick={closeMobile}>
            <BookOpen size={18} /> <span>{t('nav.books')}</span>
          </Link>
          {userCanManageReservations && (
            <Link to="/reservations" className="flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] no-underline transition-all hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]" onClick={closeMobile}>
              <Calendar size={18} /> <span>{t('nav.reservations')}</span>
            </Link>
          )}
          {userCanManageUsers && (
            <>
              <Link to="/users" className="flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] no-underline transition-all hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]" onClick={closeMobile}>
                <Users size={18} /> <span>{t('nav.users')}</span>
              </Link>
              <Link to="/borrow-book" className="flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] no-underline transition-all hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]" onClick={closeMobile}>
                <ArrowLeftRight size={18} /> <span>{t('nav.borrow')}</span>
              </Link>
            </>
          )}
        </div>

        {/* Actions */}
        <div className={`ml-auto flex shrink-0 items-center gap-2.5 ${mobileOpen ? 'flex' : 'hidden'} md:flex`}>
          <button
            className="flex cursor-pointer items-center justify-center rounded-md border border-[var(--border)] bg-transparent p-[7px_10px] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)]"
            onClick={toggleTheme}
            aria-label={isDark ? t('theme.light') : t('theme.dark')}
          >
            {isDark ? <Sun size={20} className="text-[var(--text-secondary)]" /> : <Moon size={20} className="text-[var(--text-secondary)]" />}
          </button>
          <button
            className="flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border)] bg-transparent px-2.5 py-[7px] text-[0.78rem] font-bold tracking-wider text-[var(--text-secondary)] transition-all hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-muted)] hover:text-[var(--color-accent)]"
            onClick={toggleLang}
            aria-label={lang === 'fr' ? 'English' : 'Français'}
          >
            <Globe size={20} />
            <span>{lang === 'fr' ? 'EN' : 'FR'}</span>
          </button>

          {isLoggedIn ? (
            <>
              <span className="hidden whitespace-nowrap text-sm text-[var(--text-secondary)] md:inline">
                <User size={16} className="inline" /> {t('nav.greeting')} {user?.name}
              </span>
              <button className="flex cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-transparent px-4 py-2 text-[0.82rem] font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]" onClick={handleLogout}>
                <LogOut size={16} /> {t('nav.logout')}
              </button>
            </>
          ) : (
            <Link to="/login" className="flex items-center gap-2 rounded-md bg-[var(--color-accent)] px-4 py-2 text-[0.82rem] font-semibold text-[var(--text-on-accent)] no-underline transition-all hover:bg-[var(--color-accent-hover)] hover:-translate-y-px" onClick={closeMobile}>
              <LogIn size={16} /> {t('nav.login')}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
