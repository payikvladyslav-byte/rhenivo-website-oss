# Rhenivo website source

A public source snapshot of Rhenivo's static multilingual business website,
first published as open source on 13 December 2026. This repository starts
with a new history to avoid exposing personal information from the private
production repository. It does not represent an established third-party
software ecosystem or claim external adoption.

## Features

- Static HTML, CSS and JavaScript, with responsive layouts and scroll animation.
- German, English, French, Spanish and Italian pages.
- Analytics consent controls and email contact links.
- A Node.js script to generate translated pages.

The site describes business services. Live AI chat, telephony, booking and
automated email services are not included implementations in this repository.

## Preview and development

Serve `public/` with a static HTTP server. No package installation or framework
build is required for the published pages. Run `node build-locales.mjs` from
the repository root after editing the German templates and `translations.txt`.

Before reusing or deploying, replace all Rhenivo branding, business details,
analytics identifiers, canonical URLs, sitemap URLs and legal/privacy copy
with your own appropriate configuration. The legal text is specific to the
business site and is not a reusable legal template.

## License scope

The original HTML, CSS, JavaScript and build code are provided under the MIT
license in `LICENSE`. Rhenivo's logos, brand graphics, illustrations, marketing
copy and trademarks are excluded from that grant. They remain reserved to
their respective rights holders; no trademark rights are granted.

Assets under `public/assets/` are not covered by the root MIT license:

- The bundled fonts are governed by their accompanying `OFL-*.txt` licenses.
- Rhenivo logo/icon images, service illustrations and the website photograph
  are reserved brand/visual material; replace them for your own deployment.

Third-party notices and license texts must be retained where applicable.

## Maintenance

Maintained by GitHub user `payikvladyslav-byte` for Rhenivo. Issues and pull
requests are welcome, but response times and external contributions are not
guaranteed. This public snapshot is separate from production deployment.
