import { Edit, Eye, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CommentThread from '../components/CommentThread';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { blogService } from '../services/blogService';

export default function PostDetail() {
  const { identifier } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const postData = await blogService.getPost(identifier);
    const commentData = await blogService.getComments(postData._id);
    setPost(postData);
    setComments(commentData);
  }, [identifier]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  if (loading) return <Loading label="Loading post" />;
  if (!post) return null;

  const canModify = user && (isAdmin || user.id === post.author?._id);

  const remove = async () => {
    await blogService.deletePost(post._id);
    toast.success('Post deleted');
    navigate('/');
  };

  return (
    <article className="mx-auto max-w-4xl">
      {post.featuredImage && <img src={post.featuredImage} alt="" className="mb-8 aspect-[16/7] w-full rounded-md object-cover" />}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
          <span className="rounded-md bg-brand px-2 py-1 text-white">{post.category?.name}</span>
          <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
          <span className="inline-flex items-center gap-1"><Eye size={16} /> {post.views}</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{post.title}</h1>
        <Link to={`/authors/${post.author?.username}`} className="inline-block text-brand">By {post.author?.name}</Link>
        {canModify && (
          <div className="flex gap-2">
            <Link to={`/editor/${post._id}`} className="btn-secondary"><Edit size={18} /> Edit</Link>
            <button onClick={remove} className="btn-danger"><Trash2 size={18} /> Delete</button>
          </div>
        )}
        <div className="prose prose-slate max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>
      <CommentThread postId={post._id} comments={comments} onRefresh={load} />
    </article>
  );
}
