import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import PostCard from '../components/PostCard';
import { blogService } from '../services/blogService';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', tag: '', page: 1, public: true });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [postData, categoryData] = await Promise.all([
        blogService.getPosts({ ...filters, limit: 9 }),
        blogService.getCategories()
      ]);
      setPosts(postData.posts);
      setPagination(postData.pagination);
      setCategories(categoryData);
      setLoading(false);
    };

    load().catch(() => setLoading(false));
  }, [filters]);

  const search = (event) => {
    event.preventDefault();
    setFilters((current) => ({ ...current, page: 1, search: current.search.trim() }));
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Modern publishing workspace</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Read, write, moderate, and grow a serious blog.</h1>
        </div>
        <form onSubmit={search} className="card flex gap-2 p-3">
          <input className="input" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Search posts" />
          <button aria-label="Search" className="icon-btn bg-brand text-white hover:bg-teal-800"><Search size={18} /></button>
        </form>
      </section>

      <section className="grid gap-3 md:grid-cols-[1fr_220px_220px]">
        <select className="input" value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, page: 1, category: event.target.value }))}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <input className="input" value={filters.tag} onChange={(event) => setFilters((current) => ({ ...current, tag: event.target.value }))} onBlur={() => setFilters((current) => ({ ...current, page: 1 }))} placeholder="Filter by tag" />
        <select className="input" onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value, page: 1 }))}>
          <option value="">Newest</option>
          <option value="popular">Most viewed</option>
        </select>
      </section>

      {loading ? <Loading label="Loading posts" /> : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => <PostCard key={post._id} post={post} />)}
          </div>
          {posts.length === 0 && <p className="rounded-md bg-white p-8 text-center dark:bg-slate-900">No posts found.</p>}
          <Pagination pagination={pagination} onPage={(page) => setFilters((current) => ({ ...current, page }))} />
        </>
      )}
    </div>
  );
}
