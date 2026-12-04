---
title: Letting AI staff use GitHub — write access, but never to main
description: The AI developers in my virtual office now read real repositories and open pull requests. I cut the tools down to three, blocked repos and paths on the server, and made every change a new branch plus a PR.
date: 2026-12-04
category: security
project: ai-office
order: 16
draft: false
---

## The problem

TeraBlack School Office is a web app where you hand work to 21 AI staff on a 2D pixel-art school campus. Staff use Claude API tool calls to update the task board and save deliverables.

But when I asked a developer to “change the colour of the done button”, they only **showed example code**, and the real app stayed the same. Using it myself, I kept asking whether the staff were really doing anything. So I connected the development staff to **real GitHub repositories** and let them propose changes.

The catch is that this gives an AI **write access**. A mistake could change the main branch, CI settings or signing keys.

## Principle: narrow what it can do first

1. **Only three tools**: list files, read a file, open a pull request. There are no tools to merge, delete or change settings.
2. **Never write to main**: every change is committed to a new `ai-office/<staff>-…` branch and opened as a PR. A person decides on GitHub whether to merge.
3. **The server enforces it**: instead of asking the model not to, the server code checks the allowed repos and paths.
4. **Limit who gets the tools**: they go to the model only for the owner account, a development-department staff member, and a work conversation.

## Blocking paths on the server

Whatever path the model sends, the server checks it first.

```ts
export function blockedPath(path: string): string | null {
  const p = path.trim();
  if (!p || p.startsWith('/') || p.split('/').some((s) => s === '..' || s === '.' || s === '') || p.includes('\\'))
    return 'Invalid path.';
  if (/^\.github\/workflows\//i.test(p)) return 'GitHub Actions workflows cannot be changed.';
  if (/(^|\/)\.env(\.|$)/i.test(p) && !/\.env\.example$/i.test(p)) return 'Secret files (.env) cannot be changed.';
  if (/\.(jks|keystore|p12|pem|key)$/i.test(p) || /(^|\/)(google-services\.json|GoogleService-Info\.plist|key\.properties)$/i.test(p))
    return 'Signing keys and secret config files cannot be changed.';
  return null;
}
```

- Paths that use `..` to point outside the repository are rejected.
- Workflow files are blocked for a reason: whoever can edit a workflow can add code that reads secrets inside CI.
- The reason for a refusal goes back to the model as a tool error. The staff member then tells the owner, “please change this file yourself”.

Only the repositories listed in the `GITHUB_REPOS` environment variable are allowed. A PR is capped at 30 files, 300 KB each, 1 MB in total.

## Opening a PR without touching main

I used the **Git Data API** instead of the per-file Contents API. That puts several files in one commit, and the default branch ref is only ever read.

```text
GET  /repos/{repo}                    default branch name
GET  /git/ref/heads/{main}            latest commit on main (read only)
GET  /git/commits/{sha}               its tree
POST /git/trees      base_tree + changed files (deletes use sha: null)
POST /git/commits    parent = latest commit on main
POST /git/refs       refs/heads/ai-office/seoyeon-…   ← new branch
POST /pulls          head = new branch, base = main
```

A note is added to the end of every PR body: this is a change proposed by an AI staff member, please review before merging. The PR link is also kept in the in-game deliverables archive.

## Least privilege for the token too

- I used a **fine-grained personal access token** limited to the connected repositories.
- It has only Contents read/write, Pull requests read/write and Metadata read. No Workflows or Administration permissions.
- The token lives only in a server environment variable and is never sent to the browser.

I made a mistake during setup: I shared a screenshot of the page that showed the new token. A token exposed like that has to be **deleted and reissued right away**. I also set it to expire in 90 days instead of never.

## Tests

To keep real GitHub out of the tests, I wrote a **fake GitHub API server**. The real Claude SDK requests went to a fake Claude server.

- After the list → read → PR flow, the test checks that **files on main are unchanged**. Only the new branch should have the changes.
- For a pro account, staff outside the development department, or lounge small talk, the GitHub tools are not passed to the model at all.
- An unlisted repository, a workflow change and a 403 permission error each come back as tool errors, and no branch is created.

## What I learned

- When you give an AI access, “don't do that” in a prompt is not a safeguard. The real boundaries are **blocking rules in server code and a least-privilege token**.
- The simplest way to build “a person gives final approval” into the system was the **pull request**. The AI proposes; a person merges.
- On the day it went live, Seoyeon (the lead developer on staff) read the real repository, flagged committed Firebase config files and even advised restricting the API keys to the app, since the repository is public. That felt like a staff member who actually works.
