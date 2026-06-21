import { BarChart3, MessageSquare, Newspaper, Tags, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Loading from '../components/Loading';
import { adminService } from '../services/adminService';
import { blogService } from '../services/blogService';

const Stat = ({ icon: Icon, label, value }) => (
  <div className="card flex items-center gap-4 p-5">
    <span className="grid h-11 w-11 place-items-center rounded-md bg-brand text-white"><Icon size={20} /></span>
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });

  const load = async () => {
    const [stats, users, categories, comments] = await Promise.all([
      adminService.getStats(),
      adminService.getUsers({ limit: 50 }),
      blogService.getCategories(),
      adminService.getComments()
    ]);
    setData({ stats, users: users.users, categories, comments });
  };

  useEffect(() => {
    load();
  }, []);

  const updateRole = async (user, role) => {
    await adminService.updateUser(user._id, { role });
    toast.success('Role updated');
    load();
  };

  const addCategory = async (event) => {
    event.preventDefault();
    await blogService.createCategory(categoryForm);
    setCategoryForm({ name: '', description: '' });
    toast.success('Category created');
    load();
  };

  const hideComment = async (comment) => {
    await blogService.updateComment(comment._id, { status: comment.status === 'hidden' ? 'visible' : 'hidden' });
    toast.success('Comment moderated');
    load();
  };

  if (!data) return <Loading label="Loading dashboard" />;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Users} label="Users" value={data.stats.totals.users} />
        <Stat icon={Newspaper} label="Posts" value={data.stats.totals.posts} />
        <Stat icon={MessageSquare} label="Comments" value={data.stats.totals.comments} />
        <Stat icon={Tags} label="Categories" value={data.stats.totals.categories} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold"><BarChart3 /> Most viewed posts</h2>
          <div className="space-y-3">
            {data.stats.mostViewedPosts.map((post) => (
              <div key={post._id} className="flex items-center justify-between rounded-md border border-slate-200 p-3 dark:border-slate-800">
                <span>{post.title}</span>
                <span className="font-semibold">{post.views}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-xl font-bold">Manage categories</h2>
          <form onSubmit={addCategory} className="mb-4 grid gap-3">
            <input className="input" required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} placeholder="Category name" />
            <input className="input" value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} placeholder="Description" />
            <button className="btn-primary">Create category</button>
          </form>
          <div className="flex flex-wrap gap-2">
            {data.categories.map((category) => <span key={category._id} className="rounded-md bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800">{category.name}</span>)}
          </div>
        </div>
      </section>

      <section className="card overflow-hidden p-5">
        <h2 className="mb-4 text-xl font-bold">Manage users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800">
              <tr><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Change role</th></tr>
            </thead>
            <tbody>
              {data.users.map((item) => (
                <tr key={item._id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-3">{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.role}</td>
                  <td>
                    <select className="input max-w-40" value={item.role} onChange={(event) => updateRole(item, event.target.value)}>
                      <option value="user">user</option>
                      <option value="author">author</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-xl font-bold">Moderate comments</h2>
        <div className="space-y-3">
          {data.comments.map((comment) => (
            <div key={comment._id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 p-3 dark:border-slate-800">
              <div>
                <p>{comment.content}</p>
                <p className="text-xs text-slate-500">{comment.user?.name} on {comment.post?.title} - {comment.status}</p>
              </div>
              <button onClick={() => hideComment(comment)} className="btn-secondary">{comment.status === 'hidden' ? 'Show' : 'Hide'}</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
