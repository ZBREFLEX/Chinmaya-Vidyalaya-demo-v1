import { useEffect, useState } from 'react';
import logo from '../../assets/images/chinmaya-logo.jpg';
import { useAdminAuth } from '../context/adminAuthState';
import { useAdminRoute } from '../context/adminRouteState';
import { DASHBOARD_PATH } from '../adminNav';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AdminLogin() {
  const { status, login } = useAdminAuth();
  const { navigate } = useAdminRoute();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') navigate(DASHBOARD_PATH, { replace: true });
  }, [status, navigate]);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(DASHBOARD_PATH, { replace: true });
    } catch (error) {
      setFormError(error.status === 401 ? 'Invalid email or password.' : error.message);
      setSubmitting(false);
    }
  };

  if (status === 'loading') return <div className="adm-splash" role="status"><span className="adm-spinner" aria-hidden="true" />Checking your session…</div>;

  return (
    <div className="adm-login">
      <main className="adm-login__card">
        <img src={logo} alt="Chinmaya Vidyalaya logo" width="56" height="88" />
        <p className="adm-login__eyebrow">Administration</p>
        <h1>Chinmaya Vidyalaya Kolazhy</h1>
        <p className="adm-login__sub">Sign in to manage the school website.</p>

        <form onSubmit={submit} noValidate>
          {formError && <div className="adm-alert" role="alert">{formError}</div>}

          <label htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'admin-email-error' : undefined} disabled={submitting} />
          {errors.email && <span id="admin-email-error" className="adm-field-error">{errors.email}</span>}

          <label htmlFor="admin-password">Password</label>
          <div className="adm-password">
            <input id="admin-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'admin-password-error' : undefined} disabled={submitting} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
          {errors.password && <span id="admin-password-error" className="adm-field-error">{errors.password}</span>}

          <button type="submit" className="adm-submit" disabled={submitting}>
            {submitting ? <><span className="adm-spinner adm-spinner--light" aria-hidden="true" />Signing in…</> : 'Sign in'}
          </button>
        </form>
        <a className="adm-login__back" href="/">← Back to school website</a>
      </main>
    </div>
  );
}
