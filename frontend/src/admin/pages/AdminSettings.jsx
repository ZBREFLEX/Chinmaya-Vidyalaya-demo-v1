import { useState } from 'react';
import { useAdminAuth } from '../context/adminAuthState';
import { adminApi } from '../services/adminApi';

export default function AdminSettings() {
  const { admin } = useAdminAuth();
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');

  const changePassword = async event => {
    event.preventDefault(); setPasswordError(''); setPasswordStatus('');
    if (passwords.newPassword !== passwords.confirmPassword) { setPasswordError('The new passwords do not match.'); return; }
    if (passwords.newPassword.length < 8 || passwords.newPassword.length > 128 || !/[A-Za-z]/.test(passwords.newPassword) || !/\d/.test(passwords.newPassword)) { setPasswordError('Use 8 to 128 characters with at least one letter and one number.'); return; }
    setPasswordBusy(true);
    try {
      const result = await adminApi.changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswordStatus(result.message || 'Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (reason) { setPasswordError(reason.message || 'Could not change the password.'); }
    finally { setPasswordBusy(false); }
  };

  return <div className="adm-settings-page">
    <header className="adm-settings-intro"><span>ADMINISTRATION</span><h2>Settings</h2><p>Manage your administrator account and password.</p></header>
    <div className="adm-settings-grid"><section className="adm-card adm-settings-card"><div className="adm-settings-card__heading"><div><span className="adm-settings-card__icon">♙</span><div><h3>Administrator account</h3><p>Signed in account details.</p></div></div></div><dl className="adm-settings-account"><div><dt>Name</dt><dd>{admin?.name || '—'}</dd></div><div><dt>Email</dt><dd>{admin?.email || '—'}</dd></div><div><dt>Role</dt><dd>{admin?.role || 'Administrator'}</dd></div></dl></section>
      <section className="adm-card adm-settings-card"><div className="adm-settings-card__heading"><div><span className="adm-settings-card__icon">⌑</span><div><h3>Change password</h3><p>Confirm your current password before choosing a new one.</p></div></div></div><form className="adm-settings-password" onSubmit={changePassword}><label>Current password<input type="password" autoComplete="current-password" required maxLength={128} value={passwords.currentPassword} onChange={event => setPasswords(current => ({ ...current, currentPassword: event.target.value }))} /></label><label>New password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={passwords.newPassword} onChange={event => setPasswords(current => ({ ...current, newPassword: event.target.value }))} /><small>8–128 characters, with letters and numbers.</small></label><label>Confirm new password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={passwords.confirmPassword} onChange={event => setPasswords(current => ({ ...current, confirmPassword: event.target.value }))} /></label><button className="adm-btn" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating…' : 'Update password'}</button></form>{(passwordError || passwordStatus) && <p className={`adm-settings-message${passwordError ? ' is-error' : ''}`} role={passwordError ? 'alert' : 'status'}>{passwordError || passwordStatus}</p>}</section></div>
  </div>;
}
