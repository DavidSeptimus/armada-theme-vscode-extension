# Change Log

## 2.4.1 - 2026-12-18

### Changed

- The editor widget border stands out more from the editor: it is lighter in Armada Dark (`#3E4147`) and darker in Armada Light (`#C3C5C9`). VS Code draws it on the resizable edge of the Find widget, around comment threads and the keybinding entry box, and in parts of the chat view
- Suggestions, hovers and peek windows share that gray frame, `#3E4147` in Armada Dark and `#C3C5C9` in Armada Light, so they stand out more too. Peek windows were framed in blue before
- Peek windows show the code on the editor's own background instead of a blue tint, as IntelliJ's Quick Definition does. In Armada Dark, the selected result in a peek window is highlighted in translucent blue

## 2.4.0 - 2026-12-10

### Changed

- `LICENSE.md` uses the standard MIT License text, with its `MIT License` title and line breaks
- The README lists the languages with semantic token colors of their own, the extension each was written for and the setting it needs
- Go is colored closer to GoLand. Armada Dark's grammar colors type names blue, built-in calls such as `len` teal and import aliases lime, and makes function declarations and parameters plain, with parameters no longer italic. Armada Light's grammar colors struct fields and the keys of struct literals pink, as gopls does, and import aliases brown, and underlines labels
- With gopls semantic tokens on, Go is colored closer to GoLand too. In both themes, type declarations are plain, a variable or field holding a function takes the call color where it's used, and a declaration that shadows another, including one that holds a function, is orange in Armada Dark and olive in Armada Light. Armada Dark also colors type references blue, as its grammar does, except built-in types such as `int` and `error`, which are teal like built-in functions and constants. Other constants are violet and package names lime. It makes function declarations and parameters plain, without bold or italics
- Armada Dark colors semantic tokens for TypeScript, JavaScript and their React variants, Python and Rust, and colors more Java and generic tokens, with the same coverage as Armada Light. Its colors follow Armada Dark for JetBrains IDEs and Air: TypeScript and JavaScript parameters are upright and module-level variables violet. In Python, built-ins are teal, `self` and `cls` coral, declarations white and bold, and keyword arguments light blue. In Rust, macros and lifetimes are lime, `self` coral and built-in types such as `u32` blue. Java constructor declarations are white and bold. Deprecated code is struck through in every language
- Armada Dark's grammar colors Python, Rust and JavaScript/TypeScript parameters as its semantic tokens do, so they look the same with semantic highlighting off
- Armada Light's grammar gives most Python, Rust and Go code the colors of its semantic rules, and colors inherited classes blue in TypeScript, JavaScript, Java and Python. With semantic highlighting on, Python keyword arguments are brown and built-in names such as `__name__` teal, and Rust lifetimes are olive, const parameters pink and italic and `Self` teal (the grammar colors `Self` like `self`). JavaScript and TypeScript in HTML, Vue and Svelte files take the colors they have in their own files
- In both themes, a Python method named like a built-in function, such as `def format`, is colored as a declaration with semantic highlighting off too
- Armada Dark colors the `meta` of `import.meta` and the `target` of `new.target` violet in TypeScript and JavaScript, as a field. Armada Light keeps them pink
- Armada Dark: code inside a string interpolation, such as Ruby `#{}`, PowerShell `$()`, shell `$()` and `${}`, Terraform `${}` and MDX `{}`, is plain text instead of the string color. The Ruby, Elixir, Terraform and MDX delimiters and a shell string's `${}` and `$()` are plain too
- Armada Light: interpolation and embedded-code delimiters such as Ruby `#{}`, PowerShell `$()`, JSX `{}` and ERB `<% %>` are plain text instead of green, and so is the code inside an interpolation. In a double-quoted shell string the `$` of `${}` is teal, and shell backticks are violet. Ruby method calls are no longer bold. Go function calls other than built-ins and PHP function names are violet, and labels a language server marks are underlined

## 2.3.0 - 2026-11-25

### Added

- Armada Light, a light theme colored after Armada Light for JetBrains IDEs, with the same workbench and language coverage as Armada
- `custom.css` rounds the side bar and outlines the selected tabs in Armada Light too, in its colors

### Changed

- The dark theme is listed as Armada Dark in the theme picker. Its name in settings such as `workbench.colorTheme` is still `Armada`, so existing settings keep working
- The README shows Armada Light screenshots beside the dark ones and says how to pick each theme

### Fixed

- A folder that files are dragged onto is highlighted like a selected row; it had no highlight before

## 2.2.0 - 2026-11-20

### Changed

- CSS highlighting that follows Armada for JetBrains IDEs: violet selectors, teal property names, pink values, green at-rules and `!important`, violet functions, yellow units and hex colors, and underlined URLs
- SCSS follows the same colors, with blue variables, green control rules such as `@if` and `@each`, and violet mixin, function, and placeholder names
- Less at-rules are green and its built-in functions violet, matching CSS

### Fixed

- Java fields declared in enums, records, and anonymous classes are violet like other fields when no language server is running
- Terminal text printed in white or bright white is visible; both matched the terminal background before
- The terminal's black is a dark gray, so programs that paint a black background no longer get a near-white block

## 2.1.0 - 2026-11-19

### Changed

- Semantic highlighting is on: languages whose extension reports semantic tokens are colored from them, with type parameters light blue and decorators green

### Added

- Kotlin highlighting that follows Armada for JetBrains IDEs, using the semantic tokens of [Java and Kotlin by IntelliJ IDEA](https://marketplace.visualstudio.com/items?itemName=JetBrains.intellij-server): green annotations, bold function declarations, violet properties, italic top-level properties and enum entries, and light blue type parameters and named arguments
- Java highlighting that follows Armada for JetBrains IDEs: blue type names, violet fields and enum constants, upright parameters, plain package names, teal `this`, and green annotation attribute names
- Colors for the Kotlin grammars of other extensions: green annotations, bold function declarations, and teal `this` and string template markers

## 2.0.1 - 2026-11-19

### Fixed

- The active tab no longer has a line above it in the classic layout, as seen in VSCodium and in VS Code with the modern UI turned off

## 2.0.0 - 2026-11-19

### Changed

- Optimized for VS Code's modern UI, colored after the Islands look of Armada for JetBrains IDEs: the window shell, the floating side bar, editor and panel, the activity bar, and pill tabs
- Search and find matches use Armada's search highlight in place of teal, occurrences of the symbol under the caret are highlighted, and the matching bracket is green
- Git decorations follow Armada's file status colors: modified is blue, added green, untracked red, ignored orange, and deleted grey. Modified lines in the gutter are blue
- Warnings are yellow in place of orange
- Symbol icons use the colors of the JetBrains icons for classes, interfaces, methods, fields, and enums
- Text inputs take the color of the panel they sit on and are set off by their border; dropdowns in Settings match other dropdowns
- Greys that were off Armada's palette move onto its neutral ramp
- The description now names both of the theme's inspirations, the dark themes of JetBrains Fleet and Air

### Added

- Colors for parts VS Code used to fill in itself: debugging, testing, charts, chat, the Source Control graph, the merge editor, input validation, and status bar states
- A color for Mermaid operators
- `custom.css`, optional CSS that rounds the side bar and outlines the selected tabs, for use with a custom CSS loader
- New screenshots

## 1.0.1 - 2025-09-20

### Added

- Screenshots, an icon, and Marketplace keywords

## 1.0.0 - 2025-09-20

### Added

- Initial release
