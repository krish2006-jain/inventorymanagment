import { useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Topbar = ({ actions }) => {
  const location = useLocation();
  const { logout } = useAuth();

  const getPageTitle = () => {
    const path = location.pathname;
    const titles = {
      '/dashboard': 'Dashboard',
      '/products': 'Product',
      '/categories': 'Categories',
      '/stock-alerts': 'Stock Alerts',
      '/sales': 'Dashboard',
      '/purchases': 'Purchases',
      '/suppliers': 'Suppliers',
      '/reports': 'Sales Report',
      '/users': 'Users',
    };
    return titles[path] || 'Dashboard';
  };

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="h-[60px] bg-bg-card border-b border-primary-50 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left: Title + Date */}
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-text-primary tracking-wider uppercase">
          {getPageTitle()}
        </h1>
        <span className="text-sm text-text-secondary">{dateStr}</span>
      </div>

      {/* Right: Actions + Bell */}
      <div className="flex items-center gap-3">
        {actions && actions}
        
        {/* Notification bell */}
        <button className="relative p-2 hover:bg-surface rounded-lg transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-secondary">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full"></span>
        </button>

        {/* Logout */}
        <button
          onClick={logout}
          className="p-2 hover:bg-danger-light rounded-lg transition-colors"
          title="Logout"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-danger">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
