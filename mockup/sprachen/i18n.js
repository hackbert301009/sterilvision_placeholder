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
      chapters: ['Greifen', 'Prüfen', 'KI-Befund', 'Team', 'Im Fernsehen'],
      scenesLabel: 'Szenen',
      scenes: [
        ['Der Roboter greift das Instrument aus dem Siebkorb.', 'Aufnahme aus unserem Prototyp'],
        ['Unter dem Kameraring wird das Instrument geprüft.', 'Aufnahme aus unserem Prototyp'],
        ['Die KI markiert, was das Auge leicht übersieht.', 'Die KI schlägt vor, Fachkräfte entscheiden.'],
        ['Albert Heruth und Jakob Rudolph', 'Sonderpreis Bundeswettbewerb KI 2026'],
        ['Im NDR Schleswig-Holstein Magazin', '27.11.2026']
      ],
      choose: 'Sprache wählen',
      remember: 'Auswahl auf diesem Gerät merken',
      motion: { pause: 'Video anhalten', scenes: 'Animation anhalten' },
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
      chapters: ['Pick', 'Inspect', 'AI finding', 'Team', 'On TV'],
      scenesLabel: 'Scenes',
      scenes: [
        ['The robot picks the instrument from the tray.', 'Footage from our prototype'],
        ['The instrument is inspected under the camera ring.', 'Footage from our prototype'],
        ['The AI marks what the eye easily misses.', 'The AI suggests, trained staff decide.'],
        ['Albert Heruth and Jakob Rudolph', 'Special award, German AI competition 2026'],
        ['On NDR’s Schleswig-Holstein Magazin', '27 November 2026']
      ],
      choose: 'Choose a language',
      remember: 'Remember my choice on this device',
      motion: { pause: 'Pause video', scenes: 'Pause animation' },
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
      chapters: ['Saisir', 'Contrôler', 'Analyse IA', 'Équipe', 'À la télé'],
      scenesLabel: 'Scènes',
      scenes: [
        ['Le robot saisit l’instrument dans le panier.', 'Images de notre prototype'],
        ['L’instrument est contrôlé sous l’anneau de caméra.', 'Images de notre prototype'],
        ['L’IA signale ce que l’œil manque facilement.', 'L’IA propose, les professionnels décident.'],
        ['Albert Heruth et Jakob Rudolph', 'Prix spécial, concours allemand d’IA 2026'],
        ['Dans le Schleswig-Holstein Magazin du NDR', '27 novembre 2026']
      ],
      choose: 'Choisir une langue',
      remember: 'Mémoriser mon choix sur cet appareil',
      motion: { pause: 'Mettre la vidéo en pause', scenes: 'Mettre l’animation en pause' },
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
      chapters: ['Tomar', 'Inspeccionar', 'Hallazgo IA', 'Equipo', 'En TV'],
      scenesLabel: 'Escenas',
      scenes: [
        ['El robot toma el instrumento de la cesta.', 'Imágenes de nuestro prototipo'],
        ['El instrumento se inspecciona bajo el anillo de la cámara.', 'Imágenes de nuestro prototipo'],
        ['La IA marca lo que el ojo pasa por alto.', 'La IA propone, el personal decide.'],
        ['Albert Heruth y Jakob Rudolph', 'Premio especial, concurso alemán de IA 2026'],
        ['En el Schleswig-Holstein Magazin de NDR', '27 de noviembre de 2026']
      ],
      choose: 'Elegir idioma',
      remember: 'Recordar mi elección en este dispositivo',
      motion: { pause: 'Pausar el vídeo', scenes: 'Pausar la animación' },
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
      chapters: ['Gribe', 'Kontrollere', 'AI-fund', 'Team', 'I tv'],
      scenesLabel: 'Scener',
      scenes: [
        ['Robotten tager instrumentet fra kurven.', 'Optagelse fra vores prototype'],
        ['Instrumentet kontrolleres under kameraringen.', 'Optagelse fra vores prototype'],
        ['AI’en markerer det, øjet let overser.', 'AI’en foreslår, fagfolk beslutter.'],
        ['Albert Heruth og Jakob Rudolph', 'Særpris, tysk AI-konkurrence 2026'],
        ['I NDR’s Schleswig-Holstein Magazin', '27. november 2026']
      ],
      choose: 'Vælg sprog',
      remember: 'Husk mit valg på denne enhed',
      motion: { pause: 'Sæt video på pause', scenes: 'Sæt animation på pause' },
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
