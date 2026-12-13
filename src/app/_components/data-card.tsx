export function DataCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="rounded-lg border border-black/10 bg-white/65 p-4">
      <p className="text-xs font-semibold tracking-[0.18em] text-[#6f7d72] uppercase">
        {label}
      </p>
      <p className="mt-2 text-lg leading-6 font-semibold text-[#19201d]">
        {value}
      </p>
      {description && (
        <p className="mt-2 text-sm leading-6 text-[#4f5a54]">{description}</p>
      )}
    </div>
  );
}
