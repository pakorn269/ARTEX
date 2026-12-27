# UI localization

[Deutsch](README.de.md) · [ไทย](../../../docs/localization-th.md)

English source text is the translation key. `t(key, vars)` is shared by React
components, module constants, toasts and non-React helpers; missing keys fall back
to English. Keep keys, `{name}` placeholders, HTML formatting tags, Go template
actions and literal command/API examples intact when adding translations.

The registered locales are US English (existing preference key `en`), Thai (`th-TH`), Turkish (`tr`), Spanish (`es`), French
(`fr`), Indonesian (`id`), Brazilian Portuguese (`pt-BR`), Simplified Chinese
(`zh-CN`), Traditional Chinese (Taiwan, `zh-TW`), Vietnamese (`vi`) and German
(`de`). The Preferences language control renders
`LOCALES` directly. A saved
`artex.locale` browser preference takes priority over browser language detection;
otherwise an exact language tag, then its base language, is matched. Chinese tags
with the Traditional script or the Taiwan, Hong Kong or Macao locale use
`zh-TW`; the other Chinese tags use `zh-CN`. Static export
and unsupported languages retain the English default. Switching language saves
the preference and reloads the page, following the existing module-level design.

Each dictionary is a separate file, and the browser downloads only the active one.
`index.ts` waits for it before any module that calls `t()` runs, so module
constants are translated too. English needs no dictionary. If the download fails,
the UI stays in English until the next page load.

To add a locale, add `locales/<code>.json` and register it in `Locale`, `LOCALES`,
`DICTIONARIES` and `INTL_LOCALES` in `index.ts`. Date/number formatting uses
`intlLocale`, and the HTML `lang` attribute follows the selected locale.

Run `npm run test:i18n` and `npm run build:static` from `web/`. The dictionary
checker covers every locale, checks literal call sites, requires matching keys
including dynamic entries, and validates placeholders. Runtime tests exercise
language detection, persistence, English fallback and prototype-safe lookups.

The initial Simplified Chinese dictionary reuses Chinese wording from this
repository's parent of commit `e233c02` (the English translation migration), with
additional translations for current functionality and normalized UI terminology.
This only localizes interface text; backend data, user content, model responses,
protocol identifiers and tool output are not rewritten.

The Thai dictionary covers authentication, Dashboard, shared controls, and the
main reporting, audit, notification, and task-management workflows. Missing
interface entries use English. The checker requires Thai entries for literal
strings in authentication, Dashboard, the sidebar, and shared report and read
error text. It also checks the formatting and placeholders of every Thai entry
and reports coverage against the shared catalog.

The Vietnamese dictionary was translated from the English source keys by a
native Vietnamese speaker, with terminology normalized to the terms Vietnamese
security practitioners use. It has the same interface-only scope.

The Spanish dictionary was translated from the English source keys, using the
neutral international Spanish used in security and IT tooling. It has the same
interface-only scope.

The German dictionary was translated from the English source keys and follows the
terminology of the German documentation (`README.de.md`, `INSTALL.de.md`,
`CONTRIBUTING.de.md`), including the informal du address. It has the same
interface-only scope.
