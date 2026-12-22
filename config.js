/* =====================================================================
   config.js – den eneste filen du trenger å redigere
   ---------------------------------------------------------------------
   Rutenett: 15 kolonner × 10 rader.
     x = kolonne, 1–15, telt fra venstre
     y = rad,     1–10, telt ovenfra
   Hver luke har:
     start – hvor fotsporene begynner
     via   – valgfritt: mellompunkter i rekkefølge, f.eks. midt i en døråpning,
             så sporene ikke går gjennom vegger. Kan sløyfes helt.
     slutt – gjemmestedet
     rebus – valgfritt: spørsmålet som vises før kartet åpnes
     svar  – svaralternativene til rebusen. Det FØRSTE er riktig;
             appen stokker rekkefølgen hver gang. Uten rebus går luken
             rett til kartet.
   Slå på rutenettet i testmodus og trykk på kartet for å lese av koordinater.
   Tekst etter // er notater til deg og vises aldri i appen.
   Kommaet etter hver } skal stå der, også etter den siste.
   ===================================================================== */
var KONFIG = {

  rutenett: { kolonner: 15, rader: 10 },

  dager: [

    // ── Luke 1 ──
    {
      dag: 1,
      start: { x: 15, y: 7 },
      via:   [ { x: 14, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 4 }, { x: 4, y: 4 } ],
      slutt: { x: 3, y: 3 },
      rebus: "Hvilken frukt må kiles for å komme inn på kjøkkenet?",
      svar:  [ "Pære", "Eple", "Dragefrukt" ],
    },

    // ── Luke 2 ──
    {
      dag: 2,
      start: { x: 15, y: 7 },
      via:   [ { x: 14, y: 6 }, { x: 7, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 5, y: 6 } ],
      slutt: { x: 6, y: 7 },
      rebus: "Hva drikker Abraxan-hestene til Beauxbatons magiakademi?",
      svar:  [ "Single malt whiskey", "Guiness", "Oak barreled Whiskey" ],
    },

    // ── Luke 3 ──
    {
      dag: 3,
      start: { x: 15, y: 7 },
      via:   [ { x: 14, y: 6 }, { x: 6, y: 6 } ],
      slutt: { x: 6, y: 3 },
      rebus: "Hva er adressen i Søndre Syting?",
      svar:  [ "Hekkveien 4", "Privatveien 4", "Pivotveien 4" ],
    },

    // ── Luke 4 ──
    {
      dag: 4,
      start: { x: 15, y: 7 },
      via:   [ { x: 14, y: 9 }, { x: 13, y: 9 }, { x: 12, y: 8 } ],
      slutt: { x: 9, y: 6 },
      rebus: "Hvem er Harry’s undercover 'barnevakt'?",
      svar:  [ "Fru Figg", "Fru Hansen", "Fru Arabella" ],
    },

    // ── Luke 5 ──
    {
      dag: 5,
      start: { x: 3, y: 8 },
      via:   [ { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 7, y: 4 } ],
      slutt: { x: 10, y: 4 },
      rebus: "Hva er Hermines Patronus?",
      svar:  [ "Oter", "Ilder", "Bever" ],
    },

    // ── Luke 6 ──
    {
      dag: 6,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 9, y: 6 }, { x: 9, y: 7 } ],
      slutt: { x: 8, y: 7 },
      rebus: "Hvilken dato ble Fred (eldst) og Frank født?",
      svar:  [ "1. april", "31. juli", "24. desember" ],
    },

    // ── Luke 7 ──
    {
      dag: 7,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 9, y: 6 }, { x: 9, y: 7 }, { x: 11, y: 7 } ],
      slutt: { x: 11, y: 6 },
      rebus: "På hvilken side står det om varulver?",
      svar:  [ "S. 394", "S. 392", "S. 390" ],
    },

    // ── Luke 8 ──
    {
      dag: 8,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 14, y: 6 } ],
      slutt: { x: 14, y: 3 },
      rebus: "Hvilken annen kjent trollmann som kjempet for de gode har et maleri på Humlesnurrs kontor i film nr 2?",
      svar:  [ "Gandalf", "Trollmannen fra Oz", "Merlin" ],
    },

    // ── Luke 9 ──
    {
      dag: 9,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 4, y: 4 } ],
      slutt: { x: 2, y: 4 },
      rebus: "Hva var ifølge JKR den tredje lukten Hermine luktet av Amorosia? “Nyklipt gress, nytt pergament og ..”",
      svar:  [ "Ronnys hår", "Skeivskank", "Krumms aftershavet" ],
    },

    // ── Luke 10 ──
    {
      dag: 10,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 6, y: 6 } ],
      slutt: { x: 6, y: 3 },
      rebus: "Hva heter tidsskriftet til familien Lunekjær?",
      svar:  [ "Kleggen", "Myggen", "Vepsen" ],
    },

    // ── Luke 11 ──
    {
      dag: 11,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 6, y: 5 }, { x: 7, y: 6 } ],
      slutt: { x: 6, y: 7 },
      rebus: "Hvor mange søsken er det i familien Wiltersen?",
      svar:  [ "7", "6", "5" ],
    },

    // ── Luke 12 ──
    {
      dag: 12,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 6, y: 4 }, { x: 8, y: 4 } ],
      slutt: { x: 8, y: 2 },
      rebus: "Hvem er den eldste av brødrene til Gulla?",
      svar:  [ "Rolf-Arthur", "Kalle", "Perry" ],
    },

    // ── Luke 13 ──
    {
      dag: 13,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 6, y: 4 }, { x: 10, y: 4 } ],
      slutt: { x: 10, y: 2 },
      rebus: "Hvilket yrke har foreldrene til Hermine?",
      svar:  [ "Tannleger", "Leger", "Veterinærer" ],
    },

    // ── Luke 14 ──
    {
      dag: 14,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 14, y: 6 } ],
      slutt: { x: 14, y: 3 },
      rebus: "Hvor mange poeng får man for å fange gullsnoppen?",
      svar:  [ "150", "100", "10" ],
    },

    // ── Luke 15 ──
    {
      dag: 15,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 14, y: 6 }, { x: 15, y: 7 }, { x: 13, y: 9 }, { x: 10, y: 6 }, { x: 4, y: 6 } ],
      slutt: { x: 4, y: 7 },
      rebus: "Hva er maskotten til Håsblås?",
      svar:  [ "Grevling", "Kråke", "Ørn" ],
    },

    // ── Luke 16 ──
    {
      dag: 16,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 } ],
      slutt: { x: 11, y: 6 },
      rebus: "Hva heter ballen man scorer mål med i rumpeldunk?",
      svar:  [ "Sluffen", "Skuffen", "Guffen" ],
    },

    // ── Luke 17 ──
    {
      dag: 17,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 } ],
      slutt: { x: 12, y: 6 },
      rebus: "Hvilken av disse julegavene fikk Harry først?",
      svar:  [ "En halvpundsmynt fra Dumlingene", "Boken Kanoner i Flukt fra Ronny", "Sirupsnugater fra Gygrid" ],
    },

    // ── Luke 18 ──
    {
      dag: 18,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 4 } ],
      slutt: { x: 3, y: 3 },
      rebus: "Hvor bodde søsteren til Petunya sammen med mannen frem til de gikk bort?",
      svar:  [ "Gudriksdal", "Magnoliakroken", "Søndre Syting" ],
    },

    // ── Luke 19 ──
    {
      dag: 19,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 5, y: 6 }, { x: 7, y: 4 }, { x: 10, y: 4 }, { x: 10, y: 3 }, { x: 10, y: 4 }, { x: 13, y: 4 } ],
      slutt: { x: 13, y: 2 },
      rebus: "Hva heter broren til Albus Humlesnurr?",
      svar:  [ "Abriam", "Ambrosius", "Aurelius" ],
    },

    // ── Luke 20 ──
    {
      dag: 20,
      start: { x: 3, y: 8 },
      via:   [ { x: 3, y: 7 }, { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 6 }, { x: 3, y: 7 } ],
      slutt: { x: 4, y: 7 },
      rebus: "Hva heter Leketøykjeden som Fred og Frank starter?",
      svar:  [ "Wiltersens Wærste", "Fred & Franks Fabelaktige Funn", "Wiltersens Ville Verden" ],
    },

    // ── Luke 21 ──
    {
      dag: 21,
      start: { x: 7, y: 9 },
      via:   [ { x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 } ],
      slutt: { x: 2, y: 8 },
    },

    // ── Luke 22 ──
    {
      dag: 22,
      start: { x: 7, y: 9 },
      via:   [ { x: 7, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 5 }, { x: 3, y: 5 } ],
      slutt: { x: 2, y: 2 },
    },

    // ── Luke 23 ──
    {
      dag: 23,
      start: { x: 7, y: 9 },
      via:   [ { x: 7, y: 5 }, { x: 9, y: 5 }, { x: 13, y: 4 } ],
      slutt: { x: 13, y: 2 },
    },

    // ── Luke 24 ── (testkopi: se kapittel 13 i spesifikasjonen)
    {
      dag: 24,
      // Fotsporene går fra startrommet til inngangsdøren, som er tegnet som en murvegg
      start: { x: 3, y: 7 },
      via:   [ { x: 4, y: 6 }, { x: 6, y: 7 } ],
      slutt: { x: 6.25, y: 8 },
      // Sporene som sender henne til det første hintet, på vinduet i Astronomitårnet mot Sovesalen
      hint: {
        start: { x: 3, y: 7 },
        via:   [ { x: 4, y: 6 }, { x: 7, y: 6.5 }, { x: 12, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }, { x: 14, y: 3 } ],
        slutt: { x: 13, y: 3 },
      },
      // Kjellerkartet (eget bilde, samme rutenett): fra ytterdøra ned til hvelvet
      kjeller: {
        start: { x: 6, y: 5 },
        via:   [ { x: 3, y: 5 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 5, y: 2 }, { x: 5, y: 4 }, { x: 7, y: 4 }, { x: 10, y: 4 }, { x: 10, y: 9 } ],
        slutt: { x: 11, y: 9 },   // foran døra til hvelvet
      },
      // Sporene fra hintet tilbake til medaljongen ved 3,7
      medaljong: {
        start: { x: 13, y: 3 },
        via:   [ { x: 14, y: 3 }, { x: 14, y: 5 }, { x: 14, y: 6 }, { x: 12, y: 6 }, { x: 7, y: 6.5 }, { x: 4, y: 6 } ],
        slutt: { x: 3, y: 7 },
      },
      // Fire spørsmål på rad: alle må besvares riktig før kartet åpnes
      rebuser: [
        { rebus: "Hvem gikk Nilus Langballe på julefesten med?",
          svar:  [ "Gulla Wiltersen", "Lulla Lunekjær", "Katti Bull" ] },
        { rebus: "Første juledag i femte skoleår besøker de Arthur Wiltersen på St. Mungos. Hvilken tidligere lærer treffer de på den lukkede avdelingen?",
          svar:  [ "Gyldeprinz Gulmedal", "Professor Pirrevimp", "Remus Lupus" ] },
        { rebus: "Første juledag i sjette bok dukker Perry opp sammen med Rufus Grimst. Hva får han kastet på seg før han går?",
          svar:  [ "Pastinakkmos", "Rosenkål", "Julepudding" ] },
        { rebus: "Humlesnurr sier til Harry at han ser seg selv holde et par tykke ullsokker i Speilet Mørd. Hva har J.K. Rowling sagt at han egentlig så?",
          svar:  [ "Familien sin, levende, hel og forsonet", "Seg selv sammen med Gellert Grindelwald", "Fyrst Voldemort beseiret for godt" ] },
      ],
    },

  ],
};
