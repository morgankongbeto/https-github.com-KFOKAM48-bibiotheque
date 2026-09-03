import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { useBackendStatus } from '../../contexts/BackendStatusContext';
import { useTranslation } from '../../contexts/I18nContext';

export default function Layout() {
  const { isOffline, setOffline } = useBackendStatus();
  const { t } = useTranslation();

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent;
      setOffline(custom.detail);
    };
    window.addEventListener('backend-offline', handler);
    return () => window.removeEventListener('backend-offline', handler);
  }, [setOffline]);

  const retryConnection = () => {
    setOffline(false);
    fetch('/api/health', { method: 'GET' })
      .then(() => setOffline(false))
      .catch(() => setOffline(true));
  };

  return (
    <>
      <Header />

      {isOffline && (
        <div className="animate-fade-in-down flex items-center gap-2.5 border-b border-red-900/25 px-6 py-3 text-[0.88rem] font-medium" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          <WifiOff size={18} />
          <span>{t('backend.offline')}</span>
          <button
            className="ml-auto cursor-pointer rounded-md border border-[var(--border)] bg-transparent px-3 py-1 text-[0.78rem] text-[var(--text-secondary)] transition-all hover:border-[var(--border-light)] hover:bg-[var(--bg-elevated)]"
            onClick={retryConnection}
          >
            {t('retry')}
          </button>
        </div>
      )}

      <main className="page-enter">
        <Outlet />
      </main>

      <Footer />
    </>
  );
}
