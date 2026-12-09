"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import VehicleForm from "@/components/owner/VehicleForm";
import Button from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Toggle from "@/components/ui/Toggle";
import VehicleImage from "@/components/vehicles/VehicleImage";
import { addVehicle, deleteVehicle, errorMessage, updateVehicle, type VehicleInput } from "@/lib/api";
import { CATEGORY_LABEL, CONDITION_LABEL, money } from "@/lib/format";
import { keys, useMyShop } from "@/lib/queries";
import type { Shop, Vehicle } from "@/lib/types";

export default function FleetManager() {
  const shop = useMyShop();
  const queryClient = useQueryClient();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);
  const creating = params.get("new") === "1";

  const setVehicles = (fn: (list: Vehicle[]) => Vehicle[]) =>
    queryClient.setQueryData<Shop | null>(keys.myShop, (old) => (old ? { ...old, vehicles: fn(old.vehicles) } : old));
  const closeCreate = () => router.replace(pathname, { scroll: false });
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: keys.myShop });
    queryClient.invalidateQueries({ queryKey: keys.ownerStats });
  };

  async function create(input: VehicleInput) {
    const v = await addVehicle(input);
    setVehicles((list) => [...list, v]);
    refresh();
    closeCreate();
    toast.success(`${v.name} added to your fleet`);
  }

  async function save(input: VehicleInput) {
    if (!editing) return;
    const v = await updateVehicle(editing.id, input);
    setVehicles((list) => list.map((x) => (x.id === v.id ? v : x)));
    setEditing(null);
    refresh();
    toast.success("Vehicle updated");
  }

  async function toggle(v: Vehicle, isAvailable: boolean) {
    setVehicles((list) => list.map((x) => (x.id === v.id ? { ...x, isAvailable } : x)));
    try {
      await updateVehicle(v.id, { isAvailable });
      queryClient.invalidateQueries({ queryKey: keys.ownerStats });
    } catch (err) {
      setVehicles((list) => list.map((x) => (x.id === v.id ? { ...x, isAvailable: !isAvailable } : x)));
      toast.error(errorMessage(err));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const target = deleting;
    setDeleting(null);
    try {
      await deleteVehicle(target.id);
      setVehicles((list) => list.filter((x) => x.id !== target.id));
      refresh();
      toast.success(`${target.name} removed`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  const vehicles = shop.data?.vehicles ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My vehicles"
        subtitle={`${vehicles.length} in your fleet · ${vehicles.filter((v) => v.isAvailable).length} available`}
        actions={
          <Button onClick={() => router.replace(`${pathname}?new=1`, { scroll: false })}>
            <Icon name="plus" className="h-4 w-4" />
            Add vehicle
          </Button>
        }
      />

      {vehicles.length === 0 ? (
        <EmptyState icon="car" title="Your fleet is empty" body="Add your first vehicle so renters can book it." action={<Button onClick={() => router.replace(`${pathname}?new=1`)}>Add a vehicle</Button>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {vehicles.map((v) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="overflow-hidden rounded-3xl border border-line bg-white shadow-card"
              >
                <div className="relative">
                  <VehicleImage src={v.imageUrl} category={v.category} alt={v.name} className={`aspect-[2/1] w-full transition-[filter] ${v.isAvailable ? "" : "grayscale"}`} />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink">{CATEGORY_LABEL[v.category]}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-ink">{v.name}</h3>
                      <p className="text-sm text-slate-500">{CONDITION_LABEL[v.condition]}{v.location ? ` · ${v.location}` : ""}</p>
                    </div>
                    <Toggle checked={v.isAvailable} onChange={(on) => toggle(v, on)} label={`${v.name} available`} />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                    <p>
                      <span className="font-bold text-ink">{money(v.pricePerDay)}</span>
                      <span className="text-sm text-slate-500">/day</span>
                      {v.pricePerHour ? <span className="text-sm text-slate-500"> · {money(v.pricePerHour)}/hr</span> : null}
                    </p>
                    <div className="flex">
                      <button type="button" onClick={() => setEditing(v)} aria-label={`Edit ${v.name}`} className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-ink">
                        <Icon name="edit" className="h-[18px] w-[18px]" />
                      </button>
                      <button type="button" onClick={() => setDeleting(v)} aria-label={`Delete ${v.name}`} className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-600">
                        <Icon name="trash" className="h-[18px] w-[18px]" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <Modal open={creating} onClose={closeCreate} title="Add a vehicle" size="lg">
        {creating && <VehicleForm defaultLocation={shop.data?.address} onSubmit={create} onCancel={closeCreate} />}
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit vehicle" size="lg">
        {editing && <VehicleForm key={editing.id} initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title={`Delete ${deleting?.name ?? "vehicle"}?`}>
        <p className="text-sm text-slate-600">This removes it from your fleet. Vehicles with past bookings cannot be deleted; switch them off instead.</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setDeleting(null)}>Keep it</Button>
          <Button variant="danger" onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
