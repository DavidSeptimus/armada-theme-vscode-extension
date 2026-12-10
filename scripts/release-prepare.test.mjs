// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  bumpVersion,
  extractSection,
  finalizeChangelog,
  prepareRelease,
  ReleaseError,
  setPackageVersion,
} from "./release-prepare.mjs";

const SCRIPT = fileURLToPath(new URL("./release-prepare.mjs", import.meta.url));

const PACKAGE_JSON = `{
  "name": "armada-theme",
  "version": "2.3.1",
  "engines": {
    "vscode": "^1.104.0"
  }
}
`;

const CHANGELOG = `# Change Log

## [Unreleased]

### Changed

- One change
- Another change

### Fixed

- A fix

## 2.3.0 - 2026-11-25

### Added

- Armada Light
`;

const RELEASED = `# Change Log

## 2.3.2 - 2026-12-10

### Changed

- One change
- Another change

### Fixed

- A fix

## 2.3.0 - 2026-11-25

### Added

- Armada Light
`;

const NOTES = `### Changed

- One change
- Another change

### Fixed

- A fix
`;

function prepare(overrides = {}) {
  return prepareRelease({
    packageJson: PACKAGE_JSON,
    changelog: CHANGELOG,
    tags: ["v1.0.1"],
    date: "2026-12-10",
    bump: "patch",
    ...overrides,
  });
}

test("each bump type picks the next version", () => {
  assert.equal(bumpVersion("2.3.1", "patch"), "2.3.2");
  assert.equal(bumpVersion("2.3.1", "minor"), "2.4.0");
  assert.equal(bumpVersion("2.3.1", "major"), "3.0.0");
  assert.equal(prepare({ bump: "minor" }).version, "2.4.0");
  assert.equal(prepare({ bump: "major" }).tag, "v3.0.0");
});

test("an unknown bump or a version that isn't X.Y.Z fails", () => {
  assert.throws(() => bumpVersion("2.3.1", "prerelease"), ReleaseError);
  assert.throws(() => bumpVersion("2.3.1-beta.1", "patch"), ReleaseError);
  assert.throws(() => bumpVersion("v2.3.1", "patch"), ReleaseError);
});

test("the Unreleased heading becomes the version heading, with no empty Unreleased left", () => {
  const release = prepare();
  assert.equal(release.changelog, RELEASED);
  assert.doesNotMatch(release.changelog, /\[Unreleased\]/);
});

test("the notes are the section's body without its heading", () => {
  assert.equal(prepare().notes, NOTES);
});

test("the last section's notes run to the end of the file", () => {
  const changelog = "# Change Log\n\n## [Unreleased]\n\n### Fixed\n\n- Last\n\n\n";
  const result = finalizeChangelog(changelog, "1.0.0", "2026-12-10");
  assert.equal(result.notes, "### Fixed\n\n- Last\n");
  assert.equal(result.changelog, "# Change Log\n\n## 1.0.0 - 2026-12-10\n\n### Fixed\n\n- Last\n\n\n");
});

test("CRLF line endings are read and kept", () => {
  const result = finalizeChangelog(CHANGELOG.replaceAll("\n", "\r\n"), "2.3.2", "2026-12-10");
  assert.equal(result.notes, NOTES);
  assert.equal(result.changelog, RELEASED.replaceAll("\n", "\r\n"));
});

test("a missing Unreleased section fails", () => {
  assert.throws(() => prepare({ changelog: RELEASED }), /no "## \[Unreleased\]" section/);
});

test("an empty Unreleased section fails, even with subheadings", () => {
  const empty = "# Change Log\n\n## [Unreleased]\n\n## 2.3.0 - 2026-11-25\n\n- Old\n";
  const headingsOnly = "# Change Log\n\n## [Unreleased]\n\n### Changed\n\n### Fixed\n\n## 2.3.0 - 2026-11-25\n";
  assert.throws(() => prepare({ changelog: empty }), /has no entries/);
  assert.throws(() => prepare({ changelog: headingsOnly }), /has no entries/);
  const commentOnly = "# Change Log\n\n## [Unreleased]\n\n### Changed\n\n<!-- Add entries\n here -->\n\n## 2.3.0 - 2026-11-25\n";
  assert.throws(() => prepare({ changelog: commentOnly }), /has no entries/);
});

test("an existing tag fails", () => {
  assert.throws(() => prepare({ tags: ["v1.0.1", "v2.3.2"] }), /tag v2\.3\.2 already exists/);
});

test("a version that already has a changelog section fails", () => {
  const changelog = CHANGELOG.replace("## 2.3.0 - 2026-11-25", "## 2.3.2 - 2026-11-25");
  assert.throws(() => prepare({ changelog }), /already has a section for 2\.3\.2/);
});

test("package.json keeps its layout and gets the new version", () => {
  const release = prepare();
  assert.equal(release.packageJson, PACKAGE_JSON.replace('"2.3.1"', '"2.3.2"'));
  assert.equal(setPackageVersion('{"version":"1.0.0"}', "1.0.1"), '{\n  "version": "1.0.1"\n}');
});

test("finishing a published release takes its version and checks its notes", () => {
  const release = prepare({ bump: undefined, version: "2.3.2", expectedNotes: NOTES });
  assert.equal(release.changelog, RELEASED);
  assert.throws(
    () => prepare({ bump: undefined, version: "2.3.2", expectedNotes: "### Fixed\n\n- A fix\n" }),
    /no longer matches the notes published with 2\.3\.2/,
  );
  assert.throws(
    () => prepare({ bump: undefined, version: "2.3.1", expectedNotes: NOTES }),
    /isn't newer than package\.json's version 2\.3\.1/,
  );
});

test("a released section can be read back with its date", () => {
  assert.deepEqual(extractSection(RELEASED, "2.3.2"), { date: "2026-12-10", notes: NOTES });
  assert.deepEqual(extractSection(RELEASED, "2.3.0"), { date: "2026-11-25", notes: "### Added\n\n- Armada Light\n" });
  assert.throws(() => extractSection(RELEASED, "2.3.1"), /no "## 2\.3\.1 - YYYY-MM-DD" section/);
});

// The CLI against a scratch repository whose origin is a local bare repository. Git ignores the
// user's and the system's config, so signing or hooks set there don't reach the scratch commits.
const GIT_ENV = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };

function scratchRepo(t) {
  const dir = mkdtempSync(join(tmpdir(), "release-prepare-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const origin = join(dir, "origin.git");
  const work = join(dir, "work");
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV });
  git(dir, "init", "--quiet", "--initial-branch=master", "--bare", origin);
  git(dir, "init", "--quiet", "--initial-branch=master", work);
  git(work, "remote", "add", "origin", origin);
  writeFileSync(join(work, "package.json"), PACKAGE_JSON);
  writeFileSync(join(work, "CHANGELOG.md"), CHANGELOG);
  git(work, "add", ".");
  git(work, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "--quiet", "-m", "init");
  git(work, "push", "--quiet", "origin", "HEAD");
  return { work, git };
}

function run(cwd, ...args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8", env: GIT_ENV });
}

test("the CLI writes the files and notes and prints the version", (t) => {
  const { work } = scratchRepo(t);
  const result = run(work, "--bump", "patch", "--notes-out", "notes.md");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "2.3.2\n");
  assert.equal(readFileSync(join(work, "notes.md"), "utf8"), NOTES);
  assert.match(readFileSync(join(work, "CHANGELOG.md"), "utf8"), /^## 2\.3\.2 - \d{4}-\d{2}-\d{2}$/m);
  assert.equal(JSON.parse(readFileSync(join(work, "package.json"), "utf8")).version, "2.3.2");
});

test("the CLI refuses a tag that exists on origin and leaves the files alone", (t) => {
  const { work, git } = scratchRepo(t);
  git(work, "tag", "v2.4.0");
  git(work, "push", "--quiet", "origin", "v2.4.0");
  const result = run(work, "--bump", "minor", "--notes-out", "notes.md");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /tag v2\.4\.0 already exists/);
  assert.equal(readFileSync(join(work, "CHANGELOG.md"), "utf8"), CHANGELOG);
  assert.equal(readFileSync(join(work, "package.json"), "utf8"), PACKAGE_JSON);
});

test("the CLI finishes a published release from its extracted notes", (t) => {
  const { work } = scratchRepo(t);
  writeFileSync(join(work, "published-CHANGELOG.md"), RELEASED);
  const extracted = run(work, "--extract", "2.3.2", "--changelog", "published-CHANGELOG.md", "--notes-out", "published.md");
  assert.equal(extracted.status, 0, extracted.stderr);
  assert.equal(extracted.stdout, "2026-12-10\n");
  const result = run(
    work, "--version", "2.3.2", "--date", "2026-12-10", "--expect-notes", "published.md", "--notes-out", "notes.md",
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(work, "CHANGELOG.md"), "utf8"), RELEASED);
});
