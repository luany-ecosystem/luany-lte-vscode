# Luany LTE — VS Code Extension

[![Marketplace](https://img.shields.io/visual-studio-marketplace/v/luany.luany-lte?label=marketplace)](https://marketplace.visualstudio.com/items?itemName=luany.luany-lte) [![CI](https://github.com/luany-ecosystem/luany-lte-vscode/actions/workflows/ci.yml/badge.svg)](https://github.com/luany-ecosystem/luany-lte-vscode/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/luany-ecosystem/luany-lte-vscode)](LICENSE)

**Documentation:** [docs.luany.dev](https://docs.luany.dev) (English · Português)

Official Visual Studio Code extension for **Luany Template Engine (LTE)**.

Provides syntax highlighting, embedded language support, and smart snippets for `.lte` files.

---

## Features

- **Luany file icon** for `.lte` files
- **Errors in the editor** — LTE structure and PHP syntax errors at their exact line, on open and save (via `luany view:check`)
- Highlighting for every LTE directive (LTE 1.1 and later), with PHP arguments at any parenthesis depth
- `{{ }}` and `{!! !!}` highlighted in text, HTML attribute values, `<script>` and `<style>`
- Embedded CSS inside `@style` blocks and JavaScript inside `@script` blocks
- Embedded PHP inside `{{ }}`, `{!! !!}`, `@php` blocks and directive arguments
- Escapes `@@` and `@{{ }}` shown as literals; email addresses never mistaken for directives
- 31 snippets covering the LTE API
- Auto-indent and auto-closing pairs for all LTE constructs
- Emmet support inside `.lte` files
- Your editor settings are respected (no forced word-wrap or format-on-type)

---

## File icon

`.lte` files show the Luany icon in the Explorer, tabs and quick open.

VS Code uses a language's own icon when the active **File Icon Theme** has no specific
icon for it — this is the case for the built-in themes (*Seti*, *Minimal*). Themes that
ship their own full icon set (e.g. *Material Icon Theme*) may keep showing their generic
file icon.

## Errors in the editor

When you open or save a `.lte` file, the extension runs `luany view:check` (luany/cli ≥ 1.4)
and underlines problems at their exact line and column — also listed in the **Problems**
panel:

- unclosed, stray or crossed blocks (`@if` … `@endforeach`)
- misplaced `@else` / `@elseif` / `@empty`, missing directive arguments
- PHP syntax errors inside `{{ }}`, `{!! !!}`, `@php` and directive arguments

Command palette: **Luany LTE: Validate views**.

| Setting | Default | |
|---|---|---|
| `luanyLte.validate.enabled` | `true` | Turn editor validation on/off |
| `luanyLte.validate.bootApp` | `false` | Boot the app so provider-registered directives are known (slower) |
| `luanyLte.cliPath` | `""` | `luany` executable; empty = `vendor/bin/luany`, then `luany` on PATH |

### Conditionals
`@if` `@elseif` `@else` `@endif`
`@unless` `@endunless`
`@isset` `@endisset`
`@ifempty` `@endifempty`

### Loops
`@foreach` `@endforeach`
`@forelse` `@empty` `@endforelse`
`@for` `@endfor`
`@while` `@endwhile`

### Layout
`@extends` `@section` `@endsection` `@yield` `@include`

### Components & Slots
`@component` `@endcomponent` `@slot` `@endslot`

### Assets
`@style` `@endstyle` `@script` `@endscript` `@styles` `@scripts`

### Stacks
`@push` `@endpush` `@stack`

### Auth Guards
`@auth` `@endauth` `@guest` `@endguest`

### Security & Forms
`@csrf` `@method`

### PHP
`@php` `@endphp` `@php(...)`

### Escapes
`@@` (literal `@`) · `@{{ ... }}` (literal `{{ ... }}`)

### Output
`@json` `@class`

### Debug
`@dump` `@dd`

---

## ⚡ Snippets

| Prefix | Description |
|--------|-------------|
| `layout` | Official LTE view structure |
| `component` | Self-contained LTE component with collocated CSS and JS |
| `component-use` | LTE component with a named slot |
| `@slot` | Named slot inside a component |
| `if` | @if / @endif block |
| `ifelse` | @if / @else / @endif block |
| `unless` | @unless / @endunless block |
| `isset` | @isset / @endisset block |
| `ifempty` | @ifempty / @endifempty block |
| `foreach` | @foreach / @endforeach loop |
| `forelse` | @forelse / @empty / @endforelse loop with empty state |
| `for` | @for / @endfor loop |
| `while` | @while / @endwhile loop |
| `section` | @section / @endsection block |
| `style` | Inline CSS block — accumulated by AssetStack |
| `script` | Inline JS block — collected by AssetStack, printed by @scripts (options: module, defer, async) |
| `push` | @push / @endpush — push content into named stack |
| `include` | @include partial view |
| `include-data` | @include partial view with data |
| `php` | @php / @endphp block |
| `@json` | Safe JSON output for inline JavaScript |
| `@class` | Conditional CSS classes |
| `@method` | HTTP method spoofing field |
| `form` | POST form with @csrf |
| `form-method` | Form with @csrf and @method spoofing |
| `csrf` | CSRF hidden input field |
| `auth` | @auth / @endauth guard block |
| `guest` | @guest / @endguest guard block |
| `dump` | @dump($var) — no-op when debug is off |
| `dd` | @dd($var) — no-op when debug is off |
| `@{{` | Output literal {{ }} (not compiled) |

---

## Portuguese directives

Projects with `'syntax' => 'pt'` (LTE 1.4) can write `@se`, `@paracada`, `@secao`, `@fimse`… The extension highlights them, indents their blocks and has snippets (`se`, `sesenao`, `paracada`, `listar`, `secao`, `estende`, `incluir`, `autenticado`, `visitante`, `enquanto`). Errors come from `luany view:check`, which uses the project's syntax.

---

## Luany em Português — `.lphp` (experimental)

PHP with Portuguese keywords (`se`, `paracada`, `retornar`, `classe`…), compiled by [`luany/lphp`](https://github.com/luany-ecosystem/luany-lphp) into the `.php` next to each `.lphp`.

- **Compiles as you type:** the `.lphp` is compiled into its `.php` (unsaved text included). Compile errors and warnings appear on the `.lphp` line.
- **Your PHP language server does the rest:** completion, go to definition, references, hover and signature help come from Intelephense or Phpactor through the generated `.php`, mapped back to the `.lphp` (lines are identical; columns are mapped).
- **Explorer:** `.lphp` files get the Luany "PT" icon; generated `.php` files are greyed with a **G** and nested under their `.lphp` (written once to the project's `.vscode/settings.json`). They stay visible on purpose: the language server must index them. Saving a hand edit to a generated `.php` shows a warning.
- **Debugging (Xdebug):** a breakpoint set in a `.lphp` is mirrored to the same line of the `.php`. When it is hit, the debugger shows the `.php`.

Requirements: `composer require luany/lphp` in the project, and PHP on the PATH, or set `luanyLphp.phpPath` (for example `C:\xampp\php\php.exe`). `luanyLphp.compilerPath` overrides `vendor/bin/lphp`.

## About Luany Template Engine

LTE is the template engine of the Luany framework: `.lte` files are parsed by a hand-written scanner and compiled to cached PHP, with output escaped by default.

- `composer require luany/lte`
- [Packagist](https://packagist.org/packages/luany/lte)
- [GitHub](https://github.com/luany-ecosystem/luany-lte)

---

## Installation

1. Open VS Code
2. Go to Extensions (`Ctrl+Shift+X`)
3. Search for **Luany LTE**
4. Install

---

## Author

**António Ambrósio Ngola**

- [antoniongola.dev@gmail.com](mailto:antoniongola.dev@gmail.com)
- 🌍 Luanda, Angola 🇦🇴

---

## 🗺 Roadmap

| Version | Focus |
|---------|-------|
| v1.0.0 | Full directive coverage, snippets, auto-indent, Emmet |
| v1.1.x | Grammar aligned with LTE 1.1 (escapes, nested arguments, echoes in attributes), grammar test suite |
| v1.2.x | File icon, editor diagnostics via `luany view:check` |
| next | View-path completion and go-to-definition for `@extends` / `@include` |

---

## License

MIT