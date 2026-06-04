import { useState } from 'react';
import adrdeLogo from '../assets/adrde-logo-real.png';
import drdoLogo from '../assets/drdo-logo.svg';
import Button from '../components/ui/Button.jsx';
import { useApp } from '../context/AppContext.jsx';
import { portalRoles } from '../services/authService.js';

const registrableRoles = portalRoles.filter((role) => role !== 'Admin');

const initialLogin = {
  displayName: '',
  employeeId: 'ADRDE-ADMIN-001',
  password: '',
  role: 'Admin',
};

const initialRegister = {
  fullName: '',
  employeeId: '',
  email: '',
  password: '',
  role: 'Intern',
  department: '',
  contact: '',
};

export default function LoginPage() {
  const { forgotPassword, loading, login, register, resetPassword, theme, toggleTheme } = useApp();
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState(() => {
    try {
      const lastLogin = JSON.parse(window.localStorage.getItem('adrde-last-login') || '{}');
      return {
        ...initialLogin,
        displayName: lastLogin.displayName || '',
        employeeId: lastLogin.employeeId || initialLogin.employeeId,
        role: lastLogin.role || initialLogin.role,
      };
    } catch {
      return initialLogin;
    }
  });
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetForm, setResetForm] = useState({ resetToken: '', password: '' });
  const [resetToken, setResetToken] = useState('');

  const updateLogin = (field, value) => setLoginForm((current) => ({ ...current, [field]: value }));
  const updateRegister = (field, value) => setRegisterForm((current) => ({ ...current, [field]: value }));
  const updateReset = (field, value) => setResetForm((current) => ({ ...current, [field]: value }));

  const handleLogin = async (event) => {
    event.preventDefault();
    await login(loginForm);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    const result = await register(registerForm);
    if (result.ok) setRegisterForm(initialRegister);
  };

  const handleForgot = async (event) => {
    event.preventDefault();
    const result = await forgotPassword({ identifier: forgotIdentifier });
    if (result.ok && result.resetToken) {
      setResetToken(result.resetToken);
      setResetForm((current) => ({ ...current, resetToken: result.resetToken }));
      setMode('reset');
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    const result = await resetPassword(resetForm);
    if (result.ok) {
      setResetForm({ resetToken: '', password: '' });
      setResetToken('');
      setMode('login');
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-md animate-slide-up">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={drdoLogo} alt="DRDO logo placeholder" className="h-12 w-12 rounded-lg shadow-soft" />
                <img src={adrdeLogo} alt="ADRDE logo" className="h-12 w-16 rounded-lg bg-white object-contain p-1 shadow-soft" />
                <div>
                  <p className="text-lg font-bold text-slate-950 dark:text-white">ADRDE Agra</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Internal Dashboard Portal</p>
                </div>
              </div>
              <Button icon={theme === 'dark' ? 'sun' : 'moon'} iconOnly onClick={toggleTheme} size="icon" variant="secondary">
                Toggle dark mode
              </Button>
            </div>

            <div className="surface overflow-hidden">
              <div className="grid grid-cols-4 border-b border-slate-200 text-xs font-semibold dark:border-slate-800">
                {[
                  ['login', 'Login'],
                  ['register', 'Register'],
                  ['forgot', 'Forgot'],
                  ['reset', 'Reset'],
                ].map(([id, label]) => (
                  <button
                    className={`px-3 py-3 transition ${mode === id ? 'bg-adrde-navy text-white dark:bg-blue-500' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}
                    key={id}
                    onClick={() => setMode(id)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mode === 'login' ? (
                <form className="p-6" onSubmit={handleLogin}>
                  <div className="mb-6">
                    <p className="label mb-2">JWT secured access</p>
                    <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Sign in</h1>
                  </div>
                  <div className="space-y-4">
                    <label className="block">
                      <span className="label mb-2 block">User Name</span>
                      <input className="field" onChange={(event) => updateLogin('displayName', event.target.value)} placeholder="Shown in portal header" type="text" value={loginForm.displayName} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Employee ID</span>
                      <input className="field" onChange={(event) => updateLogin('employeeId', event.target.value)} required type="text" value={loginForm.employeeId} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Password</span>
                      <input className="field" onChange={(event) => updateLogin('password', event.target.value)} required type="password" value={loginForm.password} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Role</span>
                      <select className="field" onChange={(event) => updateLogin('role', event.target.value)} value={loginForm.role}>
                        {registrableRoles.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <Button className="mt-6 w-full" disabled={loading} icon="shield" type="submit">
                    {loading ? 'Signing in...' : 'Login'}
                  </Button>
                </form>
              ) : null}

              {mode === 'register' ? (
                <form className="p-6" onSubmit={handleRegister}>
                  <div className="mb-6">
                    <p className="label mb-2">Create internal account</p>
                    <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Register</h1>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="label mb-2 block">Full Name</span>
                      <input className="field" onChange={(event) => updateRegister('fullName', event.target.value)} required value={registerForm.fullName} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Employee ID</span>
                      <input className="field" onChange={(event) => updateRegister('employeeId', event.target.value)} required value={registerForm.employeeId} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">ADRDE Email</span>
                      <input className="field" onChange={(event) => updateRegister('email', event.target.value)} required type="email" value={registerForm.email} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Password</span>
                      <input className="field" onChange={(event) => updateRegister('password', event.target.value)} required type="password" value={registerForm.password} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Role</span>
                      <select className="field" onChange={(event) => updateRegister('role', event.target.value)} value={registerForm.role}>
                        {portalRoles.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Department</span>
                      <input className="field" onChange={(event) => updateRegister('department', event.target.value)} value={registerForm.department} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">Contact Info</span>
                      <input className="field" onChange={(event) => updateRegister('contact', event.target.value)} value={registerForm.contact} />
                    </label>
                  </div>
                  <Button className="mt-6 w-full" disabled={loading} icon="user" type="submit">
                    {loading ? 'Creating...' : 'Create Account'}
                  </Button>
                </form>
              ) : null}

              {mode === 'forgot' ? (
                <form className="p-6" onSubmit={handleForgot}>
                  <div className="mb-6">
                    <p className="label mb-2">Password recovery</p>
                    <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Forgot password</h1>
                  </div>
                  <label className="block">
                    <span className="label mb-2 block">Employee ID or ADRDE Email</span>
                    <input className="field" onChange={(event) => setForgotIdentifier(event.target.value)} required value={forgotIdentifier} />
                  </label>
                  <Button className="mt-6 w-full" icon="lock" type="submit">
                    Generate Reset Token
                  </Button>
                </form>
              ) : null}

              {mode === 'reset' ? (
                <form className="p-6" onSubmit={handleReset}>
                  <div className="mb-6">
                    <p className="label mb-2">Set a new password</p>
                    <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Reset password</h1>
                  </div>
                  {resetToken ? (
                    <p className="mb-4 rounded-md bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Development reset token: {resetToken}
                    </p>
                  ) : null}
                  <div className="space-y-4">
                    <label className="block">
                      <span className="label mb-2 block">Reset Token</span>
                      <input className="field" onChange={(event) => updateReset('resetToken', event.target.value)} required value={resetForm.resetToken} />
                    </label>
                    <label className="block">
                      <span className="label mb-2 block">New Password</span>
                      <input className="field" onChange={(event) => updateReset('password', event.target.value)} required type="password" value={resetForm.password} />
                    </label>
                  </div>
                  <Button className="mt-6 w-full" icon="lock" type="submit">
                    Reset Password
                  </Button>
                </form>
              ) : null}
            </div>
          </div>
        </section>

        <section className="hidden bg-adrde-navy px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-100">ADRDE internal portal</p>
            <h2 className="mt-5 text-4xl font-bold leading-tight">
              Monitoring, workflow, and administrative coordination for internal teams.
            </h2>
            <p className="mt-5 text-base leading-7 text-blue-100">
              Meetings, documents, letters, inventory, users, reports, notifications, and role-based access in a
              single responsive workspace.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['Workflow', 'Records', 'Inventory'].map((item) => (
              <div key={item} className="rounded-lg border border-white/15 bg-white/10 p-4">
                <p className="text-sm font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
