---
title: Guests ask, the owner decides — splitting AI staff permissions by account
description: When an account other than the owner asks the AI staff for work, it no longer becomes a task right away. It goes to the owner's inbox first. I swapped the tool set and checked the account tier on the server.
date: 2026-12-05
category: security
project: ai-office
order: 17
draft: false
---

## The problem

‘TeraBlack School Office’ is a web app where you sign in with Google and hand work to AI staff. Accounts have three tiers: owner, pro and general.

Once I opened it to portfolio visitors, a problem showed up. Signed in as pro or general, the staff still called the visitor **“boss”** and put their requests straight onto the task board. Anyone who walked in could create company work.

## The rule: guests ask, the owner decides

I made it work like a real office.

1. **Any account that is not the owner is a guest.** Staff greet them politely as a guest.
2. When a guest asks for work, **no task is created.** The request goes to the owner's inbox.
3. Only when the owner **approves** does it land on the board for the assigned staff. A rejection comes with a reply.
4. Guests follow status, replies and deliverables under **“📨 My requests”**.

## Block it with tools, not prompts

As I learned with the GitHub integration, a prompt saying “don't turn guest requests into tasks” is not enough. So in a guest conversation **the tools handed to the model are different.**

- Owner conversation: board tools (create task, change status, save deliverables), plus GitHub tools for developers
- Guest conversation: **only** `request_to_owner`

```ts
export async function runGuestTool(block, guest, staffId) {
  if (block.name !== 'request_to_owner')
    return { result: `${block.name} is not available in guest conversations.`, isError: true };
  const p = GuestRequestInput.safeParse(block.input);   // title ≤ 80, detail ≤ 2000, staff id
  if (!p.success) return { result: `Invalid input: ${p.error.issues[0]?.message}`, isError: true };
  const req = await requestStore().create(guest, { staffId: p.data.assignee ?? staffId, ...p.data });
  return { action: { type: 'guest_request', request: forGuest(req) }, result: 'Sent to the owner’s inbox.' };
}
```

If the model sends any other tool name, the server refuses it and returns an error. The guest instructions say to confirm one or two things (goal, scope, deadline) and then file the request, and never to promise approval, prices or dates on the owner's behalf.

## Check the tier on the server

Hiding buttons in the browser is not enough, because anyone can call the API directly. The tier comes from the sign-in cookie and is **checked on the server for every request.**

| API | Owner | Guest |
|---|---|---|
| Staff chat | Board and GitHub tools | `request_to_owner` only |
| “Let staff handle it”, all-hands meeting | Allowed | 403 |
| Request list | All | Own requests only |
| Approve, reject, notify done | Allowed | 403 |

Requests returned to guests drop the email field. Guests never see other guests' requests or the internal board.

## Limiting the flood

Requests cross accounts, so they live in the server database (Neon Postgres). With cost and spam in mind there are limits:

- **5** requests waiting for the owner at a time
- **20** requests per day

Past a limit, the tool returns the reason (“5 requests are already waiting for the owner”), and the staff member passes it on to the guest.

## Tests

- Board and GitHub tools are **never sent** in guest conversations, and other tool names are refused
- Guests get 403 from the handle-it, meeting and approval APIs
- The 5-pending limit, and that staff pass the reason on to the guest
- End to end: a guest asks → the owner approves → the task appears on the board → the done notice and deliverable show up in the guest's “My requests”

## What I learned

- “Who is talking” is not for the model to judge. **The server decides and tells it**, and the prompt and tool list differ by tier.
- When splitting permissions, **cutting the allowed actions down to one** was the simplest and safest move. Guest-facing staff can only pass a request along.
- The approval step made the app more fun to use. Opening the request inbox in the morning feels like a real office.
