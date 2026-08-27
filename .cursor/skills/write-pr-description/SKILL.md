---
name: write-pr-description
description: Writes a pull request description following the project PR template. Produces short, meaningful markdown output — not verbose. Use when the user asks to write or draft a PR description for the current branch.
---

# Write PR Description

When invoked, produce a complete PR description in markdown using the structure below. Base every section on the actual diff between the current branch and `develop` (run `git log develop..HEAD --oneline` and `git diff develop...HEAD -- . ':(exclude)*.lock'` to gather context).

## Rules

- **Short and specific.** Each section should be as brief as the content allows. No filler sentences.
- **Business Reason**: one to three sentences maximum. Focus on the *why* — the user or business outcome, not the implementation.
- **Proposed Changes**: a short bullet list (typically 3–6 bullets) summarising the **most important** changes only — grouped by theme or area, not a file-by-file inventory. Do **not** list every touched file. Skip lock files, auto-generated output, and mechanical renames unless they are the point. One bullet may cover several related files (e.g. “Admin routes: colocated GraphQL under `routes/sign-in/` and `routes/dashboard/`”).
- **How to Verify**: numbered steps a reviewer can follow locally. Prefer concrete commands or UI paths over vague instructions.
- **Screenshots or Diagrams**: include a Mermaid diagram if the change involves a data flow, sequence, or architecture shift. Otherwise write `_No visual changes._`
- Never invent details not supported by the diff. If a section has nothing meaningful to say, write a single italicised note explaining why (e.g. `_No UI changes — server-only._`).

## Output format

Output the PR description as a raw markdown code block so the user can copy it directly. Do not wrap it in prose or add commentary before or after — just the markdown.

---

## Template to fill

```markdown
## Business Reason

<one–three sentences: the business or product motivation>

## Proposed Changes

- <theme or area>: <what changed and why it matters — not an exhaustive file list>

## How to Verify

1. <concrete step>

## Screenshots or Diagrams

<Mermaid diagram or screenshots, or _No visual changes._>
```
