import { MessageCircle, Pencil, Reply, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { blogService } from '../services/blogService';

function CommentItem({ comment, replies, onReply, onRefresh }) {
  const { user, isAdmin } = useAuth();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(comment.content);
  const canModify = user && (isAdmin || user.id === comment.user?._id || user.id === comment.user?.id);

  const save = async () => {
    await blogService.updateComment(comment._id, { content });
    setEditing(false);
    toast.success('Comment updated');
    onRefresh();
  };

  const remove = async () => {
    await blogService.deleteComment(comment._id);
    toast.success('Comment deleted');
    onRefresh();
  };

  return (
    <div className="border-l-2 border-slate-200 pl-4 dark:border-slate-700">
      <div className="rounded-md bg-white p-4 shadow-sm dark:bg-slate-900">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="font-semibold">{comment.user?.name}</span>
          <span className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleString()}</span>
        </div>
        {editing ? (
          <div className="space-y-2">
            <textarea className="input min-h-24" value={content} onChange={(event) => setContent(event.target.value)} />
            <div className="flex gap-2">
              <button onClick={save} className="btn-primary">Save</button>
              <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-line text-sm leading-6 text-slate-700 dark:text-slate-200">{comment.content}</p>
        )}
        <div className="mt-3 flex gap-2">
          {user && <button onClick={() => onReply(comment)} className="icon-text"><Reply size={15} /> Reply</button>}
          {canModify && <button onClick={() => setEditing(true)} className="icon-text"><Pencil size={15} /> Edit</button>}
          {canModify && <button onClick={remove} className="icon-text text-red-600"><Trash2 size={15} /> Delete</button>}
        </div>
      </div>
      {replies.length > 0 && (
        <div className="mt-4 space-y-4">
          {replies.map((reply) => (
            <CommentItem key={reply._id} comment={reply} replies={[]} onReply={onReply} onRefresh={onRefresh} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CommentThread({ postId, comments, onRefresh }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  const grouped = useMemo(() => {
    const roots = [];
    const replies = {};
    comments.forEach((comment) => {
      const parentId = comment.parentComment?._id || comment.parentComment;
      if (parentId) {
        replies[parentId] = replies[parentId] || [];
        replies[parentId].push(comment);
      } else {
        roots.push(comment);
      }
    });
    return { roots, replies };
  }, [comments]);

  const submit = async (event) => {
    event.preventDefault();
    await blogService.createComment({
      post: postId,
      content,
      parentComment: replyTo?._id
    });
    setContent('');
    setReplyTo(null);
    toast.success('Comment added');
    onRefresh();
  };

  return (
    <section className="mt-10 space-y-6">
      <h2 className="flex items-center gap-2 text-2xl font-bold"><MessageCircle /> Comments</h2>
      {user ? (
        <form onSubmit={submit} className="card space-y-3 p-4">
          {replyTo && <div className="text-sm text-slate-500">Replying to {replyTo.user?.name}</div>}
          <textarea required className="input min-h-28" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Join the discussion" />
          <div className="flex gap-2">
            <button className="btn-primary">Post comment</button>
            {replyTo && <button type="button" onClick={() => setReplyTo(null)} className="btn-secondary">Cancel reply</button>}
          </div>
        </form>
      ) : (
        <p className="rounded-md bg-white p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">Login to comment.</p>
      )}
      <div className="space-y-5">
        {grouped.roots.map((comment) => (
          <CommentItem
            key={comment._id}
            comment={comment}
            replies={grouped.replies[comment._id] || []}
            onReply={setReplyTo}
            onRefresh={onRefresh}
          />
        ))}
      </div>
    </section>
  );
}
