export function Pagination({
  page,
  limit,
  total,
  onPage,
}: {
  page: number;
  limit: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  const button =
    'rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 disabled:opacity-40';
  return (
    <div className="flex items-center justify-between text-sm text-slate-500">
      <span>
        Showing {from} to {to} of {total}
      </span>
      <div className="flex items-center gap-2">
        <button className={button} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button className={button} disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
