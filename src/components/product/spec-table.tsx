export function SpecTable({ spec }: { spec: Record<string, string> }) {
  const rows = Object.entries(spec).filter(([, v]) => v);
  if (rows.length === 0) return null;

  return (
    <div className="border-line divide-line overflow-hidden rounded-2xl border divide-y">
      {rows.map(([key, value]) => (
        <div key={key} className="grid grid-cols-2 gap-4 px-4 py-2.5 text-sm">
          <span className="text-muted-foreground">{key}</span>
          <span className="font-medium">{value}</span>
        </div>
      ))}
    </div>
  );
}
