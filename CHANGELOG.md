# Changelog

All notable changes to this project will be documented in this file.

---

## [2.0.0] — Unreleased

### Added
- **Setting `luanyLte.phpPath`.** Without it, PHP is found on PATH or, on Windows, in XAMPP. The global CLI is also found in the folder of Composer when PATH does not have it.
- The **Luany LTE** output channel shows the result of every check.

### Changed
- An error underlines the whole directive, not one character.
- The warnings say what is missing (PHP, the CLI, or a newer luany/lte) and have a button to the setting. Without PHP they asked to install the CLI.

### Fixed
- Checks work in a project whose path has spaces, on Windows.

### Removed
- **Portuguese**, like Luany 2.0: the Portuguese directives (`@se`, `@paracada`…) with their snippets, and `.lphp` files. For a project in Portuguese, on Luany 1.x, install version 1.4.0: in the Extensions view, **Install Specific Version…**, then turn off Auto Update.

---

## [1.4.0] — 2026-12-04

### Added
- **`.lphp` files** (Luany em Português, L4 — experimental; needs `luany/lphp` in the project): language, icon and highlighting for the Portuguese keywords; compiles as you type into the `.php` next to it, with compile errors and warnings on the `.lphp`; completion, go to definition, references, hover and signature help through the PHP language server (Intelephense, Phpactor) on the generated `.php`; its diagnostics shown on the `.lphp`; generated `.php` files marked **G** and nested under their `.lphp`, with a warning when one is edited by hand; breakpoints in a `.lphp` mirrored to the `.php` for Xdebug. Settings `luanyLphp.phpPath` and `luanyLphp.compilerPath`.

---

## [1.3.1] — 2026-11-22

### Fixed
- `package.json` still said 1.2.1 in the 1.3.0 tag, so the packaged extension carried the old version number. Same features as 1.3.0 (Portuguese directives); the release now stamps `package.json`.

## [1.3.0] — 2026-11-22

### Added
- **Portuguese directives** (LTE 1.4, `syntax = pt`): highlighting, indentation and snippets for `@se`/`@senao`/`@fimse`, `@paracada`, `@listar`…`@vazio`, `@secao` (and `@seção`/`@secção`/`@seccao`), `@estende`, `@incluir`, `@componente`, `@autenticado`, `@visitante`, `@classe`, `@metodo` and their closers. Snippet prefixes: `se`, `sesenao`, `paracada`, `listar`, `secao`, `estende`, `incluir`, `autenticado`, `visitante`, `enquanto`.

---

## [1.2.1] — 2026-11-16

### Changed
- Marketplace description and README feature list mention the file icon and editor diagnostics; highlighting is described for LTE 1.1 and later (no new directives since 1.1).
- `script` and component snippets insert a plain `@script`: browsers ignore `defer` on inline scripts (LTE 1.3 adds `@script(module)`).

---

## [1.2.0] — 2026-11-16

### Added
- **File icon** — `.lte` files show the Luany icon (language icon contribution; used by themes without a specific icon for LTE, including the built-in Seti and Minimal).
- **Editor diagnostics** — on open and save, runs `luany view:check --format=github` and shows structure and PHP syntax errors at their exact position and in the Problems panel. Command **Luany LTE: Validate views**; settings `luanyLte.validate.enabled`, `luanyLte.validate.bootApp`, `luanyLte.cliPath`. Clear message when the CLI is not installed.
- Robust checks: a save made while a check is running triggers a fresh check afterwards; a `view:check` failure without results (old CLI, broken app bootstrap, timeout) keeps the existing diagnostics and is explained in the **Luany LTE** output channel instead of silently clearing them.

### Fixed
- `@endempty` (closes `@empty($x)`, LTE ≥ 1.1) was not highlighted as a directive.

---

## [1.1.1] — 2026-11-10

### Added
- Snippets advertised in the README but missing from the package: `component-use`, `unless`, `isset`, `ifempty`, `for`, `while`, `php`, `form`, `form-method`, `dump`, `dd`.

### Changed
- README describes the 1.1 grammar features accurately (no "AST-driven" claim); snippet table generated from the snippet file.
- Keywords: removed `ast` and `compiler`.

---

## [1.1.0] — 2026-11-10

### Fixed
- Directive arguments are matched with a recursive rule — any parenthesis depth is highlighted correctly (previously >3 levels could colour the rest of the file as PHP).
- `@php` is case-sensitive, matching the engine (`@PHP` is plain text).
- Email addresses and other `word@word` text are never highlighted as directives.
- `{{ }}` / `{!! !!}` are highlighted inside HTML attribute values, `<script>` and `<style>`.
- `LICENSE` now contains the full MIT text.

### Added
- `@@` and `@{{ }}` escapes highlighted as literals.
- Snippets: `@component` with `@slot`, `@slot`, `@json`, `@class`, `@method`, `@{{ }}`.
- Grammar test suite (`npm test`) against the pinned VS Code HTML/PHP/CSS/JS grammars, and CI that runs it and packages the extension.

### Changed
- Removed intrusive editor defaults (`editor.wordWrap`, `editor.formatOnType`, `editor.suggest.insertMode`) — user settings are respected. Emmet for `.lte` and smart indentation remain.

---

## [1.0.0] — 2026-03-28

### Added
- Complete LTE v1.0 directive coverage — all directives from the engine are now highlighted:
  - `@isset($var)` / `@endisset`
  - `@ifempty($var)` / `@endifempty`
  - `@json($data)` — safe JSON output (new in LTE v1.0)
  - `@class([...])` — conditional CSS classes (new in LTE v1.0)
  - `@dump($var)` / `@dd($var)` — debug directives
  - `@component(...)` / `@slot(...)` / `@endcomponent` / `@endslot`
- 13 new snippets — full API coverage:
  - `unless` — `@unless` / `@endunless`
  - `isset` — `@isset` / `@endisset`
  - `ifempty` — `@ifempty` / `@endifempty`
  - `for` — `@for` / `@endfor`
  - `while` — `@while` / `@endwhile`
  - `component-use` — `@component` / `@slot` / `@endcomponent`
  - `php` — `@php` / `@endphp` block
  - `json` — `@json($data)`
  - `class` — `@class([...])`
  - `method` — `@method('PUT'|'PATCH'|'DELETE')`
  - `form` — full form with `@csrf`
  - `form-method` — form with `@csrf` + `@method`
  - `dump` / `dd` — debug output
- Indentation rules extended — `isset`, `ifempty`, `component`, `slot` now trigger auto-indent on enter
- `onEnterRules` extended with all new block directives

### Fixed
- Inline `@php($expr)` was incorrectly matched as a block directive, causing unclosed scope. A dedicated `phpInline` rule now matches the inline form before the block rule.
- `decreaseIndentPattern` now includes `endisset`, `endifempty`, `endcomponent`, `endslot`

### Changed
- `[1.0.0]` entry corrected — previously listed only two trivial changes. Full directive coverage and snippet set are the real v1.0.0 deliverable.
- Date corrected to 2026-03-28 (actual release date)

---

## [0.2.0] — 2026-02-26

### Added
- Syntax highlighting for asset directives:
  - `@style` / `@endstyle` — with embedded CSS highlighting
  - `@script` / `@endscript` — with embedded JavaScript highlighting
  - `@styles` / `@scripts` — render directives
- Syntax highlighting for stack directives:
  - `@push` / `@endpush` / `@stack`
- Syntax highlighting for `@forelse` / `@empty` / `@endforelse`
- Syntax highlighting for `@stop` (alias for `@endsection`)
- Embedded CSS inside `@style` blocks
- Embedded JavaScript inside `@script` blocks
- New snippets: `layout`, `component`, `forelse`, `style`, `script`, `push`, `include-data`, `ifelse`, `auth`, `guest`
- Repository URL updated to `luany-ecosystem` organisation
- Added `ast` and `compiler` keywords

### Changed
- `layout` snippet updated to official LTE v0.2 view structure

---

## [0.1.0] — 2026-02-22

### Added
- Initial release of Luany LTE extension
- Syntax highlighting for LTE directives (`@if`, `@foreach`, `@section`, etc.)
- Echo statements `{{ }}` and raw echo `{!! !!}`
- `@php` blocks with embedded PHP
- LTE comments `{{-- --}}`
- Embedded PHP support inside LTE templates
- HTML inheritance support
- Basic snippets for common directives