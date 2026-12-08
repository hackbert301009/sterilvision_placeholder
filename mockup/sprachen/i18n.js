/* ───────────────────────────────────────────────────────────
   STERILVISION · Sprachen (Mockup)
   Eine Quelle für Launcher und Vorschau. Reihenfolge = Anzeige.
   Texte vor dem Livegang von Muttersprachlern prüfen lassen,
   besonders die Fachbegriffe (AEMP = CSSD, stérilisation centrale,
   central de esterilización, sterilcentral).
   Keine Gedankenstriche als Satzzeichen, geschütztes Leerzeichen
   nur als \u00A0 (die Schrift enthält U+202F nicht).
   ─────────────────────────────────────────────────────────── */
window.SV_LANGS = [
  {
    code: 'de', name: 'Deutsch', dir: 'ltr',
    launcher: {
      rec: 'Browsersprache',
      h1: ['Die AEMP verdient', 'den besten Blick.'],
      line: 'Robotik, Bildgebung und KI für sicher aufbereitete Medizinprodukte. Die Freigabe bleibt beim Menschen.',
      more: 'So wollen wir die AEMP verbessern. Mehr nach der Sprachwahl.',
      teasers: ['Unser Team', 'Was die KI sieht'],
      award: 'Sonderpreis Bundeswettbewerb KI 2026',
      aiSub: 'Die KI schlägt vor, Fachkräfte entscheiden.',
      alts: [
        'Albert Heruth und Jakob Rudolph, das Team hinter SterilVision, auf der Bühne beim Finale des Bundeswettbewerbs Künstliche Intelligenz 2026',
        'Chirurgisches Instrument auf einer Handfläche, zwei markierte Stellen zeigen Rückstände und einen Kratzer, die das Auge leicht übersieht'
      ],
      choose: 'Sprache wählen',
      remember: 'Auswahl auf diesem Gerät merken',
      motion: { pause: 'Video anhalten' },
      status: 'Forschungsprototyp, kein Medizinprodukt.',
      legal: 'Impressum',
      privacy: 'Datenschutz'
    },
    site: {
      nav: ['Startseite', 'Presse', 'Kontakt'],
      h1: ['Die AEMP von morgen.', 'Sicher aufbereitet.'],
      lead: 'Robotik, Kamera und KI unterstützen die Fachkräfte bei der Aufbereitung von Medizinprodukten. <strong>Die Freigabe trifft immer ein Mensch.</strong>',
      film: 'Film ansehen', talk: 'Gespräch vereinbaren',
      language: 'Sprache', allLanguages: 'Alle Sprachen'
    }
  },
  {
    code: 'en', name: 'English', dir: 'ltr',
    launcher: {
      rec: 'Browser language',
      h1: ['The CSSD deserves', 'a sharper eye.'],
      line: 'Robotics, imaging and AI for safely reprocessed medical devices. Release decisions stay with people.',
      more: 'How we want to improve the CSSD. More once you pick a language.',
      teasers: ['Our team', 'What the AI sees'],
      award: 'Special award, German AI competition 2026',
      aiSub: 'The AI suggests, trained staff decide.',
      alts: [
        'Albert Heruth and Jakob Rudolph, the team behind SterilVision, on stage at the final of the German national AI competition 2026',
        'Surgical instrument on a palm, two marked spots show residue and a scratch that the eye easily misses'
      ],
      choose: 'Choose a language',
      remember: 'Remember my choice on this device',
      motion: { pause: 'Pause video' },
      status: 'Research prototype, not a medical device.',
      legal: 'Legal notice',
      privacy: 'Privacy'
    },
    site: {
      nav: ['Home', 'Press', 'Contact'],
      h1: ['The CSSD of tomorrow.', 'Safely reprocessed.'],
      lead: 'Robotics, cameras and AI support the staff who reprocess medical devices. <strong>A person always makes the release decision.</strong>',
      film: 'Watch the film', talk: 'Arrange a call',
      language: 'Language', allLanguages: 'All languages'
    }
  },
  {
    code: 'fr', name: 'Français', dir: 'ltr',
    launcher: {
      rec: 'Langue du navigateur',
      h1: ['La stérilisation', 'mérite un œil neuf.'],
      line: 'Robotique, imagerie et IA pour des dispositifs médicaux retraités en toute sécurité. La libération reste une décision humaine.',
      more: 'Comment nous voulons améliorer la stérilisation. La suite après le choix de la langue.',
      teasers: ['Notre équipe', 'Ce que voit l’IA'],
      award: 'Prix spécial, concours allemand d’IA 2026',
      aiSub: 'L’IA propose, les professionnels décident.',
      alts: [
        'Albert Heruth et Jakob Rudolph, l’équipe de SterilVision, sur scène à la finale du concours fédéral allemand d’IA 2026',
        'Instrument chirurgical sur une paume, deux zones marquées montrent des résidus et une rayure que l’œil manque facilement'
      ],
      choose: 'Choisir une langue',
      remember: 'Mémoriser mon choix sur cet appareil',
      motion: { pause: 'Mettre la vidéo en pause' },
      status: 'Prototype de recherche, pas un dispositif médical.',
      legal: 'Mentions légales',
      privacy: 'Confidentialité'
    },
    site: {
      nav: ['Accueil', 'Presse', 'Contact'],
      h1: ['La stérilisation de demain.', 'Des dispositifs sûrs.'],
      lead: 'Robotique, caméras et IA assistent les équipes qui retraitent les dispositifs médicaux. <strong>La libération reste toujours une décision humaine.</strong>',
      film: 'Voir le film', talk: 'Prendre rendez-vous',
      language: 'Langue', allLanguages: 'Toutes les langues'
    }
  },
  {
    code: 'es', name: 'Español', dir: 'ltr',
    launcher: {
      rec: 'Idioma del navegador',
      h1: ['La esterilización', 'merece otra mirada.'],
      line: 'Robótica, imagen e IA para productos sanitarios reprocesados con seguridad. La liberación la decide siempre una persona.',
      more: 'Así queremos mejorar la esterilización. Más tras elegir el idioma.',
      teasers: ['Nuestro equipo', 'Lo que ve la IA'],
      award: 'Premio especial, concurso alemán de IA 2026',
      aiSub: 'La IA propone, el personal decide.',
      alts: [
        'Albert Heruth y Jakob Rudolph, el equipo de SterilVision, en el escenario de la final del concurso federal alemán de IA 2026',
        'Instrumento quirúrgico sobre una palma, dos zonas marcadas muestran restos y un arañazo que el ojo pasa por alto con facilidad'
      ],
      choose: 'Elegir idioma',
      remember: 'Recordar mi elección en este dispositivo',
      motion: { pause: 'Pausar el vídeo' },
      status: 'Prototipo de investigación, no es un producto sanitario.',
      legal: 'Aviso legal',
      privacy: 'Privacidad'
    },
    site: {
      nav: ['Inicio', 'Prensa', 'Contacto'],
      h1: ['La esterilización del mañana.', 'Instrumental seguro.'],
      lead: 'Robótica, cámaras e IA apoyan al personal que reprocesa los productos sanitarios. <strong>La liberación la decide siempre una persona.</strong>',
      film: 'Ver el vídeo', talk: 'Solicitar una reunión',
      language: 'Idioma', allLanguages: 'Todos los idiomas'
    }
  },
  {
    code: 'da', name: 'Dansk', dir: 'ltr',
    launcher: {
      rec: 'Browsersprog',
      h1: ['Et skarpere blik', 'for sterilcentralen.'],
      line: 'Robotteknik, billeddannelse og AI for sikkert genbehandlet medicinsk udstyr. Et menneske godkender altid.',
      more: 'Sådan vil vi forbedre sterilcentralen. Mere, når du har valgt sprog.',
      teasers: ['Vores team', 'Det, AI’en ser'],
      award: 'Særpris, tysk AI-konkurrence 2026',
      aiSub: 'AI’en foreslår, fagfolk beslutter.',
      alts: [
        'Albert Heruth og Jakob Rudolph, holdet bag SterilVision, på scenen ved finalen i den tyske nationale AI-konkurrence 2026',
        'Kirurgisk instrument i en håndflade, to markerede steder viser rester og en ridse, som øjet let overser'
      ],
      choose: 'Vælg sprog',
      remember: 'Husk mit valg på denne enhed',
      motion: { pause: 'Sæt video på pause' },
      status: 'Forskningsprototype, ikke medicinsk udstyr.',
      legal: 'Juridisk information',
      privacy: 'Privatlivspolitik'
    },
    site: {
      nav: ['Forside', 'Presse', 'Kontakt'],
      h1: ['Fremtidens sterilcentral.', 'Sikkert genbehandlet.'],
      lead: 'Robotteknik, kameraer og AI støtter personalet, der genbehandler medicinsk udstyr. <strong>Et menneske godkender altid.</strong>',
      film: 'Se filmen', talk: 'Book en samtale',
      language: 'Sprog', allLanguages: 'Alle sprog'
    }
  }
];

window.SV_STORE_KEY = 'sv-lang';

/* Erste Browsersprache, die wir anbieten; sonst Englisch (entspricht x-default) */
window.svDetectLang = function () {
  const offered = window.SV_LANGS.map(l => l.code);
  const prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  for (const p of prefs) {
    const base = String(p).toLowerCase().split('-')[0];
    if (offered.includes(base)) return base;
  }
  return 'en';
};

/* localStorage kann gesperrt sein (Privatmodus, Richtlinien): nie werfen */
window.svStore = {
  get() { try { return localStorage.getItem(window.SV_STORE_KEY); } catch { return null; } },
  set(v) { try { localStorage.setItem(window.SV_STORE_KEY, v); } catch {} },
  clear() { try { localStorage.removeItem(window.SV_STORE_KEY); } catch {} }
};
