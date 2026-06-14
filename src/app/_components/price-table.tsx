type PriceRow = {
  activity: string;
  price: string;
  note?: string;
};

export function PriceTable({
  title,
  rows,
}: {
  title: string;
  rows: PriceRow[];
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-black/10 bg-white/70">
      <div className="border-b border-black/10 px-5 py-4 sm:px-6">
        <h3 className="text-xl font-semibold text-[#19201d]">{title}</h3>
      </div>
      <div className="divide-y divide-black/10">
        {rows.map((row) => (
          <div
            key={row.activity}
            className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_auto] sm:items-start sm:px-6"
          >
            <div>
              <p className="font-semibold text-[#19201d]">{row.activity}</p>
              {row.note && (
                <p className="mt-1 text-sm leading-6 text-[#4f5a54]">
                  {row.note}
                </p>
              )}
            </div>
            <p className="text-lg font-semibold text-[#13251f]">{row.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
