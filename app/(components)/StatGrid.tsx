type Stat = {
  label: string;
  value: string;
  hint?: string;
};

type Props = {
  stats: Stat[];
};

export default function StatGrid({ stats }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="glass rounded-2xl p-4 shadow-inner">
          <p className="text-xs uppercase tracking-wide text-slate-200/70">{stat.label}</p>
          <p className="mt-2 text-2xl font-semibold text-white">{stat.value}</p>
          {stat.hint ? <p className="text-xs text-slate-300/70">{stat.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}
