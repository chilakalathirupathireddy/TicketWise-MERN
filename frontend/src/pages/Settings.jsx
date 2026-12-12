import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { PageHeader, Field, Badge } from '../components/ui.jsx';

export default function Settings() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState('');

  const save = async (kind, req, onOk) => { setBusy(kind); try { await req(); onOk(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); } };

  return (
    <>
      <PageHeader title="Settings" subtitle="Manage your account details and password." />
      <div className="grid max-w-4xl gap-5 lg:grid-cols-2">
        <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); save('profile', async () => setUser((await api.put('/auth/me', profile)).data.user), () => toast.success('Profile updated')); }}>
          <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Profile</h2><Badge value={user.role} /></div>
          <Field label="Full name"><input className="input" required minLength={2} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
          <Field label="Email"><input className="input" type="email" required value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Field>
          <button className="btn-primary" disabled={busy === 'profile'}>{busy === 'profile' && <Loader2 size={16} className="animate-spin" />}Save changes</button>
        </form>
        <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); save('pw', () => api.put('/auth/password', pw), () => { toast.success('Password updated'); setPw({ currentPassword: '', newPassword: '' }); }); }}>
          <h2 className="text-sm font-semibold">Change password</h2>
          <Field label="Current password"><input className="input" type="password" required autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label="New password"><input className="input" type="password" required minLength={8} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <button className="btn-primary" disabled={busy === 'pw'}>{busy === 'pw' && <Loader2 size={16} className="animate-spin" />}Update password</button>
        </form>
      </div>
    </>
  );
}
