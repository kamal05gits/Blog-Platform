import { Save, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import RichTextEditor from './RichTextEditor';

const emptyForm = {
  title: '',
  excerpt: '',
  content: '',
  featuredImage: '',
  category: '',
  tags: ''
};

export default function PostForm({ initialPost, categories, onSubmit, submitting }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (initialPost) {
      setForm({
        title: initialPost.title || '',
        excerpt: initialPost.excerpt || '',
        content: initialPost.content || '',
        featuredImage: initialPost.featuredImage || '',
        category: initialPost.category?._id || initialPost.category || '',
        tags: initialPost.tags?.join(', ') || ''
      });
    }
  }, [initialPost]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = (status) => (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      status,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    });
  };

  return (
    <form className="grid gap-5" onSubmit={submit('draft')}>
      <input className="input text-xl font-semibold" required value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="Post title" />
      <div className="grid gap-4 md:grid-cols-2">
        <select required className="input" value={form.category} onChange={(event) => update('category', event.target.value)}>
          <option value="">Choose category</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <input className="input" value={form.tags} onChange={(event) => update('tags', event.target.value)} placeholder="Tags separated by commas" />
      </div>
      <input className="input" value={form.featuredImage} onChange={(event) => update('featuredImage', event.target.value)} placeholder="Featured image URL" />
      <textarea className="input min-h-24" maxLength={300} value={form.excerpt} onChange={(event) => update('excerpt', event.target.value)} placeholder="Short excerpt" />
      <RichTextEditor value={form.content} onChange={(value) => update('content', value)} />
      <div className="flex flex-wrap gap-3">
        <button disabled={submitting} type="submit" className="btn-secondary"><Save size={18} /> Save draft</button>
        <button disabled={submitting} type="button" onClick={submit('published')} className="btn-primary"><Send size={18} /> Publish</button>
      </div>
    </form>
  );
}
