import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const button =
    'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 disabled:opacity-40';
  return (
    <div className="flex items-center justify-center gap-4">
      <button className={button} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {t('shop.previous')}
      </button>
      <span className="text-sm text-slate-500">{t('shop.pageOf', { page, pages })}</span>
      <button className={button} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        {t('shop.next')}
      </button>
    </div>
  );
}
