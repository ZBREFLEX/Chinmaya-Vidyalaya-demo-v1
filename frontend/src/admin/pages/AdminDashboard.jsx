import { useEffect, useState } from 'react';
import { useAdminAuth } from '../context/adminAuthState';
import { AdminLink } from '../context/AdminRouteContext';
import NavIcon from '../components/NavIcon';
import { adminNav } from '../adminNav';
import { adminApi } from '../services/adminApi';
import { SOCIAL_MEDIA_URLS, SOCIAL_PLATFORMS } from '../../config/social';

export default function AdminDashboard() {
  const { admin } = useAdminAuth();
  const [now] = useState(() => new Date());
  const [links, setLinks] = useState(SOCIAL_MEDIA_URLS);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState('');
  const today = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    let active = true;
    adminApi.websiteContent.get().then(record => {
      if (active) setLinks({ ...SOCIAL_MEDIA_URLS, ...(record.published?.social_links || {}), ...(record.draft?.social_links || {}) });
    }).catch(reason => { if (active) setError(reason.message || 'Could not load social links.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    adminApi.activity().then(result => { if (active) setActivities(Array.isArray(result.activities) ? result.activities : []); })
      .catch(reason => { if (active) setActivityError(reason.message || 'Could not load recent activity.'); })
      .finally(() => { if (active) setActivityLoading(false); });
    return () => { active = false; };
  }, []);

  const save = async publish => {
    setBusy(true); setError(''); setStatus('');
    try {
      const record = await adminApi.websiteContent.get();
      const content = { ...(record.published || {}), ...(record.draft || {}), social_links: links };
      await adminApi.websiteContent.saveDraft(content);
      if (publish) await adminApi.websiteContent.publish();
      setStatus(publish ? 'Social links saved and published.' : 'Social links draft saved.');
    } catch (reason) { setError(reason.message || 'Could not save social links.'); }
    finally { setBusy(false); }
  };

  return <>
    <section className="adm-welcome"><div><h2>Welcome, {admin?.name}</h2><p>Manage the Chinmaya Vidyalaya Kolazhy website from here.</p></div><time className="adm-date" dateTime={now.toISOString()}>{today}</time></section>
    <div className="adm-grid">
        <section className="adm-card"><h3>Recent activity</h3>{activityLoading ? <div className="adm-empty"><span className="adm-spinner" /><p>Loading recent activity…</p></div> : activityError ? <p className="adm-activity-error" role="alert">{activityError}</p> : activities.length ? <ol className="adm-activity-list">{activities.map(activity => <li key={activity.id}><span className="adm-activity-list__mark" aria-hidden="true"><NavIcon d="M12 8v4l3 2M21 12a9 9 0 1 1-18 0" /></span><div><p><strong>{activity.section}</strong><span>{activity.action}</span></p>{activity.item && <span className="adm-activity-list__item">{activity.item}</span>}<small>{activity.adminName ? `${activity.adminName} · ` : ''}{new Date(activity.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div></li>)}</ol> : <div className="adm-empty"><NavIcon d="M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0" /><p>No recent activity has been recorded yet.</p></div>}</section>
      <section className="adm-card"><h3>Quick navigation</h3><ul className="adm-quick">{adminNav.flatMap(item => item.isGroup ? item.children.map(child => ({ ...child, icon: item.icon })) : [item]).filter(item => item.path !== '/admin/dashboard').map(({ path, label, icon }) => <li key={path}><AdminLink to={path}><NavIcon d={icon} />{label}</AdminLink></li>)}</ul></section>
    </div>
    <section className="adm-card adm-social-settings"><div className="adm-social-settings__heading"><div><h3>Social media links</h3><p>These URLs power the floating social bar on the public website.</p></div><div className="adm-social-settings__actions"><button type="button" className="adm-btn adm-btn--outline" disabled={loading || busy} onClick={() => save(false)}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="adm-btn" disabled={loading || busy} onClick={() => save(true)}>{busy ? 'Saving…' : 'Publish links'}</button></div></div>{loading ? <p className="adm-social-settings__message">Loading social links…</p> : <div className="adm-social-settings__fields">{SOCIAL_PLATFORMS.map(platform => <label key={platform.id}><span><i style={{ '--platform-color': platform.brandColor }}>{platform.name.slice(0, 1)}</i>{platform.name}</span><input type="url" inputMode="url" placeholder={`https://${platform.id}.com/…`} value={links[platform.id] || ''} onChange={event => setLinks(current => ({ ...current, [platform.id]: event.target.value.trim() }))} /></label>)}</div>}{(error || status) && <p className={`adm-social-settings__message${error ? ' is-error' : ''}`} role={error ? 'alert' : 'status'}>{error || status}</p>}<small>Leave a URL blank to hide that platform. Use a full HTTPS profile link.</small></section>
  </>;
}
