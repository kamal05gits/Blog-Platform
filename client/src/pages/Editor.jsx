import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import Loading from '../components/Loading';
import PostForm from '../components/PostForm';
import { blogService } from '../services/blogService';

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const categoryData = await blogService.getCategories();
      setCategories(categoryData);
      if (id) {
        const postData = await blogService.getPost(id);
        setPost(postData);
      }
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, [id]);

  const submit = async (payload) => {
    setSubmitting(true);
    try {
      const saved = id ? await blogService.updatePost(id, payload) : await blogService.createPost(payload);
      toast.success(saved.status === 'published' ? 'Post published' : 'Draft saved');
      navigate(`/posts/${saved.slug}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save post');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading label="Loading editor" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">{id ? 'Edit post' : 'Write post'}</h1>
      {categories.length === 0 && <p className="rounded-md bg-amber-50 p-4 text-sm text-amber-800">An admin needs to create a category before posts can be published.</p>}
      <PostForm initialPost={post} categories={categories} onSubmit={submit} submitting={submitting} />
    </div>
  );
}
