import Link from "next/link";

/** A content node is either a plain point, or a point with an indented sub-list. */
export type ContentNode = string | { text: string; children?: ContentNode[] };

export type InstructionDocument = {
  code: string;
  group: string;
  revision: string;
  title: string;
  description: string;
  href: string;
  content?: ContentNode[];
};

export const instructionDocuments: InstructionDocument[] = [
  {
    code: "Konsesjon",
    group: "LT",
    revision: "2018-07-16",
    title: "Konsesjonsvilkår Hokksund flyplass",
    description: "Formelle konsesjonsvilkår for drift av Hokksund flyplass.",
    href: "/documents/konsesjon.pdf",
  },
  {
    code: "LI-01-08",
    group: "DFK",
    revision: "2018-11-20",
    title: "Generelle bestemmelser",
    description:
      "Overordnede regler og lokale bestemmelser for bruk av Hokksund flyplass.",
    href: "https://enhs.no/li-01",
    content: [
      "Hokksund Flyplass er etablert og blir drevet av Drammen Flyklubb.",
      "All virksomhet på eller i tilknytning til flyplassen er underlagt Drammen Flyklubbs bestemmelser.",
      "Flyplassen kan generelt benyttes av alle typer småfly som tilfredsstiller støynormene i henhold til BSL B 2-2.",
      "For fly som ikke opereres av Drammen Flyklubb betales landingsavgift i henhold til særskilte bestemmelser.",
      "Alle besøkende fly må innhente forhåndstillatelse før landing kan foretas (PPR).",
      "All skoleflyging fra Hokksund Flyplass skal skje i regi av Drammen Flyklubbs flyskole.",
      "Landingstrening kan kun foretas av klubbens fly eller fly med stasjoneringsavtale.",
      "Parkering av fly på flyplassen skal godkjennes av Drammen Flyklubb og parkeringsavgift betales i henhold til særskilte bestemmelser.",
      "Alle flybevegelser skal følge Drammen Flyklubbs prosedyrer og instrukser. Enhver som ønsker å benytte plassen plikter å gjøre seg kjent med disse.",
      "Flybevegelser i luften i forbindelse med avgang og landing skal foregå i henhold til innflygingskart for Hokksund Flyplass. (Ref. Jeppesen Airfield Manual)",
      "For å begrense støyproblemene skal unødig motorbruk og brå manøvrer i forbindelse med avgang og landing unngås.",
      {
        text: "Hokksund Flyplass kan ihht. konsesjon brukes i dagslys. Hokksund Flyplass er åpen i følgende tidsrom:",
        children: [
          "a) Hverdager kl 08:00 til kl 20:00",
          "b) Lørdager kl. 10:00 til kl. 18:00",
          "c) Søn- og helligdager fra kl 12:00 til kl 18:00.",
        ],
      },
      {
        text: "Ut over disse åpningstider gjelder følgende:",
        children: [
          {
            text: "Flybevegelser før normal åpningstid:",
            children: [
              "Styret i Drammen flyklubb kan i enkelttilfeller tillate tidligere avganger i månedene mars, april og mai. Styret har delegert denne avgjørelsen til flyplassjef, assisterende flyplassjef og styrets leder.",
            ],
          },
          {
            text: "Flybevegelser etter normal åpningstid:",
            children: [
              {
                text: "For motordrevne luftfartøy er enkeltstående avganger og landinger tilknyttet turflyging bort fra og tilbake til Hokksund Flyplass tillatt frem til kl 23:00 alle dager. Enkelstående avganger og landinger er definert som:",
                children: [
                  "1. Avgang og landing på Hokksund Flyplass utført av samme luftfartøy med minimum 1 times separasjon der flygingene utføres direkte til/fra Hokksund Flyplass meldepunkter, Mjøndalen, Fiskum og Skotselv, uten unødig opphold i flyplassens nærområde.",
                  "2. Avgang fra Hokksund Flyplass for flyging til annen flyplass eller landing Hokksund Flyplass etter flyging fra annen flyplass.",
                ],
              },
              "For seilfly er landing tillatt alle dager fram til kl 23:00.",
            ],
          },
        ],
      },
      "Flyplassen er stengt: 1. juledag, 17. mai, 1. søndag i mai, juni, juli og august.",
      "Ved sleping av seilfly skal de til enhver tid gjeldende bestemmelser og instrukser følges.",
      "Generell dispensasjon fra ovennevnte regler gjelder for ambulanseflyging, ettersøkning ledet av politi eller lensmann, og militære flybevegelser.",
      "Flyging med modellfly drevet med forbrenningsmotor er forbudt fra Hokksund Flyplass. Andre former for modellflyging er kun tillatt for medlemmer av Drammen Flyklubb, og skal drives på en slik måte at dette ikke sjenerer flyplassens naboer og den øvrige trafikk.",
      "Ved brudd på ovennevnte regler iverksettes forføyninger i henhold til klubbens instrukser.",
      "Disse bestemmelser revideres ihht. gjeldende konsesjon og regelverk.",
    ],
  },
  {
    code: "LI-04-01",
    group: "DFK",
    revision: "2004-07-23",
    title: "Inspeksjon av plassforhold",
    description:
      "Instruks for kontroll av baneforhold, plassforhold og operativ egnethet.",
    href: "https://enhs.no/li-04",
    content: [
      "Enhver fartøysjef som ønsker å benytte Hokksund Flyplass må selv, før avgang, avklare om plassen har vært benyttet tidligere samme dag. Hvis han/hun ikke med sikkerhet kan fastslå at plassen har vært i bruk, skal følgende rutine for inspeksjon av plassforholdene gjennomføres:",
      "Kontroller om stripen/rullebanen er fri for hindringer og at den har tilfredsstillende bæreevne, friksjon og rullemotstand. Avvik som ikke kan utbedres umiddelbart, meldes til flyplassjef eller denne stedfortreder omgående. (se telefonliste i klubbhuset).",
      "Kontroller at redningsutstyr er inntakt.",
      "Kontroller at uvedkommende ikke oppholder seg inne på området.",
      "Ankommende fly som ønsker å benytte plassen til landing, må innhente nødvendige opplysninger og tillatelse til landing fra klubbens flyplassjef eller hans stedfortredere.",
      "Om vinteren skal man spesielt kontrollere antall uttrekkingsmuligheter for seilfly. Er det få slike, skal antall seilfly i bruk reduseres, om nødvendig til ett fly av gangen.",
      "All bruk av plassen uten at tilfredsstillende inspeksjon er foretatt, skjer på eget ansvar.",
    ],
  },
  {
    code: "LI-05-01",
    group: "DFK",
    revision: "2004-07-23",
    title: "Orden og sikkerhet",
    description:
      "Instruks for å ivareta orden, sikker ferdsel og trygg drift på flyplassen.",
    href: "https://enhs.no/li-05",
    content: [
      "Publikum og andre ikke-fly-kyndige besøkende skal holdes separert fra flyoperative områder. Dette betyr at kun flykyndig personell kan bevege seg innenfor gjerdet – på stripe, oppstillingsplass og ved hangarene. Alle andre må kun entre dette området i følge med en flykyndig.",
      {
        text: "Publikum gjøres oppmerksom på adgangsrestriksjoner på følgende måte:",
        children: [
          "Det står skilt ved porter og ved klubbhus.",
          "Det står et innkjøring forbudt skilt ved innkjøringsport til flyplassen, med underskilt: Innkjøring kun etter avtale.",
          "På samme sted skal det utplasseres en kjegle midt i vegbanen, som fysisk skal hindre innkjøring. Denne skal settes på plass ved flyging.",
        ],
      },
      "Røyking og all bruk av ild er forbudt på oppstillingsplass for fly, samt innenfor en avstand av 20 meter fra fly og tankingsanlegg.",
    ],

  },
  {
    code: "LI-06-01",
    group: "DFK",
    revision: "2004-07-23",
    title: "Brann og havaritjeneste",
    description:
      "Beredskapsinstruks for brann, havari og nødvendige tiltak ved hendelser.",
    href: "https://enhs.no/li-06",
    content: [
      "Hokksund flyplass har ingen egen brann- og havaritjeneste og er avhengig av rask varsling av politi, brannvesen og AMK.",
      "Ved brann varsles brannvesen på 110 og deretter politi på 112. Ved havari/ulykke varsles politi på 112, deretter AMK 113 og brannvesen 110.",
      "Alt tilgjengelig personell skal bistå i redningsarbeidet. Politiet overtar som skadestedsleder når de ankommer.",
      "Redningsskap finnes i åpent, gult servicebygg ved bensinanlegget og inneholder blant annet pulverapparater, førstehjelpsskrin, øks, havarikniver, lykter, hansker og sag.",
    ],
  },
  {
    code: "LI-07-01",
    group: "DFK",
    revision: "2004-07-23",
    title: "Brøyting og vintervedlikehold",
    description:
      "Instruks for vinterdrift, brøyting og vedlikehold av flyplassområdet.",
    href: "https://enhs.no/li-07",
    content: [
      "Målet er at Hokksund flyplass holdes åpen om vinteren. Flyplassjefen har ansvar for kommunikasjon med brøytepersonell.",
      "Brøytebredden skal være minst 30 meter i hele banens lengde, med rette langsider og lave brøytekanter ved av-/påkjøring og baneender.",
      "Gressoverflaten skal ikke skades, og brøytekanter skal merkes med kvister som erstatter merkekoner vinterstid.",
      "Fartøysjef skal vurdere glatthet og rullemotstand før hver flyging. Is kombinert med fuktighet, smeltevann eller regn aksepteres ikke; banen skal da stenges.",
    ],
  },
  {
    code: "LI-08-01",
    group: "DFK",
    revision: "2004-07-23",
    title: "Leder av plassvedlikeholdet",
    description:
      "Ansvar og oppgaver for leder av plassvedlikeholdet ved Hokksund flyplass.",
    href: "https://enhs.no/li-08",
    content: [
      "Flyplassjefen har ansvar for at alle forhold knyttet til vedlikehold av flyplassen blir ivaretatt.",
      "Plassforhold skal inspiseres minst ukentlig, og om sommeren skal gressets lengde følges opp.",
      "Om vinteren skal brøytearbeidet inspiseres i tråd med instruks for brøyting og vintervedlikehold.",
      "Vesentlige endringer i grunnlaget for godkjennelsen meldes til Luftfartstilsynet. Redningsutstyr kontrolleres minst årlig.",
    ],
  },
  {
    code: "LI-09-01",
    group: "DFK",
    revision: "2004-07-23",
    title: "Vedlikehold av bensinanlegg",
    description:
      "Instruks for ettersyn og vedlikehold av flyplassens drivstoffanlegg.",
    href: "https://enhs.no/li-09",
    content: [
      "Flyplassjefen utpeker, i samråd med hovedstyret, ansvarlig person for bensinanlegget.",
      "Ansvarlig person skal ha nødvendig kunnskap om drift av anlegget.",
      "Minst månedlig kontrolleres blant annet tilgang for uvedkommende, anleggets stand, jording, tetthet, vanninnhold, advarselsskilt, bensinnivå, telleverk og loggbok.",
      "Ansvarlig for bensinanlegget håndterer også mottak av last fra bensinleverandør og tilhørende papirer.",
    ],
  },
  {
    code: "LI-19-01",
    group: "DFK",
    revision: "2004-07-22",
    title: "Flyplasskart Hokksund",
    description:
      "Kartgrunnlag for flyplassområdet, baner, hinder og relevante områder.",
    href: "https://enhs.no/wp-content/uploads/2020/05/enhs_med_bakgrunn_t-1.jpg",
  },
  {
    code: "LI-23-01",
    group: "DFK",
    revision: "2024-11-08",
    title: "Fylling av fuel fra kanner og fat",
    description:
      "Instruks for fylling av fuel fra ikke-fast anlegg, kanner og fat.",
    href: "/documents/li-23-01.pdf",
  },
  {
    code: "LI-26-01",
    group: "DFK",
    revision: "2025-06-08",
    title: "Fylling av 98 bensin",
    description: "Instruks for fylling av 98 bensin fra overflateanlegg.",
    href: "/documents/li-26-01.pdf",
  },
  {
    code: "LI-02-03",
    group: "DFK",
    revision: "2018-07-31",
    title: "Motorflyging fra Hokksund",
    description:
      "Lokal instruks for motorflyoperasjoner fra Hokksund flyplass.",
    href: "https://enhs.no/li-02",
    content: [
      "Instruksen gjelder motorflyging fra Hokksund og supplerer generelle bestemmelser. Den gjelder også mikrofly, motorglidere, selvstartende seilfly og tilsvarende når de opereres med motor.",
      "Operatører skal følge påbud fra Drammen Flyklubbs tillitsmenn eller bemyndiget personell. Bruk av ikke-klubbeid materiell skjer på egen risiko.",
      "Ervervsmessig flyvirksomhet krever skriftlig tillatelse fra styret. Parkering/stasjonering krever godkjenning og skal ikke hindre øvrig aktivitet.",
      "Hokksund er stengt for triker, flermotors fly, helikopter, fly over 200 hk og/eller MTOW over 2000 kg, med mulighet for dispensasjon innenfor konsesjonen.",
      "Det skal tas særlig hensyn til støy, seilfly-/slepeaktivitet og sikkerhet i landingsrunden. Overflyging av plassen skal skje minst 2000 ft QFE.",
    ],
  },
  {
    code: "LI-03-01",
    group: "DFK/S",
    revision: "2026-04-29",
    title: "Seilflyging fra ENHS",
    description:
      "Instruks for seilflyaktivitet, organisering og gjennomføring fra Hokksund.",
    href: "/documents/li-03-01.pdf",
  },
  {
    code: "LI-11-02",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Krav til fartøysjef",
    description:
      "Krav til fartøysjef ved bruk av Drammen Flyklubbs seilflymateriell.",
    href: "/documents/li-11-02.pdf",
  },
  {
    code: "LI-12-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Akroflyging i DFK",
    description:
      "Instruks for akroflyging, begrensninger og krav i seilflygruppa.",
    href: "/documents/li-12-01.pdf",
  },
  {
    code: "LI-13-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Ansvarlig seilflyleder",
    description:
      "Instruks for ASL-rollen og ansvar ved organisert seilflyaktivitet.",
    href: "/documents/li-13-01.pdf",
  },
  {
    code: "LI-14-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Bakkesjefer",
    description:
      "Instruks for bakkesjefens oppgaver, sikkerhet og flyt på bakken.",
    href: "/documents/li-14-01.pdf",
  },
  {
    code: "LI-15-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Logger og fartøyjournaler",
    description:
      "Instruks for føring av logger, dokumentasjon og fartøyjournaler.",
    href: "/documents/li-15-01.pdf",
  },
  {
    code: "LI-17-02",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Skadefond DFK/S",
    description: "Statutter for skadefondet i seilflygruppa.",
    href: "/documents/li-17-02.pdf",
  },
  {
    code: "LI-20-01",
    group: "DFK/S",
    revision: "2005-02-25",
    title: "Periodisk ettersyn seilfly",
    description:
      "Instruks for periodisk ettersyn og oppfølging av seilflymateriell.",
    href: "https://enhs.no/li-20",
    content: [
      "Kontroller at timer og starter er korrekt ført og regnet ut, og at eventuelle hold items er kvittert ut.",
      "Kontroller at dokumentperm inneholder luftdyktighetsbevis, vedlikeholdsrapport, vektrapport, forsikringsbevis, registreringsbevis og radiokonsesjon.",
      "Gjennomfør praktisk ettersyn: vask/støvsug ved behov, kontroller lufttrykk, styre-/utløserwire, slepekroker, skader, rortape og eventuelle smørepunkter.",
      "Gi status til flyfadder og sørg for at opplysninger på web-siden oppdateres.",
    ],
  },
  {
    code: "LI-22-01",
    group: "DFK/S",
    revision: "2021-05-19",
    title: "Risikovurdering seilfly",
    description:
      "Risikovurdering av seilflyaktiviteten på Hokksund flyplass / ENHS.",
    href: "/documents/li-22-01.pdf",
  },
  {
    code: "LI-24-01",
    group: "DFK/S",
    revision: "2026-04-30",
    title: "Daglig briefing",
    description:
      "Instruks for gjennomføring av daglig briefing ved seilflyaktivitet.",
    href: "/documents/li-24-01.pdf",
  },
  {
    code: "LI-25-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Bruk av LN-YDS",
    description: "Instruks for bruk av LN-YDS i seilflygruppa.",
    href: "/documents/li-25-01.pdf",
  },
];

export function getInstructionDocumentId(document: InstructionDocument) {
  return document.code.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function getInstructionDocumentById(documentId: string) {
  return instructionDocuments.find(
    (document) => getInstructionDocumentId(document) === documentId,
  );
}

export function getInstructionDocumentFormat(document: InstructionDocument) {
  if (document.content) {
    return "HTML";
  }

  if (document.href.toLowerCase().endsWith(".pdf")) {
    return "PDF";
  }

  return "Bilde";
}

export function InstructionDocumentsTable() {
  return (
    <div className="overflow-hidden rounded-lg border border-black/10 bg-white/70 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-[#13251f] text-white">
            <tr>
              <th className="px-5 py-4 font-semibold">Betegnelse</th>
              <th className="px-5 py-4 font-semibold">Rev.dato</th>
              <th className="px-5 py-4 font-semibold">Dokument</th>
              <th className="px-5 py-4 font-semibold">Beskrivelse</th>
              <th className="px-5 py-4 font-semibold">Lenke</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {instructionDocuments.map((document) => (
              <tr
                key={`${document.code}-${document.title}`}
                className="align-top"
              >
                <td className="px-5 py-4 font-semibold text-[#19201d]">
                  {document.code}
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-[#4f5a54]">
                  {document.revision}
                </td>
                <td className="px-5 py-4 font-medium text-[#19201d]">
                  {document.title}
                </td>
                <td className="px-5 py-4 leading-6 text-[#4f5a54]">
                  {document.description}
                </td>
                <td className="px-5 py-4">
                  {document.content ? (
                    <Link
                      href={`/dokumenter/${getInstructionDocumentId(document)}`}
                      className="inline-flex rounded-full bg-[#13251f] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-[#273a33]"
                    >
                      Se detaljer
                    </Link>
                  ) : (
                    <a
                      href={document.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex rounded-full bg-[#13251f] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-[#273a33]"
                    >
                      Åpne{" "}
                      {getInstructionDocumentFormat(document) === "PDF"
                        ? "PDF"
                        : "dokument"}
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
