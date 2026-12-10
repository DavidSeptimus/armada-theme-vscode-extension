## Armada Theme for VS Code

The extension has two color themes, both optimized for VS Code's modern UI.

- **Armada Dark** is inspired by the dark themes of JetBrains Fleet and Air, both now deprecated. It colors the workbench after the Islands look of the [Armada theme for JetBrains IDEs](https://plugins.jetbrains.com/plugin/26844-armada-theme).
- **Armada Light** is its light counterpart, colored after Armada Light for JetBrains IDEs.

### Picking a theme

Run **Preferences: Color Theme** from the Command Palette and pick **Armada Dark** or **Armada Light**. In `settings.json` the dark theme is named `Armada`, as it was before the light theme existed:

```json
"workbench.colorTheme": "Armada"
```

```json
"workbench.colorTheme": "Armada Light"
```

To follow the operating system's light and dark mode, use both:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredDarkColorTheme": "Armada",
"workbench.preferredLightColorTheme": "Armada Light"
```

### Screenshots

With the theme alone, on VS Code's modern UI with pill tabs:

![Armada Dark: Explorer, a Python file and the terminal](./images/overview.png)

![Armada Light: Explorer, a Python file and the terminal](./images/overview-light.png)

With the [optional custom CSS](#optional-custom-css), which rounds the side bar and outlines the selected tabs:

<table>
  <tr>
    <th>Armada Dark</th>
    <th>Armada Light</th>
  </tr>
  <tr>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/split-editors.png"><img src="./images/split-editors.png" alt="Two editor groups beside Source Control in Armada Dark"></a></td>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/split-editors-light.png"><img src="./images/split-editors-light.png" alt="Two editor groups beside Source Control in Armada Light"></a></td>
  </tr>
  <tr>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/diff.png"><img src="./images/diff.png" alt="A diff of a modified file in Armada Dark"></a></td>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/diff-light.png"><img src="./images/diff-light.png" alt="A diff of a modified file in Armada Light"></a></td>
  </tr>
  <tr>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/theme-picker.png"><img src="./images/theme-picker.png" alt="The color theme picker with Armada Dark highlighted"></a></td>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/theme-picker-light.png"><img src="./images/theme-picker-light.png" alt="The color theme picker with Armada Light highlighted"></a></td>
  </tr>
  <tr>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/settings.png"><img src="./images/settings.png" alt="The Settings editor in Armada Dark"></a></td>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/settings-light.png"><img src="./images/settings-light.png" alt="The Settings editor in Armada Light"></a></td>
  </tr>
  <tr>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/git-history.png"><img src="./images/git-history.png" alt="The Source Control graph with branches and merges in Armada Dark"></a></td>
    <td><a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/git-history-light.png"><img src="./images/git-history-light.png" alt="The Source Control graph with branches and merges in Armada Light"></a></td>
  </tr>
</table>

An agent session in the Chat view, in Armada Dark:

<a href="https://github.com/DavidSeptimus/armada-theme-vscode-extension/raw/HEAD/images/chat.png"><img src="./images/chat.png" alt="An agent session in the Chat view in Armada Dark" width="50%"></a>

### Islands-style tabs

With VS Code's modern UI, set the editor tabs to pills to get tabs like the ones in JetBrains' Islands themes:

```json
"workbench.experimental.modernUIEditorTabStyle": "pill"
```

### Semantic highlighting

Both themes turn semantic highlighting on, so a language whose extension sends semantic tokens is colored from what its language server knows about the code, as Armada for JetBrains IDEs colors it. These languages have rules of their own, written for the tokens of the extension named:

| Language | Extension | Setting needed | Themes | Checked on screen |
|---|---|---|---|---|
| Go | [Go](https://marketplace.visualstudio.com/items?itemName=golang.go) (`golang.go`), with gopls | `"gopls": { "ui.semanticTokens": true }` | Both | Both |
| Kotlin | [Java and Kotlin by IntelliJ IDEA](https://marketplace.visualstudio.com/items?itemName=JetBrains.intellij-server) (`JetBrains.intellij-server`) | None | Both | Unknown |
| Java | [Java and Kotlin by IntelliJ IDEA](https://marketplace.visualstudio.com/items?itemName=JetBrains.intellij-server) (`JetBrains.intellij-server`) and [Language Support for Java by Red Hat](https://marketplace.visualstudio.com/items?itemName=redhat.java) (`redhat.java`) | None | Both | Armada Dark |
| TypeScript, JavaScript and their React variants | VS Code's built-in TypeScript support | None | Both | Both |
| Python | [Pylance](https://marketplace.visualstudio.com/items?itemName=ms-python.vscode-pylance) (`ms-python.vscode-pylance`) | None | Both | Both |
| Rust | [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer) (`rust-lang.rust-analyzer`), by its token names | None | Both | Both |
| JavaScript and TypeScript in HTML, Vue and Svelte files | VS Code's built-in HTML support, [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (`Vue.volar`) and [Svelte for VS Code](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode) (`svelte.svelte-vscode`) | None | Armada Light | Armada Light |

[Go by GoLand](https://marketplace.visualstudio.com/items?itemName=JetBrains.goland-server) (`JetBrains.goland-server`) sends no semantic tokens for Go files, so Go shows the grammar colors with it.

Rules without a language apply to every language. In both themes they cover types, type parameters, functions, variables, parameters, properties, enum members, namespaces, labels, decorators and deprecated code. VS Code colors any other token from the grammar scope it maps the token to.

With gopls, turn off its `string` token to keep string escapes such as `\n` in their own color: `"gopls": { "ui.semanticTokens": true, "ui.semanticTokenTypes": { "string": false } }`.

To go back to grammar-only colors, for every language or one:

```json
"editor.semanticHighlighting.enabled": false,
"[typescript]": { "editor.semanticHighlighting.enabled": false }
```

### Optional custom CSS

VS Code's theme colors can't express two parts of the Islands look, so [custom.css](./custom.css) adds them for anyone who already uses an extension that loads custom CSS into VS Code, such as [Custom CSS and JS Loader](https://marketplace.visualstudio.com/items?itemName=be5invis.vscode-custom-css). It applies only while Armada Dark or Armada Light is the active theme, and draws both the same way, each in its own colors.

- **Rounded side bar.** Armada's activity bar sits on the window's shell, as the tool window stripe does in JetBrains IDEs. VS Code rounds the activity bar's outer corners and leaves the side bar's square beside it, so the side bar looks cut off. The CSS rounds the side bar's outer corners.
- **Outlined tabs.** Armada fills the selected tab, but VS Code has no color for an outline on the selected tab only. The CSS outlines the selected editor tab, the selected tab of the panel, side bars, Settings editor and chat model picker, and the selected choice of a chat question. Tabs are blue where the focus is and grey elsewhere.

With Custom CSS and JS Loader: save `custom.css`, add it to `vscode_custom_css.imports` in your settings as a `file://` URL, run **Enable Custom CSS and JS** from the Command Palette, and restart VS Code.

Custom CSS patches VS Code's own files: VS Code reports the installation as unsupported, and the patch has to be applied again after each update. The selectors target VS Code 1.145's experimental modern UI and may need updating in later versions.

### Other Armada implementations

- [JetBrains IDEs](https://plugins.jetbrains.com/plugin/26844-armada-theme)
- [Tachi Code](https://tachicode.com)

### Releasing

Releases are made by the [Release workflow](./.github/workflows/release.yml), run by hand on `master` from the Actions tab. Pick a `patch`, `minor` or `major` bump. With **dry run** on, the default, the run only packages the .vsix and uploads it with the release notes as workflow artifacts. With it off, the run turns `## [Unreleased]` in `CHANGELOG.md` into the new version's section, publishes the .vsix to the VS Code Marketplace and Open VSX, pushes the version bump and changelog to `master` with a `vX.Y.Z` tag, and creates the GitHub release. The workflow's header explains how to recover from a failed run.

It publishes by trusted publishing, so no store tokens are stored. Each store trusts this workflow through a one-time policy with owner `DavidSeptimus`, repository `armada-theme-vscode-extension`, workflow `release.yml` and environment `release`:

- **VS Code Marketplace:** at https://marketplace.visualstudio.com/manage, open the DavidSeptimus publisher, then **Trusted Publishing > Create**.
- **Open VSX:** at https://open-vsx.org, **Settings > Trusted Publishers**, for the DavidSeptimus namespace.

Neither policy names a branch. The repository's `release` environment, which only `master` can deploy from, is what limits publishing to `master`.
