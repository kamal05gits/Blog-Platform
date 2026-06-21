import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', role: 'user' });

  const submit = async (event) => {
    event.preventDefault();
    try {
      await register(form);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <form onSubmit={submit} className="card space-y-4 p-6">
        <h1 className="text-2xl font-bold">Create account</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="input" required placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <input className="input" required placeholder="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
        </div>
        <input className="input" type="email" required placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input className="input" type="password" required minLength={8} placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        <select className="input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
          <option value="user">Reader</option>
          <option value="author">Author</option>
        </select>
        <button disabled={loading} className="btn-primary w-full justify-center">Register</button>
        <p className="text-sm text-slate-600 dark:text-slate-300">Already registered? <Link className="text-brand" to="/login">Login</Link></p>
      </form>
    </div>
  );
}
