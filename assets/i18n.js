/* Local language support. Source content and application keys remain in English. */
(() => {
  'use strict';
  const normalise = value => String(value).replace(/\s+/g, ' ').trim();
  const languages = ['en', 'fr', 'de', 'es'];
  const locales = {en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES'};
  const storageKey = 'linkhub-language';
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const dictionary = window.LinkHubTranslations || {es: {}, fr: {}, de: {}};
  const renderedSources = new Map();
  for (const locale of ['es','fr','de']) for (const [source, translated] of Object.entries(dictionary[locale] || {})) {
    if (source !== translated && !renderedSources.has(normalise(translated))) renderedSources.set(normalise(translated), source);
  }
  let language = 'en';
  try { const saved = localStorage.getItem(storageKey); if (languages.includes(saved)) language = saved; } catch (_) {}
  try {
    const requested = new URL(window.location.href).searchParams.get('lang');
    if (languages.includes(requested)) {language = requested; try {localStorage.setItem(storageKey, requested);} catch (_) {}}
  } catch (_) {}
  const skipSelector = 'script,style,code,pre,textarea,[contenteditable]:not([contenteditable="false"]),[data-no-translate],.learn-user-message,#draftText,#contactMessage';
  const attributeSkipSelector = 'script,style,code,pre,[contenteditable]:not([contenteditable="false"]),[data-no-translate],.learn-user-message,#draftText';
  let observer, scheduled = false, refreshing = false;
  function interpolate(text, vars) {
    return String(text).replace(/\{([\w]+)\}/g, (all, key) => vars && Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : all);
  }
  function normalisePrompt(input) {
    const text = String(input).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const aliases = [
      ['scarcity opportunity cost', ['escasez','rarete','knappheit','opportunitatskosten','coste de oportunidad','costo de oportunidad','cout d’opportunite',"cout d'opportunite"]],
      ['human capital externality', ['humankapital','externer effekt','externe effekte','capital humano','capital humain','externalidad','externalite']],
      ['percentage discount', ['prozent','rabatt','porcentaje','por ciento','pourcentage','pour cent','descuento','reduction']],
      ['median average statistic', ['mittelwert','durchschnitt','median','statistik','media','mediana','mediane','moyenne','estadistica','statistique','correlacion','correlation']],
      ['profit revenue fixed cost', ['gewinn','umsatz','fixkosten','variable kosten','beneficio','benefice','ingresos','chiffre d’affaires',"chiffre d'affaires",'costes fijos','couts fixes']],
      ['pilot value proposition', ['pilotprojekt','kundenbedarf','nutzenversprechen','piloto','pilote','propuesta de valor','proposition de valeur','necesidad empresarial']],
      ['argument counterargument', ['gegenargument','behauptung','argumento','argumentation','contraargumento','contre-argument']],
      ['source evidence', ['quelle','schlagzeile','zusammenfassung','belege','fuente','titular','resumen','pruebas','preuves','resume']],
      ['algorithm selection iteration', ['algorithmus','schleife','auswahl','wiederholung','algoritmo','algorithme','iteracion','iteration','bucle','boucle','seleccion']],
      ['storage privacy', ['datenschutz','speicher','personliche daten','almacenamiento','stockage','privacidad','confidentialite','datos personales','donnees personnelles']],
      ['cell membrane', ['zelle','zellmembran','wurzelhaar','celula','cellule','membrana','membrane','cloroplasto','chloroplaste','pelo radical','poil absorbant']],
      ['ecosystem food web', ['okosystem','nahrungsnetz','nahrungskette','ecosistema','ecosysteme','cadena alimentaria','chaine alimentaire','red alimentaria','reseau alimentaire']],
      ['plan schedule', ['zeitplan','stundenplan','lernroutine','horario','calendario','planificar','organizar','planning','emploi du temps','routine']],
      ['example', ['beispiel','ejemplo','exemple']],
      ['practice quiz', ['uben','ubung','prufen','practicar','practica','ejercicio','exercice','exercer','entrainer','cuestionario']],
      ['explain simple', ['erklare','erklaren','einfach','hilf','helfen','was ist','explica','explicame','explique','sencillo','sencilla','simplement','ayuda','aide','que es','qu’est-ce',"qu'est-ce"]]
    ];
    return text + ' ' + aliases.filter(([, words]) => words.some(word => text.includes(word))).map(([english]) => english).join(' ');
  }
  function lookup(input) {
    const text = normalise(input);
    if (language === 'en' || !text) return text;
    const table = dictionary[language] || {};
    if (Object.prototype.hasOwnProperty.call(table, text)) return table[text];
    const patterns = window.LinkHubTranslationPatterns || [];
    for (const item of patterns) {
      const match = text.match(new RegExp(item.pattern));
      if (match) return String(item[language] || text).replace(/\$(\d+)/g, (_, i) => {
        const value = match[Number(i)] || '';
        return item.translateCaptures ? lookup(value) : value;
      });
    }
    if (text.includes('; ')) {
      const parts = text.split('; '), translated = parts.map(lookup);
      if (translated.some((part, index) => part !== parts[index])) return translated.join('; ');
    }
    // Generated helper answers combine complete, independently translated sentences.
    const sentences = text.match(/[^.!?]+[.!?]+(?:[”’"])?|[^.!?]+$/g);
    if (sentences && sentences.length > 1) {
      let changed = false;
      const result = sentences.map(sentence => {
        const key = normalise(sentence);
        if (Object.prototype.hasOwnProperty.call(table, key)) { changed = true; return table[key]; }
        return key;
      });
      if (changed) return result.join(' ');
    }
    return text;
  }
  function translateText(node) {
    if (!node.parentElement || node.parentElement.closest(skipSelector) || !node.data.trim()) return;
    let record = originals.get(node);
    if (!record || (node.data !== record.rendered && node.data !== record.source)) {
      const source = renderedSources.get(normalise(node.data));
      record = {source: source ? (node.data.match(/^\s*/) || [''])[0] + source + (node.data.match(/\s*$/) || [''])[0] : node.data, rendered: node.data};
    }
    const source = record.source;
    const body = lookup(source);
    const lead = (source.match(/^\s*/) || [''])[0];
    const tail = (source.match(/\s*$/) || [''])[0];
    const result = language === 'en' ? source : lead + body + tail;
    record.rendered = result;
    originals.set(node, record);
    if (node.data !== result) node.data = result;
  }
  function translateElement(element) {
    if (element.closest(attributeSkipSelector)) return;
    // Unvalued options otherwise change .value when their visible text changes.
    if (element.tagName === 'OPTION' && !element.hasAttribute('value')) element.value = element.textContent;
    let records = attributes.get(element);
    if (!records) {records = {}; attributes.set(element, records);}
    for (const key of ['aria-label', 'title', 'placeholder', 'alt']) {
      if (!element.hasAttribute(key)) continue;
      const current = element.getAttribute(key);
      let record = records[key];
      if (!record || (current !== record.rendered && current !== record.source)) record = {source: renderedSources.get(normalise(current)) || current, rendered: current};
      const result = language === 'en' ? record.source : lookup(record.source);
      record.rendered = result; records[key] = record;
      if (result !== current) element.setAttribute(key, result);
    }
    if (element.tagName === 'INPUT' && ['button','submit','reset'].includes(element.type)) {
      const current = element.value;
      let record = records.displayValue;
      if (!record || (current !== record.rendered && current !== record.source)) record = {source: renderedSources.get(normalise(current)) || current, rendered: current};
      record.rendered = language === 'en' ? record.source : lookup(record.source); records.displayValue = record;
      if (current !== record.rendered) element.value = record.rendered;
    }
  }
  const observation = {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label','title','placeholder','alt']};
  function refresh(root = document.documentElement) {
    if (!root || refreshing) return;
    refreshing = true;
    if (observer) observer.disconnect();
    try {
      if (root.nodeType === Node.TEXT_NODE) translateText(root);
      else {
        if (root.nodeType === Node.ELEMENT_NODE) translateElement(root);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        let current;
        while ((current = walker.nextNode())) {
          if (current.nodeType === Node.ELEMENT_NODE) translateElement(current);
          else translateText(current);
        }
      }
      document.documentElement.lang = language;
      document.documentElement.dataset.language = language;
      const select = document.getElementById('linkhubLanguage');
      if (select && select.value !== language) select.value = language;
    } finally {refreshing = false; if (observer) observer.observe(document.documentElement, observation);}
  }
  function setLanguage(next, persist = true) {
    if (!languages.includes(next)) return;
    language = next;
    if (persist) {try {localStorage.setItem(storageKey, next);} catch (_) {}}
    try {const address = new URL(window.location.href); address.searchParams.set('lang', next); window.history.replaceState(window.history.state, '', address.href);} catch (_) {}
    refresh();
    const detail = {language, locale: locales[language]};
    for (const name of ['linkhub:language','linkhub:languagechange']) document.dispatchEvent(new CustomEvent(name, {bubbles: true, detail}));
  }
  window.LinkHubI18n = {
    t: (english, vars) => {
      const result = interpolate(lookup(english), vars), source = interpolate(english, vars);
      if (result !== source) renderedSources.set(normalise(result), source);
      return result;
    }, refresh, setLanguage, normalisePrompt, normalizePrompt: normalisePrompt,
    get language() {return language;}, get locale() {return locales[language];},
    add: entries => {
      for (const locale of ['es','fr','de']) {
        Object.assign(dictionary[locale], entries[locale] || {});
        for (const [source, translated] of Object.entries(entries[locale] || {})) if (source !== translated) renderedSources.set(normalise(translated), source);
      }
      refresh();
    },
    source: node => (originals.get(node) || {}).source || node.textContent
  };
  const target = document.querySelector('.announcement .container') || document.querySelector('header') || document.body;
  if (!document.getElementById('linkhubLanguage')) {
    const wrapper = document.createElement('label');wrapper.className = 'language-control';wrapper.setAttribute('data-no-translate','');
    const label = document.createElement('span');label.className = 'sr-only';label.textContent = 'Language / Langue / Sprache / Idioma';
    const select = document.createElement('select');select.id = 'linkhubLanguage';select.setAttribute('aria-label','Language / Langue / Sprache / Idioma');
    [['en','English'],['fr','Français'],['de','Deutsch'],['es','Español']].forEach(([value,text]) => {const option = document.createElement('option');option.value = value;option.textContent = text;select.append(option);});
    select.value = language;select.addEventListener('change', () => setLanguage(select.value));wrapper.append(label,select);target.append(wrapper);
  }
  // Carry the choice between local files even in browsers that isolate file:// storage.
  document.addEventListener('click', event => {
    const anchor = event.target.closest && event.target.closest('a[href]');
    if (!anchor || anchor.hasAttribute('download')) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    try {
      const current = new URL(window.location.href), destination = new URL(href, current);
      let sameSite = destination.protocol === current.protocol && destination.origin === current.origin;
      try {sameSite ||= destination.origin === new URL(window.LINKHUB_CONFIG.connectedUrl).origin;} catch (_) {}
      if (!/\.html$/i.test(destination.pathname) || !sameSite) return;
      destination.searchParams.set('lang', language);
      anchor.href = destination.href;
    } catch (_) {}
  }, true);
  observer = new MutationObserver(() => {
    if (scheduled || refreshing) return;
    scheduled = true;
    queueMicrotask(() => {scheduled = false;refresh();});
  });
  refresh();
})();
