import { NavLink, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Sidebar = () => {
  const { user, role, logout } = useAuth();
  const location = useLocation();

  // Get user initials
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Navigation items by role
  const ownerNav = [
    {
      section: 'Overview',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
        { path: '/reports', label: 'Reports', icon: 'reports' },
      ],
    },
    {
      section: 'Inventory',
      items: [
        { path: '/products', label: 'Products', icon: 'products' },
        { path: '/categories', label: 'Categories', icon: 'categories' },
        { path: '/stock-alerts', label: 'Stock alerts', icon: 'stockalerts', badge: true },
      ],
    },
    {
      section: 'Transactions',
      items: [
        { path: '/purchases', label: 'Purchases', icon: 'purchases' },
        { path: '/suppliers', label: 'Suppliers', icon: 'suppliers' },
      ],
    },
    {
      section: 'Admin',
      items: [
        { path: '/users', label: 'Users', icon: 'users' },
      ],
    },
  ];

  const stockmgrNav = [
    {
      section: 'Overview',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
      ],
    },
    {
      section: 'Inventory',
      items: [
        { path: '/products', label: 'Stock List', icon: 'products' },
        { path: '/categories', label: 'Categories', icon: 'categories' },
        { path: '/stock-alerts', label: 'Stock alerts', icon: 'stockalerts', badge: true },
      ],
    },
    {
      section: 'Operations',
      items: [
        { path: '/purchases', label: 'Purchases', icon: 'purchases' },
        { path: '/suppliers', label: 'Suppliers', icon: 'suppliers' },
      ],
    },
  ];

  const cashierNav = [
    {
      section: 'POS',
      items: [
        { path: '/sales', label: 'Sales / POS', icon: 'sales' },
      ],
    },
  ];

  const getNavItems = () => {
    switch (role) {
      case 'owner': return ownerNav;
      case 'stockmgr': return stockmgrNav;
      case 'cashier': return cashierNav;
      default: return [];
    }
  };

  const getIcon = (icon) => {
    const icons = {
      dashboard: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
      ),
      reports: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      ),
      products: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
      ),
      categories: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="8" y1="6" x2="21" y2="6"/>
          <line x1="8" y1="12" x2="21" y2="12"/>
          <line x1="8" y1="18" x2="21" y2="18"/>
          <line x1="3" y1="6" x2="3.01" y2="6"/>
          <line x1="3" y1="12" x2="3.01" y2="12"/>
          <line x1="3" y1="18" x2="3.01" y2="18"/>
        </svg>
      ),
      stockalerts: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      ),
      purchases: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="21" r="1"/>
          <circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
      ),
      suppliers: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="8.5" cy="7" r="4"/>
          <path d="M20 8v6"/>
          <path d="M23 11h-6"/>
        </svg>
      ),
      users: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
      sales: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
          <line x1="1" y1="10" x2="23" y2="10"/>
        </svg>
      ),
    };
    return icons[icon] || null;
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[160px] bg-bg-sidebar border-r border-primary-100 flex flex-col z-40">
      {/* Logo */}
      <div className="p-4 flex items-center gap-2 border-b border-primary-50">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-600 to-blue-700 flex items-center justify-center text-white font-bold text-sm shadow-md">
          S
        </div>
        <div>
          <h1 className="text-sm font-bold text-primary leading-tight tracking-wide">STOCKLY</h1>
          <p className="text-[7px] text-text-secondary leading-tight uppercase tracking-wider">Inventory Management System</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {getNavItems().map((section, idx) => (
          <div key={idx} className="mb-4">
            <h3 className="text-[11px] font-bold uppercase text-text-secondary tracking-wider mb-2 px-2">
              {section.section}
            </h3>
            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `nav-item text-[13px] mb-1 ${isActive ? 'active' : ''}`
                }
              >
                <span className="w-5 h-5 flex items-center justify-center shrink-0">
                  {getIcon(item.icon)}
                </span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto bg-danger text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    !
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-primary-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-200 flex items-center justify-center text-primary text-xs font-bold">
            {getInitials(user?.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-text-primary truncate">{user?.name || 'Owner\'s name'}</p>
            <p className="text-[10px] text-text-secondary capitalize">{role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
