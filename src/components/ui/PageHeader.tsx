import React from "react";

export function PageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-1">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900">
            {title}
          </h1>
          {badge}
        </div>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
