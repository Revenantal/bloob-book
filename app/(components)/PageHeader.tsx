import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
};

export default function PageHeader({ title, description, eyebrow, actions }: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        {eyebrow ? (
          <p className="text-xs uppercase tracking-[0.2em] text-sky-200/90">{eyebrow}</p>
        ) : null}
        <h1 className="text-3xl font-semibold text-white sm:text-4xl">{title}</h1>
        {description ? <p className="max-w-3xl text-slate-200/80">{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}
