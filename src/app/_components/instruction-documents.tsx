import Link from "next/link";

export const instructionDocuments = [
  {
    code: "Konsesjon",
    group: "LT",
    revision: "2018-07-16",
    title: "Konsesjonsvilkår Hokksund flyplass",
    description: "Formelle konsesjonsvilkår for drift av Hokksund flyplass.",
    href: "https://enhs.no/wp-content/uploads/2020/05/konsesjon-ENHS-2018.pdf",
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
      "Flyplassen drives av Drammen Flyklubb, og all virksomhet på eller ved flyplassen er underlagt klubbens bestemmelser.",
      "Besøkende fly må innhente PPR før landing. Alle brukere skal kjenne lokale prosedyrer, instrukser og innflygingskart.",
      "Flyplassen kan brukes i dagslys. Normal åpningstid er hverdager 08-20, lørdag 10-18 og søn-/helligdager 12-18, med særregler for enkelte avganger og landinger.",
      "Flyplassen er stengt 1. juledag, 17. mai og første søndag i mai, juni, juli og august.",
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
      "Fartøysjef skal avklare om plassen har vært brukt samme dag før avgang. Hvis ikke, skal plassforhold inspiseres.",
      "Kontroller at stripe/rullebane er fri for hindringer og har tilfredsstillende bæreevne, friksjon og rullemotstand.",
      "Avvik som ikke kan utbedres straks meldes til flyplassjef eller stedfortreder.",
      "Kontroller redningsutstyr, at uvedkommende ikke oppholder seg på området, og vinterstid antall uttrekkingsmuligheter for seilfly.",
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
      "Publikum og ikke-flykyndige besøkende skal holdes adskilt fra flyoperative områder.",
      "Kun flykyndig personell kan bevege seg innenfor gjerdet, på stripe, oppstillingsplass og ved hangarer; andre må følges av flykyndig person.",
      "Adgangsrestriksjoner markeres med skilt ved porter og klubbhus, innkjøring-forbudt-skilt og fysisk sperring ved flyging.",
      "Røyking og bruk av ild er forbudt på oppstillingsplass for fly og innen 20 meter fra fly og tankingsanlegg.",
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
    href: "https://enhs.no/wp-content/uploads/2024/11/L1-23-01-Instruks-for-fylling-av-fra-ikkefastanlegg.pdf",
  },
  {
    code: "LI-26-01",
    group: "DFK",
    revision: "2025-06-08",
    title: "Fylling av 98 bensin",
    description: "Instruks for fylling av 98 bensin fra overflateanlegg.",
    href: "https://enhs.no/wp-content/uploads/2025/06/LI26-1_Instruks-fylling-av-98-bensin-fra-overflateanlegg.pdf",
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
    href: "https://enhs.no/wp-content/uploads/2026/04/LI-03-01-Instruks-for-seilflyging-fra-Hokksund-flyplass-3.pdf",
  },
  {
    code: "LI-11-02",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Krav til fartøysjef",
    description:
      "Krav til fartøysjef ved bruk av Drammen Flyklubbs seilflymateriell.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-11-02-Krav-til-fartoysjef-ved-bruk-av-DFK_s-seilflymateriell.pdf",
  },
  {
    code: "LI-12-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Akroflyging i DFK",
    description:
      "Instruks for akroflyging, begrensninger og krav i seilflygruppa.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-12-01-Instruks-for-akroflygning-i-DFK.pdf",
  },
  {
    code: "LI-13-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Ansvarlig seilflyleder",
    description:
      "Instruks for ASL-rollen og ansvar ved organisert seilflyaktivitet.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-13-01-Instruks-for-ansvarlig-seilflyleder-ASL.pdf",
  },
  {
    code: "LI-14-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Bakkesjefer",
    description:
      "Instruks for bakkesjefens oppgaver, sikkerhet og flyt på bakken.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-14-01-Instruks-Bakkesjef-DFK.pdf",
  },
  {
    code: "LI-15-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Logger og fartøyjournaler",
    description:
      "Instruks for føring av logger, dokumentasjon og fartøyjournaler.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-15-01-Instruks-for-foring-av-logger-og-fartoyjournaler.pdf",
  },
  {
    code: "LI-17-02",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Skadefond DFK/S",
    description: "Statutter for skadefondet i seilflygruppa.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-17-02-Statutter-for-skadefond-i-DFK_S.pdf",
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
    href: "https://enhs.no/wp-content/uploads/2022/06/LI-22-01_risikovurdering_av_seilflyaktiviteten_pa_hokksund_flyplass_enhs_19052021.pdf",
  },
  {
    code: "LI-24-01",
    group: "DFK/S",
    revision: "2026-04-30",
    title: "Daglig briefing",
    description:
      "Instruks for gjennomføring av daglig briefing ved seilflyaktivitet.",
    href: "https://enhs.no/wp-content/uploads/2026/05/LI-24-01-Instruks-for-gjennomforing-av-daglig-briefing.pdf",
  },
  {
    code: "LI-25-01",
    group: "DFK/S",
    revision: "2025-04-25",
    title: "Bruk av LN-YDS",
    description: "Instruks for bruk av LN-YDS i seilflygruppa.",
    href: "https://enhs.no/wp-content/uploads/2025/04/LI-25-01-Instruks-for-bruk-av-LN-YDS.pdf",
  },
];

export type InstructionDocument = (typeof instructionDocuments)[number];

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
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead className="bg-[#13251f] text-white">
            <tr>
              <th className="px-5 py-4 font-semibold">Betegnelse</th>
              <th className="px-5 py-4 font-semibold">Grp</th>
              <th className="px-5 py-4 font-semibold">Rev.dato</th>
              <th className="px-5 py-4 font-semibold">Format</th>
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
                <td className="px-5 py-4 text-[#4f5a54]">{document.group}</td>
                <td className="px-5 py-4 whitespace-nowrap text-[#4f5a54]">
                  {document.revision}
                </td>
                <td className="px-5 py-4 text-[#4f5a54]">
                  {getInstructionDocumentFormat(document)}
                </td>
                <td className="px-5 py-4 font-medium text-[#19201d]">
                  {document.title}
                </td>
                <td className="px-5 py-4 leading-6 text-[#4f5a54]">
                  {document.description}
                </td>
                <td className="px-5 py-4">
                  <Link
                    href={`/dokumenter/${getInstructionDocumentId(document)}`}
                    className="inline-flex rounded-full bg-[#13251f] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-[#273a33]"
                  >
                    Se detaljer
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
