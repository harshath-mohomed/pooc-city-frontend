import { useState, type FormEvent } from 'react';
import type { AdminCategory } from '@pooc/api-client';
import { api } from '../api';
import { Toggle } from '../components/Toggle';
import { useRemote } from '../hooks/useRemote';
import { ensureOk, unwrap } from '../lib/errors';

const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';
const small = 'rounded-lg border px-3 py-1.5 text-sm font-semibold';

export function CategoriesPage() {
  const { data, error, loading, reload } = useRemote('categories', () =>
    unwrap(api.GET('/api/v1/admin/categories')),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name_en: '', name_si: '' });
  const [fresh, setFresh] = useState({ name_en: '', name_si: '' });

  /** Runs one action, shows its error if it fails, and reloads the list when it works. */
  const run = async (action: () => Promise<void>) => {
    setNotice(null);
    try {
      await action();
      reload();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  const startEdit = (c: AdminCategory) => {
    setEditId(c.id);
    setDraft({ name_en: c.name_en, name_si: c.name_si });
  };

  const saveEdit = (c: AdminCategory) =>
    run(async () => {
      await ensureOk(
        api.PATCH('/api/v1/admin/categories/{id}', {
          params: { path: { id: c.id } },
          body: { ...draft, is_active: c.is_active },
        }),
      );
      setEditId(null);
    });

  const toggle = (c: AdminCategory) =>
    run(() =>
      ensureOk(
        api.PATCH('/api/v1/admin/categories/{id}', {
          params: { path: { id: c.id } },
          body: { is_active: !c.is_active },
        }),
      ),
    );

  const remove = async (c: AdminCategory) => {
    if (!window.confirm(`Delete the category "${c.name_en}"?`)) return;
    await run(() =>
      ensureOk(
        api.DELETE('/api/v1/admin/categories/{id}', {
          params: { path: { id: c.id } },
        }),
      ),
    );
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
    await ensureOk(
  api.POST('/api/v1/admin/categories', { body: { ...fresh, is_active: true } }),
    );      setFresh({ name_en: '', name_si: '' });
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Categories</h1>

      {(error ?? notice) && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error ?? notice}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name (English)</th>
              <th className="px-4 py-3">Name (Sinhala)</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((c) => (
              <tr key={c.id} className="border-t">
                {editId === c.id ? (
                  <>
                    <td className="px-4 py-2">
                      <input
                        className={input}
                        value={draft.name_en}
                        onChange={(e) => setDraft({ ...draft, name_en: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        className={input}
                        value={draft.name_si}
                        onChange={(e) => setDraft({ ...draft, name_si: e.target.value })}
                      />
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 font-semibold">{c.name_en}</td>
                    <td className="px-4 py-3 text-slate-600">{c.name_si}</td>
                  </>
                )}
                <td className="px-4 py-3">{c.product_count ?? 0}</td>
                <td className="px-4 py-3">
                  <Toggle
                    checked={c.is_active}
                    label={`${c.name_en} is active`}
                    onChange={() => void toggle(c)}
                  />
                </td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    {editId === c.id ? (
                      <>
                        <button
                          className={`${small} border-blue-700 bg-blue-700 text-white`}
                          onClick={() => void saveEdit(c)}
                        >
                          Save
                        </button>
                        <button
                          className={`${small} border-slate-300 text-slate-700`}
                          onClick={() => setEditId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className={`${small} border-blue-700 text-blue-700`}
                          onClick={() => startEdit(c)}
                        >
                          Edit
                        </button>
                        <button
                          className={`${small} border-red-600 text-red-700`}
                          onClick={() => void remove(c)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {data?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  No categories yet. Add the first one below.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {loading && !data && <p className="p-4 text-sm text-slate-500">Loading...</p>}
      </div>
      <p className="text-sm text-slate-500">
        A category that still has items cannot be deleted. Move or hide its items first, or switch
        the category off.
      </p>

      <form onSubmit={add} className="space-y-4 rounded-xl border bg-white p-6">
        <h2 className="font-semibold">Add category</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block text-sm font-medium">
            Name (English)
            <input
              required
              className={`${input} mt-1`}
              value={fresh.name_en}
              onChange={(e) => setFresh({ ...fresh, name_en: e.target.value })}
            />
          </label>
          <label className="block text-sm font-medium">
            Name (Sinhala)
            <input
              required
              className={`${input} mt-1`}
              value={fresh.name_si}
              onChange={(e) => setFresh({ ...fresh, name_si: e.target.value })}
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Save category
          </button>
        </div>
      </form>
    </div>
  );
}
