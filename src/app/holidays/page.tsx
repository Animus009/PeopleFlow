"use client";

import React, { useState, useMemo } from "react";
import { Plus, Sun, Globe, Pencil, Trash2, Calendar } from "lucide-react";
import { usePeopleFlow } from "@/context/PeopleFlowContext";
import { useToast } from "@/context/ToastContext";
import type { Holiday, HolidayType } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate, getTodayISO } from "@/lib/utils";

function getHolidayBadgeVariant(type: HolidayType) {
  if (type === "Company") return "purple" as const;
  if (type === "Optional") return "teal" as const;
  return "amber" as const;
}

export default function HolidaysPage() {
  const { store, addHoliday, updateHoliday, deleteHoliday } = usePeopleFlow();
  const { showToast } = useToast();

  const [countryFilter, setCountryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [deleting, setDeleting] = useState<Holiday | null>(null);

  const [name, setName] = useState("");
  const [date, setDate] = useState(getTodayISO());
  const [country, setCountry] = useState("Global");
  const [type, setType] = useState<HolidayType>("Public");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const countries = useMemo(
    () => Array.from(new Set(store.holidays.map((h) => h.country))).sort(),
    [store.holidays]
  );

  const filtered = useMemo(() => {
    return store.holidays
      .filter((h) => (!countryFilter ? true : h.country === countryFilter))
      .filter((h) => (!typeFilter ? true : h.type === typeFilter))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [store.holidays, countryFilter, typeFilter]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDate(getTodayISO());
    setCountry("Global");
    setType("Public");
    setDescription("");
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (h: Holiday) => {
    setEditing(h);
    setName(h.name);
    setDate(h.date);
    setCountry(h.country);
    setType(h.type);
    setDescription(h.description);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Holiday name is required";
    if (!date) next.date = "Date is required";
    if (!country.trim()) next.country = "Country or region is required";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      name: name.trim(),
      date,
      country: country.trim(),
      type,
      description: description.trim() || "Scheduled holiday observance.",
    };

    if (editing) {
      updateHoliday(editing.id, payload);
      showToast("Holiday updated", "success", `${payload.name} saved.`);
    } else {
      addHoliday(payload);
      showToast("Holiday added", "success", `${payload.name} added to the calendar.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Holidays"
        description="Global public holidays, company recharge days, and optional observances."
        badge={<Badge variant="amber">{store.holidays.length} listed</Badge>}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Holiday
          </Button>
        }
      />

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Select
              aria-label="Filter by country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              placeholder="All Countries"
              options={countries.map((c) => ({ value: c, label: c }))}
            />
          </div>
          <div className="w-40">
            <Select
              aria-label="Filter by holiday type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              placeholder="All Types"
              options={[
                { value: "Public", label: "Public" },
                { value: "Company", label: "Company" },
                { value: "Optional", label: "Optional" },
              ]}
            />
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Showing <strong className="text-slate-700">{filtered.length}</strong> holiday(s)
        </p>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Sun className="h-6 w-6" />}
          title="No holidays found"
          description="Try clearing filters or add a new company or regional holiday."
          action={<Button onClick={openCreate}>Add Holiday</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((h) => {
            const parts = h.date.split("-").map(Number);
            const d = new Date(parts[0], parts[1] - 1, parts[2]);
            const month = d.toLocaleDateString("en-US", { month: "short" });
            const day = String(d.getDate()).padStart(2, "0");
            const weekday = d.toLocaleDateString("en-US", { weekday: "long" });

            return (
              <Card key={h.id} className="flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 text-amber-700">
                      <span className="text-[10px] font-bold uppercase tracking-wider">{month}</span>
                      <span className="text-lg font-bold leading-none mt-0.5">{day}</span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{h.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3 w-3" />
                        {weekday} · {formatDate(h.date, store.settings.dateFormat)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge variant={getHolidayBadgeVariant(h.type)}>{h.type}</Badge>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <Globe className="h-3 w-3" />
                          {h.country}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(h)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                      title="Edit holiday"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleting(h)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Delete holiday"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500 leading-relaxed">
                  {h.description}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Holiday" : "Add Holiday"}
        description="Add a public, company-wide, or optional holiday."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="holiday-form">
              {editing ? "Save Changes" : "Add Holiday"}
            </Button>
          </>
        }
      >
        <form id="holiday-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Holiday Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            placeholder="e.g. Summer Recharge Day"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              error={errors.date}
            />
            <Input
              label="Country / Region"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              error={errors.country}
              placeholder="Global"
            />
            <Select
              label="Type"
              value={type}
              onChange={(e) => setType(e.target.value as HolidayType)}
              options={[
                { value: "Public", label: "Public" },
                { value: "Company", label: "Company" },
                { value: "Optional", label: "Optional" },
              ]}
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes about eligibility or office closures..."
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          deleteHoliday(deleting.id);
          showToast("Holiday deleted", "info", `${deleting.name} was removed.`);
        }}
        title="Delete holiday?"
        message="This will remove the holiday from the local demo calendar."
      />
    </div>
  );
}
