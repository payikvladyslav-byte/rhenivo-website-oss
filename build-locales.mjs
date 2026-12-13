import { readFile, writeFile } from 'node:fs/promises';

const locales = [
  { code: 'de', lang: 'de-CH', name: 'Deutsch', label: 'Sprache wählen' },
  { code: 'en', lang: 'en', name: 'English', label: 'Choose language' },
  { code: 'fr', lang: 'fr', name: 'Français', label: 'Choisir la langue' },
  { code: 'es', lang: 'es', name: 'Español', label: 'Elegir idioma' },
  { code: 'it', lang: 'it', name: 'Italiano', label: 'Scegli la lingua' },
];
const pages = ['index', 'datenschutz'];
const heroTerms = {
  en: ['online presence', 'focus'],
  fr: ['image en ligne', 'premier plan'],
  es: ['imagen digital', 'centro'],
  it: ['immagine online', 'primo piano'],
};
const publicFile = (name) => new URL(`public/${name}`, import.meta.url);
const filename = (page, code) => `${page}${code === 'de' ? '' : `-${code}`}.html`;
const strings = new Map();
const catalogue = await readFile(new URL('translations.txt', import.meta.url), 'utf8');

for (const line of catalogue.split(/\r?\n/)) {
  if (!line || line.startsWith('#')) continue;
  const [source, ...variants] = line.split('|');
  if (variants.length !== 4 || variants.some(value => !value) || strings.has(source)) {
    throw new Error(`Invalid translation row: ${source}`);
  }
  strings.set(source, variants);
}

// Brand, source title, numbers and contact address are shared across locales.
const shared = /^(?:Rhenivo(?: \/ 01)?|0[1-3]|62&nbsp;%|\.|info@rhenivo\.com|BrightLocal, Local Business Discovery &amp; Trust Report 2023)$/;
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Keep JSON-LD out of the HTML text translator. The same site publishes
// distinct pages, each identified by its own canonical URL.
const seoLabels = {
  "de": {
    "country": "Schweiz",
    "description": "Rhenivo optimiert Websites für Schweizer KMU und verbindet KI-Chat, Telefonassistenz, Terminbuchung und E-Mail-Automatisierung.",
    "services": {
      "service-website": [
        "Website-Optimierung",
        "Website-Optimierung"
      ],
      "service-ai-chat": [
        "KI-Chat",
        "KI-Chat auf der Website"
      ],
      "service-ai-phone": [
        "KI-Telefonassistenz",
        "KI-Telefonassistenz"
      ],
      "service-booking": [
        "Terminbuchung",
        "Automatische Terminbuchung"
      ],
      "service-email": [
        "E-Mail-Automatisierung",
        "E-Mail-Automatisierung"
      ]
    }
  },
  "en": {
    "country": "Switzerland",
    "description": "Rhenivo improves websites for Swiss SMEs and connects AI chat, phone assistance, booking and email automation.",
    "services": {
      "service-website": [
        "Website optimisation",
        "Website optimisation"
      ],
      "service-ai-chat": [
        "AI website chat",
        "AI chat for websites"
      ],
      "service-ai-phone": [
        "AI phone assistance",
        "AI phone assistance"
      ],
      "service-booking": [
        "Appointment booking",
        "Automated appointment booking"
      ],
      "service-email": [
        "Email automation",
        "Email automation"
      ]
    }
  },
  "fr": {
    "country": "Suisse",
    "description": "Rhenivo optimise les sites web des PME suisses et relie chat IA, assistance téléphonique, réservation de rendez-vous et automatisation des e-mails.",
    "services": {
      "service-website": [
        "Optimisation de site web",
        "Optimisation de site web"
      ],
      "service-ai-chat": [
        "Chat IA sur le site",
        "Chat IA pour sites web"
      ],
      "service-ai-phone": [
        "Assistance téléphonique IA",
        "Assistance téléphonique IA"
      ],
      "service-booking": [
        "Prise de rendez-vous",
        "Prise de rendez-vous automatisée"
      ],
      "service-email": [
        "Automatisation des e-mails",
        "Automatisation des e-mails"
      ]
    }
  },
  "es": {
    "country": "Suiza",
    "description": "Rhenivo optimiza sitios web para pymes suizas e integra chat con IA, asistencia telefónica, reservas y automatización del correo electrónico.",
    "services": {
      "service-website": [
        "Optimización web",
        "Optimización de sitios web"
      ],
      "service-ai-chat": [
        "Chat con IA para sitios web",
        "Chat con IA para sitios web"
      ],
      "service-ai-phone": [
        "Asistencia telefónica con IA",
        "Asistencia telefónica con IA"
      ],
      "service-booking": [
        "Reserva de citas",
        "Reserva automática de citas"
      ],
      "service-email": [
        "Automatización del correo electrónico",
        "Automatización del correo electrónico"
      ]
    }
  },
  "it": {
    "country": "Svizzera",
    "description": "Rhenivo ottimizza i siti web per le PMI svizzere e integra chat IA, assistenza telefonica, prenotazioni e automazione delle e-mail.",
    "services": {
      "service-website": [
        "Ottimizzazione del sito web",
        "Ottimizzazione del sito web"
      ],
      "service-ai-chat": [
        "Chat IA per siti web",
        "Chat IA per siti web"
      ],
      "service-ai-phone": [
        "Assistenza telefonica IA",
        "Assistenza telefonica IA"
      ],
      "service-booking": [
        "Prenotazione di appuntamenti",
        "Prenotazione automatica di appuntamenti"
      ],
      "service-email": [
        "Automazione delle e-mail",
        "Automazione delle e-mail"
      ]
    }
  }
};

function localizeSeo(html, locale, page) {
  const fields = seoLabels[locale.code];
  const url = 'https://www.rhenivo.com/' + (page === 'index' && locale.code === 'de' ? '' : filename(page, locale.code));
  return html.replace(/<link rel="canonical" href="[^"]+">/, '<link rel="canonical" href="' + url + '">')
    .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, raw) => {
      const data = JSON.parse(raw);
      for (const item of data['@graph']) {
        if (item['@type'] === 'WebPage') {
          item.url = url;
          item['@id'] = url + '#webpage';
          item.inLanguage = locale.lang;
          item.name = html.match(/<title>(.*?)<\/title>/)[1];
        }
        if (item['@type'] === 'Organization') item.description = fields.description;
        if (item['@type'] === 'Service') {
          [item.name, item.serviceType] = fields.services[item['@id'].split('#')[1]];
        }
        for (const area of item.areaServed ?? []) {
          if (area['@type'] === 'Country') area.name = fields.country;
        }
      }
      return '<script type="application/ld+json">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>';
    });
}

function translatePage(template, languageIndex, missing) {
  const localize = (value) => {
    const source = value.trim();
    if (!source || shared.test(source)) return value;
    const translation = strings.get(source)?.[languageIndex - 1];
    if (!translation) {
      missing.add(source);
      return value;
    }
    return value.replace(source, () => escapeHtml(translation));
  };

  // Skip JSON-LD, which localizeSeo handles separately. Keep tags and link
  // targets intact; translate text nodes and the attributes read by visitors.
  return template.split(/(<script type="application\/ld\+json">[\s\S]*?<\/script>|<!--[\s\S]*?-->|<[^>]+>)/g).map((token) => {
    if (token.startsWith('<!--') || token.startsWith('<script')) return token;
    if (!token.startsWith('<')) return localize(token);
    const attributes = /\b(aria-label|placeholder|data-message-error|data-greeting|data-signoff)="([^"]*)"/g;
    if (/^<meta\b.*(?:name="description"|property="og:(?:title|description)")/.test(token)) {
      return token.replace(/\bcontent="([^"]*)"/, (_, value) => `content="${localize(value)}"`);
    }
    return token.replace(attributes, (_, attribute, value) => `${attribute}="${localize(value)}"`);
  }).join('');
}

function markHeroTerms(html, locale) {
  return html.replace(/(<h1 id="hero-title">)([^<]+)(<\/h1>)/, (_, open, title, close) => {
    const [image, focus] = heroTerms[locale];
    if (!title.includes(image) || !title.includes(focus)) {
      throw new Error(`Hero terms do not match the ${locale} heading`);
    }
    return open + title
      .replace(image, `<span class="hero-word hero-word-image">${image}</span>`)
      .replace(focus, `<span class="hero-word hero-word-focus">${focus}</span>`) + close;
  });
}

function languageSwitch(page, current) {
  const options = locales.map(({ code, lang, name }) => {
    const selected = code === current.code ? ' aria-current="page"' : '';
    return `          <li><a href="${filename(page, code)}" lang="${lang}" hreflang="${lang}"${selected}>${name}</a></li>`;
  }).join('\n');
  return `<!-- language-switch -->
      <details class="language-switch">
        <summary aria-label="${current.label} · ${current.name}">${current.code.toUpperCase()}</summary>
        <ul class="language-options">
${options}
        </ul>
      </details>
      <!-- /language-switch -->`;
}

const missing = new Set();
const output = [];
for (const page of pages) {
  const template = (await readFile(publicFile(filename(page, 'de')), 'utf8'))
    .replace(/<!-- language-switch -->(?:[\s\S]*?<!-- \/language-switch -->)?/, '<!-- language-switch -->');

  for (const [index, locale] of locales.entries()) {
    const plain = template.replace(/<span class="hero-word hero-word-(?:image|focus)">([^<]+)<\/span>/g, '$1');
    const translated = index === 0 ? template : markHeroTerms(translatePage(plain, index, missing), locale.code);
    const html = translated.replace('lang="de-CH"', `lang="${locale.lang}"`)
      .replace(/href="(index|datenschutz)\.html(?=["#])/g, (_, name) => `href="${filename(name, locale.code)}`)
      .replace('<!-- language-switch -->', languageSwitch(page, locale));
    output.push([publicFile(filename(page, locale.code)), localizeSeo(html, locale, page)]);
  }
}

if (missing.size) {
  throw new Error(`Missing translations:\n${[...missing].join('\n')}`);
}
await Promise.all(output.map(([path, html]) => writeFile(path, html, 'utf8')));
