"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import TableToolbar from "@/components/admin/TableToolbar";
import PageHeader from "@/components/layout/PageHeader";
import { ShopStatusBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { errorMessage, setShopStatus } from "@/lib/api";
import { dateShort, SHOP_STATUS_LABEL } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import { useAdminShops } from "@/lib/queries";
import type { AdminShopRow, Page, ShopStatus } from "@/lib/types";

const OPTIONS = (Object.keys(SHOP_STATUS_LABEL) as ShopStatus[]).map((s) => ({ value: s, label: SHOP_STATUS_LABEL[s] }));

function useShopStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ShopStatus }) => setShopStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["admin", "shops"] });
      const snapshot = queryClient.getQueriesData<Page<AdminShopRow>>({ queryKey: ["admin", "shops"] });
      queryClient.setQueriesData<Page<AdminShopRow>>({ queryKey: ["admin", "shops"] }, (old) =>
        old ? { ...old, items: old.items.map((s) => (s.id === id ? { ...s, status } : s)) } : old
      );
      return { snapshot };
    },
    onError: (err, _v, ctx) => {
      ctx?.snapshot.forEach(([k, d]) => queryClient.setQueryData(k, d));
      toast.error(errorMessage(err));
    },
    onSuccess: (row) => toast.success(`${row.name} is now ${SHOP_STATUS_LABEL[row.status].toLowerCase()}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
}

function Actions({ s }: { s: AdminShopRow }) {
  const m = useShopStatus();
  const busy = m.isPending && m.variables?.id === s.id;
  return (
    <div className="flex justify-end gap-2">
      {s.status !== "approved" && <Button size="sm" disabled={busy} onClick={() => m.mutate({ id: s.id, status: "approved" })}>Approve</Button>}
      {s.status !== "suspended" && <Button size="sm" variant="danger" disabled={busy} onClick={() => m.mutate({ id: s.id, status: "suspended" })}>Suspend</Button>}
    </div>
  );
}

export default function AdminShopsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ShopStatus | "">("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim(), 300);
  const shops = useAdminShops({ q, status: status || undefined, page });

  return (
    <div className="space-y-6">
      <PageHeader title="Shops" subtitle="Review KYC details, approve new shops and suspend bad actors." />
      <TableToolbar search={search} onSearch={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, city or owner email" status={status} onStatus={(v) => { setStatus(v); setPage(1); }} options={OPTIONS} />

      {shops.isError ? (
        <ErrorState message={errorMessage(shops.error)} onRetry={() => shops.refetch()} />
      ) : shops.isPending ? (
        <Skeleton className="h-96 rounded-3xl" />
      ) : shops.data.items.length === 0 ? (
        <EmptyState icon="store" title="No shops match" body="Try a different search or status." />
      ) : (
        <div className={`transition-opacity ${shops.isPlaceholderData ? "opacity-60" : ""}`}>
          <div className="relative hidden overflow-x-auto rounded-3xl border border-line bg-white shadow-card md:block">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-line bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3">Shop</th>
                  <th scope="col" className="px-5 py-3">Owner</th>
                  <th scope="col" className="px-5 py-3">KYC</th>
                  <th scope="col" className="px-5 py-3 text-right">Fleet</th>
                  <th scope="col" className="px-5 py-3 text-right">Bookings</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3 text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shops.data.items.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.city} · joined {dateShort(s.createdAt)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-ink">{s.ownerName ?? "—"}</p>
                      <p className="text-xs text-slate-500">{s.ownerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      <p>{s.gstNumber ?? "No GSTIN"}</p>
                      <p>{s.licenceNumber ?? "No licence"}</p>
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{s.vehicleCount}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{s.bookingCount}</td>
                    <td className="px-5 py-3.5"><ShopStatusBadge status={s.status} /></td>
                    <td className="px-5 py-3.5"><Actions s={s} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {shops.data.items.map((s) => (
              <li key={s.id} className="rounded-3xl border border-line bg-white p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{s.name}</p>
                    <p className="truncate text-sm text-slate-500">{s.city} · {s.ownerEmail}</p>
                  </div>
                  <ShopStatusBadge status={s.status} />
                </div>
                <p className="mt-2 text-sm text-slate-600">{s.vehicleCount} vehicles · {s.bookingCount} bookings · GSTIN {s.gstNumber ?? "—"}</p>
                <div className="mt-3"><Actions s={s} /></div>
              </li>
            ))}
          </ul>
          <Pagination page={page} pageSize={8} total={shops.data.total} busy={shops.isFetching} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
