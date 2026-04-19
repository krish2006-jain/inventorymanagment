import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('owner');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(name, email, password, selectedRole);
    
    if (result.success) {
      const role = result.data.role;
      if (role === 'owner') navigate('/dashboard');
      else if (role === 'stockmgr') navigate('/products');
      else if (role === 'cashier') navigate('/sales');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const roles = [
    { value: 'owner', label: 'Owner', icon: '👔' },
    { value: 'stockmgr', label: 'Stock mgr', icon: '📦' },
    { value: 'cashier', label: 'Cashier', icon: '💰' },
  ];

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Panel — Form */}
      <div className="w-1/2 flex flex-col justify-between px-12 py-8">
        <div className="max-w-md mx-auto w-full">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-600 to-blue-700 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary tracking-wide">STOCKLY</h1>
              <p className="text-[9px] text-text-secondary uppercase tracking-widest leading-tight">Inventory Management<br/>System</p>
            </div>
          </div>

          {/* Welcome */}
          <div className="text-center mb-5">
            <p className="text-primary font-medium">Welcome !</p>
            <h2 className="text-xl font-bold text-text-primary">Create your account</h2>
          </div>

          {/* Role Selector */}
          <div className="flex gap-3 justify-center mb-6">
            {roles.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setSelectedRole(r.value)}
                className={`flex flex-col items-center px-6 py-3 rounded-xl border-2 transition-all duration-200 min-w-[100px] ${
                  selectedRole === r.value
                    ? 'border-primary bg-primary-50 shadow-md'
                    : 'border-primary-100 bg-white hover:border-primary-200'
                }`}
              >
                <span className="text-2xl mb-1">{r.icon}</span>
                <span className={`text-xs font-medium ${selectedRole === r.value ? 'text-primary' : 'text-text-secondary'}`}>
                  {r.label}
                </span>
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-danger-light border border-danger/20 rounded-lg text-danger text-sm text-center">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Name</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-primary transition-colors"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {showPassword ? (
                      <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                    ) : (
                      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base disabled:opacity-60"
            >
              {loading ? 'Signing up...' : 'Sign up'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-primary-100"></div>
            <span className="text-sm text-text-secondary">OR</span>
            <div className="flex-1 h-px bg-primary-100"></div>
          </div>

          {/* Google */}
          <button className="btn-outline w-full flex items-center justify-center gap-2 py-2.5">
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span className="text-sm font-medium text-text-primary">Google</span>
          </button>

          {/* Sign in link */}
          <p className="text-center text-sm text-text-secondary mt-5">
            Already have an account ? <Link to="/login" className="text-primary font-bold hover:underline">Sign in</Link>
          </p>
        </div>

        {/* Footer */}
        <div className="footer-text mt-4">
          Made With <span className="heart">❤️</span><br />
          Copywrite © By Stockly 26
        </div>
      </div>

      {/* Right Panel — Illustration */}
      <div className="w-1/2 bg-gradient-to-br from-surface-light to-surface flex flex-col items-center justify-center p-12">
        <div className="max-w-lg">
          <div className="w-full aspect-square max-w-[400px] mx-auto mb-8 flex items-center justify-center">
            <svg viewBox="0 0 400 400" className="w-full h-full">
              <rect x="60" y="40" width="240" height="160" rx="12" fill="#4B3F72" opacity="0.9"/>
              <rect x="72" y="52" width="216" height="130" rx="4" fill="#E8E5F5"/>
              <rect x="85" y="65" width="190" height="8" rx="2" fill="#7B6FA6" opacity="0.3"/>
              <rect x="85" y="80" width="190" height="6" rx="2" fill="#C1B5E0" opacity="0.3"/>
              <rect x="85" y="92" width="190" height="6" rx="2" fill="#C1B5E0" opacity="0.3"/>
              <rect x="85" y="104" width="190" height="6" rx="2" fill="#C1B5E0" opacity="0.3"/>
              <rect x="85" y="116" width="190" height="6" rx="2" fill="#C1B5E0" opacity="0.3"/>
              <rect x="85" y="128" width="100" height="20" rx="4" fill="#7B6FA6" opacity="0.5"/>
              <rect x="195" y="128" width="80" height="20" rx="4" fill="#22C55E" opacity="0.4"/>
              <rect x="85" y="155" width="15" height="20" rx="2" fill="#7B6FA6" opacity="0.6"/>
              <rect x="105" y="145" width="15" height="30" rx="2" fill="#7B6FA6" opacity="0.6"/>
              <rect x="125" y="150" width="15" height="25" rx="2" fill="#7B6FA6" opacity="0.6"/>
              <rect x="145" y="135" width="15" height="40" rx="2" fill="#7B6FA6" opacity="0.8"/>
              <rect x="165" y="155" width="15" height="20" rx="2" fill="#7B6FA6" opacity="0.6"/>
              <rect x="155" y="200" width="50" height="10" rx="2" fill="#4B3F72" opacity="0.7"/>
              <rect x="140" y="208" width="80" height="6" rx="3" fill="#4B3F72" opacity="0.5"/>
              <circle cx="330" cy="160" r="20" fill="#F5C6AA"/>
              <rect x="310" y="180" width="40" height="55" rx="8" fill="#4B3F72"/>
              <rect x="300" y="235" width="25" height="50" rx="4" fill="#362D54"/>
              <rect x="335" y="235" width="25" height="50" rx="4" fill="#362D54"/>
              <path d="M310 155 Q330 130 350 155" fill="#362D54"/>
              <rect x="340" y="190" width="25" height="35" rx="4" fill="#E8E5F5" stroke="#7B6FA6" strokeWidth="1.5"/>
              <circle cx="80" cy="300" r="40" fill="#F59E0B" opacity="0.15"/>
              <circle cx="140" cy="320" r="25" fill="#7B6FA6" opacity="0.15"/>
              <rect x="200" y="290" width="60" height="60" rx="8" fill="#22C55E" opacity="0.1"/>
              <rect x="30" y="240" width="30" height="30" rx="4" fill="#7B6FA6" opacity="0.2" transform="rotate(-15 45 255)"/>
              <rect x="280" y="50" width="25" height="25" rx="4" fill="#22C55E" opacity="0.25" transform="rotate(10 292 62)"/>
              <polyline points="310,80 330,60 350,70 370,40" stroke="#22C55E" strokeWidth="2.5" fill="none" opacity="0.6"/>
              <polygon points="367,38 375,42 370,48" fill="#22C55E" opacity="0.6"/>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-primary text-center leading-snug">
            The Easiest Way to Maintain<br/>your Inventory !!!
          </h2>
        </div>
      </div>
    </div>
  );
};

export default Register;
