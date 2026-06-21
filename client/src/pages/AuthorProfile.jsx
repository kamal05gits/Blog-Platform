import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Loading from '../components/Loading';
import PostCard from '../components/PostCard';
import { userService } from '../services/userService';

export default function AuthorProfile() {
  const { username } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    userService.getAuthor(username).then(setData);
  }, [username]);

  if (!data) return <Loading label="Loading author" />;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center gap-5">
        {data.user.profileImage && <img src={data.user.profileImage} alt="" className="h-24 w-24 rounded-md object-cover" />}
        <div>
          <h1 className="text-3xl font-bold">{data.user.name}</h1>
          <p className="text-slate-600 dark:text-slate-300">@{data.user.username}</p>
          <p className="mt-2 max-w-2xl">{data.user.bio}</p>
        </div>
      </section>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {data.posts.map((post) => <PostCard key={post._id} post={{ ...post, author: data.user }} />)}
      </div>
    </div>
  );
}
