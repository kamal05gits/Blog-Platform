import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function Profile() {
  const { refreshProfile, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', profileImage: '', bio: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    refreshProfile().then((data) => {
      setProfile(data);
      setForm({
        name: data.user.name || '',
        username: data.user.username || '',
        profileImage: data.user.profileImage || '',
        bio: data.user.bio || ''
      });
    });
  }, [refreshProfile]);

  const saveProfile = async (event) => {
    event.preventDefault();
    const data = await authService.updateProfile(form);
    setUser(data.user);
    localStorage.setItem('blog_user', JSON.stringify(data.user));
    toast.success('Profile updated');
  };

  const changePassword = async (event) => {
    event.preventDefault();
    await authService.changePassword(passwords);
    setPasswords({ currentPassword: '', newPassword: '' });
    toast.success('Password changed');
  };

  if (!profile) return <Loading label="Loading profile" />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="card space-y-4 p-6">
        <h1 className="text-2xl font-bold">Profile</h1>
        <form onSubmit={saveProfile} className="space-y-4">
          <input className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Name" />
          <input className="input" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} placeholder="Username" />
          <input className="input" value={form.profileImage} onChange={(event) => setForm({ ...form, profileImage: event.target.value })} placeholder="Profile image URL" />
          <textarea className="input min-h-28" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="Bio" />
          <button className="btn-primary">Save profile</button>
        </form>
        <form onSubmit={changePassword} className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <h2 className="font-semibold">Change password</h2>
          <input className="input" type="password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} placeholder="Current password" />
          <input className="input" type="password" minLength={8} value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} placeholder="New password" />
          <button className="btn-secondary">Update password</button>
        </form>
      </section>

      <section className="space-y-6">
        <div className="card p-6">
          <h2 className="mb-4 text-xl font-bold">Your posts</h2>
          <div className="space-y-3">
            {profile.posts.map((post) => (
              <Link key={post._id} to={`/posts/${post.slug}`} className="block rounded-md border border-slate-200 p-3 hover:border-brand dark:border-slate-800">
                <span className="font-medium">{post.title}</span>
                <span className="ml-2 text-xs uppercase text-slate-500">{post.status}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 text-xl font-bold">Comment history</h2>
          <div className="space-y-3">
            {profile.comments.map((comment) => (
              <div key={comment._id} className="rounded-md border border-slate-200 p-3 text-sm dark:border-slate-800">
                <p>{comment.content}</p>
                {comment.post && <Link className="mt-2 inline-block text-brand" to={`/posts/${comment.post.slug}`}>{comment.post.title}</Link>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
