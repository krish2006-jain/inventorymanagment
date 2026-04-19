import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import StockAlerts from './pages/StockAlerts';
import Sales from './pages/Sales';
import Purchases from './pages/Purchases';
import Suppliers from './pages/Suppliers';
import Reports from './pages/Reports';
import Users from './pages/Users';

// Layout with Sidebar + Topbar
const AppLayout = () => (
  <div className="flex min-h-screen">
    <Sidebar />
    <div className="flex-1 ml-[160px] flex flex-col">
      <Topbar />
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes with Layout */}
          <Route element={
            <ProtectedRoute allowedRoles={['owner', 'stockmgr', 'cashier']}>
              <AppLayout />
            </ProtectedRoute>
          }>
            {/* Owner Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['owner', 'stockmgr']}><Dashboard /></ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute allowedRoles={['owner']}><Reports /></ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute allowedRoles={['owner']}><Users /></ProtectedRoute>
            } />

            {/* Owner + Stock Manager Routes */}
            <Route path="/products" element={
              <ProtectedRoute allowedRoles={['owner', 'stockmgr']}><Products /></ProtectedRoute>
            } />
            <Route path="/categories" element={
              <ProtectedRoute allowedRoles={['owner', 'stockmgr']}><Categories /></ProtectedRoute>
            } />
            <Route path="/stock-alerts" element={
              <ProtectedRoute allowedRoles={['owner', 'stockmgr']}><StockAlerts /></ProtectedRoute>
            } />
            <Route path="/purchases" element={
              <ProtectedRoute allowedRoles={['owner', 'stockmgr']}><Purchases /></ProtectedRoute>
            } />
            <Route path="/suppliers" element={
              <ProtectedRoute allowedRoles={['owner', 'stockmgr']}><Suppliers /></ProtectedRoute>
            } />

            {/* Cashier Routes */}
            <Route path="/sales" element={
              <ProtectedRoute allowedRoles={['owner', 'cashier']}><Sales /></ProtectedRoute>
            } />
          </Route>

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
