#!/usr/bin/env node
// Prepares a release for .github/workflows/release.yml: picks the next version, renames
// CHANGELOG.md's "## [Unreleased]" heading to "## X.Y.Z - YYYY-MM-DD", sets package.json's version,
// and writes the section's body as the release notes.
//
//   node scripts/release-prepare.mjs --bump patch|minor|major --notes-out <file>
//   node scripts/release-prepare.mjs --version X.Y.Z --date YYYY-MM-DD --expect-notes <file> --notes-out <file>
//   node scripts/release-prepare.mjs --extract X.Y.Z --changelog <file> --notes-out <file>
//
// The first form is a normal release. The second finishes a release whose .vsix is already on a
// store: it takes the version and date from that .vsix and checks that the Unreleased section still
// holds exactly the published notes. The third reads a released section out of a changelog, such as
// the one inside a published .vsix, and prints its date.
//
// The first two forms fail if the tag vX.Y.Z already exists on origin, and print the version on
// stdout. Files are read and written in the current directory.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const UNRELEASED = /^## \[Unreleased\]\s*$/;
const LEVEL_2 = /^## /;

export class ReleaseError extends Error {}

function parseVersion(version) {
  const match = SEMVER.exec(version);
  if (!match) throw new ReleaseError(`"${version}" isn't a plain X.Y.Z version`);
  return match.slice(1, 4).map(Number);
}

function compareVersions(a, b) {
  const [pa, pb] = [parseVersion(a), parseVersion(b)];
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

export function bumpVersion(version, bump) {
  const [major, minor, patch] = parseVersion(version);
  switch (bump) {
    case "major": return `${major + 1}.0.0`;
    case "minor": return `${major}.${minor + 1}.0`;
    case "patch": return `${major}.${minor}.${patch + 1}`;
    default: throw new ReleaseError(`bump must be patch, minor or major, not "${bump}"`);
  }
}

// Trims blank lines from both ends of a block of lines and joins them with "\n".
function trimLines(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === "") start++;
  while (end > start && lines[end - 1].trim() === "") end--;
  return lines.slice(start, end).join("\n");
}

// Finds the level-2 section whose heading matches `heading`. Returns the heading's line index, the
// index of the line after the section, and the section's body with blank edge lines trimmed.
function findSection(lines, heading) {
  const start = lines.findIndex((line) => heading.test(line));
  if (start === -1) return null;
  let end = lines.findIndex((line, i) => i > start && LEVEL_2.test(line));
  if (end === -1) end = lines.length;
  return { start, end, body: trimLines(lines.slice(start + 1, end)) };
}

// A section counts as empty when it holds nothing but blank lines, subheadings and HTML comments.
function hasEntries(body) {
  const text = body.replace(/<!--[\s\S]*?-->/g, "");
  return text.split("\n").some((line) => line.trim() !== "" && !/^#{3,} /.test(line));
}

export function finalizeChangelog(changelog, version, date) {
  if (!DATE.test(date)) throw new ReleaseError(`"${date}" isn't a YYYY-MM-DD date`);
  const lines = changelog.split(/\r?\n/);
  const section = findSection(lines, UNRELEASED);
  if (!section) throw new ReleaseError('CHANGELOG.md has no "## [Unreleased]" section');
  if (!hasEntries(section.body)) {
    throw new ReleaseError('CHANGELOG.md\'s "## [Unreleased]" section has no entries');
  }
  const released = new RegExp(`^## ${version.replaceAll(".", "\\.")}( |$)`);
  if (lines.some((line) => released.test(line))) {
    throw new ReleaseError(`CHANGELOG.md already has a section for ${version}`);
  }
  lines[section.start] = `## ${version} - ${date}`;
  // Only the heading line changes, so the file keeps its line endings
  const eol = changelog.includes("\r\n") ? "\r\n" : "\n";
  return { changelog: lines.join(eol), notes: `${section.body}\n` };
}

export function extractSection(changelog, version) {
  parseVersion(version);
  const heading = new RegExp(`^## ${version.replaceAll(".", "\\.")} - (\\d{4}-\\d{2}-\\d{2})\\s*$`);
  const lines = changelog.split(/\r?\n/);
  const section = findSection(lines, heading);
  if (!section) throw new ReleaseError(`the changelog has no "## ${version} - YYYY-MM-DD" section`);
  return { date: heading.exec(lines[section.start])[1], notes: `${section.body}\n` };
}

// Sets the top-level "version" of package.json, keeping its two-space layout and final newline.
export function setPackageVersion(packageJson, version) {
  const data = JSON.parse(packageJson);
  data.version = version;
  return JSON.stringify(data, null, 2) + (packageJson.endsWith("\n") ? "\n" : "");
}

// Works out the release from the repository's files. `tags` lists the tag names that exist.
//   bump: patch | minor | major, for a normal release.
//   version, expectedNotes: for finishing an already-published release.
export function prepareRelease({ packageJson, changelog, tags, date, bump, version, expectedNotes }) {
  const current = JSON.parse(packageJson).version;
  if (typeof current !== "string") throw new ReleaseError("package.json has no version");
  let next;
  if (version !== undefined) {
    parseVersion(version);
    if (compareVersions(version, current) <= 0) {
      throw new ReleaseError(`${version} isn't newer than package.json's version ${current}`);
    }
    next = version;
  } else {
    next = bumpVersion(current, bump);
  }
  const tag = `v${next}`;
  if (tags.includes(tag)) throw new ReleaseError(`tag ${tag} already exists`);
  const result = finalizeChangelog(changelog, next, date);
  if (expectedNotes !== undefined && result.notes.trim() !== expectedNotes.trim()) {
    throw new ReleaseError(
      `CHANGELOG.md's Unreleased section no longer matches the notes published with ${next}. ` +
        `Make the release commit by hand: rename "## [Unreleased]" to "## ${next} - ${date}", move ` +
        `the newer entries under a new "## [Unreleased]" heading above it, and set package.json's ` +
        `version to ${next}. Push it to master with the tag ${tag}, then run the workflow with ` +
        `version ${next} again.`,
    );
  }
  return {
    version: next,
    tag,
    packageJson: setPackageVersion(packageJson, next),
    changelog: result.changelog,
    notes: result.notes,
  };
}

function remoteTags() {
  const out = execFileSync("git", ["ls-remote", "--tags", "--refs", "origin"], { encoding: "utf8" });
  return out
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t")[1].replace(/^refs\/tags\//, ""));
}

function main(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      bump: { type: "string" },
      version: { type: "string" },
      date: { type: "string" },
      "expect-notes": { type: "string" },
      extract: { type: "string" },
      changelog: { type: "string" },
      "notes-out": { type: "string" },
    },
  });
  const notesOut = values["notes-out"];
  if (!notesOut) throw new ReleaseError("--notes-out is required");

  if (values.extract !== undefined) {
    if (!values.changelog) throw new ReleaseError("--extract needs --changelog");
    const { date, notes } = extractSection(readFileSync(values.changelog, "utf8"), values.extract);
    writeFileSync(notesOut, notes);
    console.log(date);
    return;
  }

  if ((values.bump === undefined) === (values.version === undefined)) {
    throw new ReleaseError("pass either --bump or --version");
  }
  if (values.version !== undefined && (!values.date || !values["expect-notes"])) {
    throw new ReleaseError("--version needs --date and --expect-notes");
  }
  const release = prepareRelease({
    packageJson: readFileSync("package.json", "utf8"),
    changelog: readFileSync("CHANGELOG.md", "utf8"),
    tags: remoteTags(),
    date: values.date ?? new Date().toISOString().slice(0, 10),
    bump: values.bump,
    version: values.version,
    expectedNotes: values["expect-notes"] && readFileSync(values["expect-notes"], "utf8"),
  });
  writeFileSync("package.json", release.packageJson);
  writeFileSync("CHANGELOG.md", release.changelog);
  writeFileSync(notesOut, release.notes);
  console.log(release.version);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof ReleaseError)) throw error;
    console.error(`release-prepare: ${error.message}`);
    process.exit(1);
  }
}
