type TrainingContactBannerProps = {
  group: string;
  email: string;
  name?: string;
  intro?: string;
};

export function TrainingContactBanner({
  group,
  email,
  name,
  intro,
}: TrainingContactBannerProps) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-24">
      <div className="rounded-lg bg-[#13251f] p-6 text-white sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-white/55 uppercase">
              Utdannelse
            </p>
            <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
              Interessert i å starte utdannelse i {group}?
            </h2>
            {intro && (
              <p className="mt-4 max-w-2xl leading-7 text-white/75">{intro}</p>
            )}
            <p className="mt-4 max-w-2xl leading-7 text-white/75">
              Ta kontakt med skolesjefen, så får du hjelp med neste steg,
              forventninger og praktisk oppstart.
            </p>
          </div>
          <a
            href={`mailto:${email}`}
            className="w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#13251f] transition hover:bg-[#f0e8dc]"
          >
            Kontakt {name ? `${name}` : "skolesjef"}
          </a>
        </div>
      </div>
    </section>
  );
}
