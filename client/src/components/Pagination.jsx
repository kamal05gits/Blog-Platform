export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;

  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      {Array.from({ length: pagination.pages }, (_, index) => index + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPage(page)}
          className={`h-10 min-w-10 rounded-md border px-3 text-sm ${
            page === pagination.page
              ? 'border-brand bg-brand text-white'
              : 'border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
          }`}
        >
          {page}
        </button>
      ))}
    </div>
  );
}
