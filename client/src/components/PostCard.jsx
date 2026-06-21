import { Calendar, Eye, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PostCard({ post }) {
  return (
    <article className="card overflow-hidden">
      {post.featuredImage && (
        <img
          src={post.featuredImage}
          alt=""
          className="h-48 w-full object-cover"
          loading="lazy"
        />
      )}
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wide text-brand">
          <span>{post.category?.name || 'Uncategorized'}</span>
          <span className="rounded bg-slate-100 px-2 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{post.status}</span>
        </div>
        <Link to={`/posts/${post.slug}`} className="block text-xl font-bold hover:text-brand">
          {post.title}
        </Link>
        <p className="line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {post.excerpt || post.content.replace(/<[^>]+>/g, '').slice(0, 180)}
        </p>
        <div className="flex flex-wrap gap-2">
          {post.tags?.slice(0, 4).map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">
              <Tag size={12} /> {tag}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
          <Link to={`/authors/${post.author?.username}`} className="font-medium text-slate-700 hover:text-brand dark:text-slate-200">
            {post.author?.name}
          </Link>
          <span className="inline-flex items-center gap-1"><Calendar size={14} /> {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
          <span className="inline-flex items-center gap-1"><Eye size={14} /> {post.views}</span>
        </div>
      </div>
    </article>
  );
}
