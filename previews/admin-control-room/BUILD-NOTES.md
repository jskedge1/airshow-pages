# Site control room: build notes

This folder is a working preview. Nothing in it talks to the live site. Every person, email and message is made up, and `api.js` is a stand in that keeps its data in the browser (localStorage key `ukagControlRoom4`).

To wire it up, replace the body of `CR.api(action, payload)` in `api.js` with a call to the real backend. Every screen goes through that one function, and it expects `{ ok, data, error }` back. The action names below are the ones `velo/page-code/site-admin.js` uses today, wherever one exists.

## How to read the table

* **Has it**: the backend function is in this repo and was read while building this.
* **Part**: a function exists but does less than the screen now asks of it.
* **New**: nothing in the repo does this yet.

## Chat

| Action the screen calls | Live backend today | What is needed |
|---|---|---|
| `message` {memberId, body} | Has it: `hq.web.js` `sendMemberMessage` (MemberChats, MemberMessages, body up to 2000) | Part: photo and quoted reply fields are new. Refusing when the person is blocked, closing or has chat off is new |
| `roomMessage` {roomId, body} | New for admin. `hub.web.js` has member side `sendGroupMessage` for trip groups | Admin posting in a room, plus room records for team and crew rooms |
| `messageMany` {ids, body} | New | Loop over `sendMemberMessage` on the server, skipping blocked, closing, chat off and duplicates, and return who was left out |
| `createRoom` {ids, name, body} | New | New collection for rooms and members |
| `retryMessage` {threadId, msgId} | New | Needs a message id made on the device so a retry can never send twice |
| `chatNote` {threadId, body} | New | New collection AdminNotes (never shown to members) |
| `chatState` {id, unread, pinned, closed, snoozedUntil} | New | New fields on MemberChats, admin side only |
| `replied` {box, id} | Has it: `command.web.js` `markReplied` | None |
| `clearChat` {chatId} | Has it: `hq.web.js` `clearChatReported` | None |
| `openChatReport` {chatId} | Part: `hq.web.js` `getReportedChats` returns the reports | Writing "opened" to the log is new. Returning only the reported messages and a few around them is new and matters for privacy |
| reading the inbox | Has it: `hq.web.js` `getInbox` | Part: drafts, Seen state and typing are new |
| `_openChat`, `_incoming`, `_seen` | Preview only | These fake the other person. Delete them when wiring up |

Unverified: `forum-live.js` calls `listChats`, `getChat`, `sendMessage`, `hideChat` and `reportChat`, but no backend for those is in `velo/` in this repo. Check the live site before relying on member to member chat.

## People

| Action | Live backend today | What is needed |
|---|---|---|
| reading the list | Has it: `hq.web.js` `getMembersAdmin` | None |
| `memberStatus` {id, status active, paused, blocked or deleting, reason, typed} | New. Only `setForumBlocked` exists, and it is forum only | New fields on the member record. Deleting needs a 14 day hold and a job that removes the data afterwards |
| `memberNote` {id, text} | New. `team.web.js` `saveTeamNote` is a different thing (a note volunteers see) | AdminNotes collection |
| `saveGroup`, `deleteGroup` | New | New collection SavedGroups |

## Volunteers

| Action | Live backend today | What is needed |
|---|---|---|
| reading | Has it: `team.web.js` `getTeamAdmin` | None |
| `vol` {id, a: on, pause, later} | Has it: `team.web.js` `setVolunteer` | None |
| `decide` {id, a: check, live, change, no, gone, keep, page, note} | Has it: `team.web.js` `decideTeamWork` | None |
| `addReq` {t, show, k, s} | Has it: `addTeamRequest` | None |
| `doneReq` {id}, `upReq` {id} | Has it: `finishTeamRequest`, `moveTeamRequestUp` | None |
| `note` {who, text} | Has it: `saveTeamNote` | None |
| crew cover table | Worked out on the screen from each volunteer's roles and shows | None |

## Forum

| Action | Live backend today | What is needed |
|---|---|---|
| reading | Has it: `hq.web.js` `getForumAdmin` | None |
| `hideItem` {kind, id} | Has it: `command.web.js` `hideForumItem` | None |
| `restoreItem` {kind, id} | Has it: `hq.web.js` `restoreForumItem` | None |
| `clearReports` {kind, id} | Has it: `command.web.js` `clearForumReports` | None |
| `forumBlock` {memberId, blocked} | Has it: `hq.web.js` `setForumBlocked` | Part: the reason field is new |
| `forumAction` {action, id} with approvePost, rejectPost, approveGroup, rejectGroup | Unverified: `hq.js` sends these to `backend/forum.web.js` `adminAction`, and that file is not in this repo | Confirm on the live site |
| `threadState` {id, pinned, locked, group} | New. No pin, lock or move was found | New fields on forum threads |
| `forumSettings` {...} | New | New collection or a settings record |

## Airshow Hub

| Action | Live backend today | What is needed |
|---|---|---|
| reading | Has it: `hq.web.js` `getHubAdmin` | Part: trips by show and crowd reports for admin may need adding to what it returns |
| `upload` {id, a: live or remove} | Has it: `hq.web.js` `decideUpload` | None |
| `groupNotice` {audience, heading, body, link, endsAt} | Has it: `hq.web.js` `sendGroupNotice` (audience all, hub, forum, volunteers, traders) | Part: `endsAt` is new. The 10 second countdown is on the screen only |
| `hideCrowd` {id, hidden} | New. `showday.web.js` has member side crowd reports only | Admin hide flag |

## Show Day

| Action | Live backend today | What is needed |
|---|---|---|
| `saveOrder` {show, order} | New. `showday.web.js` only reads programmes and takes member uploads | In the real thing this should stay on the phone (see offline, below), not go to the server |
| `publishOrder` {show} | New | New collection RunningOrders with a live copy and the previous copy |
| `revertOrder` {show} | New | Same collection |

The running order in the preview is example data with generic slots. It is not a real programme.

## Shows and facts

All new. Today the facts live in the page files. Nothing in `velo/backend` stores them.

| Action | What is needed |
|---|---|
| `saveFact` {show, field, value, sourceUrl, confirmed} | New collection ShowFacts. The rule must also be enforced on the server: no official source link, no confirmed fact |
| `factChecked` {show, field} | Same collection |
| `saveStatus` {show, statusTag, statusMessage, sourceUrl} | Same collection |
| `saveLineup`, `lineupStatus`, `removeLineup` | New collection, or the one behind `aircraft-lineups.html` if there is one live |
| `saveNews`, `removeNews` | New collection |

Only facts already in this repo are shown as confirmed (dates, venues and official links from `uk-airshow-calendar.html`, and the one confirmed line up in `aircraft-lineups.html`). Everything else reads as awaiting official confirmation.

## Traders and adverts

| Action | Live backend today | What is needed |
|---|---|---|
| reading | Has it: `traders.web.js` `getAdmin`, `business.web.js` `getAdverts` | None |
| `approveTrader` {id} | Has it: `traders.web.js` `approveTrader` | None |
| `sendBackTrader` {id, note} | Has it: `sendBackTrader` | None |
| `traderStatus` {id, status} | Has it: `setTraderStatus` | None |
| `traderChecked` {id} | Has it: `markChecked` | None |
| `acceptAdvert` {id, amount} | Has it: `business.web.js` `acceptAdvert` | Check the amount field name matches |
| `declineAdvert` {id, note} | Has it: `declineAdvert` | None |
| `approveArtwork` {id} | Has it: `approveArtwork` {id, round} | Send the round too |
| `askForChanges` {id, note} | Has it: `askForChanges` | None |
| `sendPaymentLink` {recordId, recordType} | Has it: `sendPaymentLink` | None |
| `markPaidByHand` {id} | Has it: `markPaidByHand` {id, anyway} | None |
| `renewAdvert` {id} | New | An end date on each advert, and the renewal email |

## Website

| Action | Live backend today | What is needed |
|---|---|---|
| `check` {id, field, value} | Has it: `admin.web.js` `setCheck` | None |
| `publish` | Has it: `admin.web.js` `publishSite` | None |
| `unpublish` {message, backAt} | Part: `unpublishSite` exists | The holding message and the return time are new |
| `saveBanner` {on, text, linkText, link, tone, endsAt} | New | A settings record, and the site master page must read it |
| `setSwitch` {key, on} | New | A settings record, and each part of the site must respect it |
| `saveMenu` {doors} | New | A settings record, and the menu must read it |

## Emails and notices

| Action | Live backend today | What is needed |
|---|---|---|
| reading | Has it: `hq.web.js` `getEmailLog` | None |
| `resendEmail` {id} | Has it: `business.web.js` `resendEmail` {id, second} | None |

## Plans and the activity log

| Action | Live backend today | What is needed |
|---|---|---|
| reading | Has it: `admin.web.js` `getBoard` | None |
| `planStatus` {id, status} | Has it: `setPlanStatus` (Scheduled, Boarding, Delayed, Departed) | None |
| `addPlan`, `addIdea`, `vote`, `schedule` | Has it: `addPlan`, `addIdea`, `voteIdea`, `scheduleIdea` | None |
| `log` {what, type, area} | Has it: `addLogEntry` | None |
| the log writing itself for every action | Part | Each backend function should write its own log line, so the log cannot be skipped |
| `undo` {id} | New | The preview keeps the "before" values on each log line. The real version needs the same, or Undo should be offered only where a reverse call exists (restore, unblock, set live) |

## Today and site settings

| Action | Live backend today | What is needed |
|---|---|---|
| the Today queue | Has it in parts: `hq.web.js` `getAdminHome`, `command.web.js` `getCommand` | One call that returns everything waiting would be faster |
| `putOff` {id, until, title} | New | New collection, admin only |
| `saveReply`, `removeReply` | New | New collection SavedReplies |
| `saveNotify`, `saveQuiet` | New | A settings record, and the email sender must respect it |
| `addAdmin`, `removeAdmin` | New. Today the admin pages use a shared sign in (`login`) | Decide whether helpers get their own sign in before building this |

## Added in the fix round

One rule now sits in front of everything that sends: `CR.canReceive({ personId | thread | ids })` in `api.js`. It answers who can get a chat message right now and who is left out, and why (blocked, account closing, chat turned off by them, no account, or chat switched off for the whole site). `message`, `roomMessage`, `messageMany`, `createRoom`, `retryMessage` and the fake `_incoming` all call it. The real backend needs the same single check on the server, not one per function.

Team and crew rooms no longer keep their own member list. `CR.members(thread)` works it out from the volunteer records, so approving or pausing a volunteer changes the room at once. Forum, trip and my own rooms keep a stored list.

| Action the screen calls | Live backend today | What is needed |
|---|---|---|
| `roomUpdate` {id, name} or {id, add} or {id, remove} | New | Only for rooms I opened. Someone added sees messages from then on |
| `saveGroup` {id, ids} | New | Adds people to a saved group that already exists. `{name, ids}` still starts a new one |
| `addShow` {name, short, officialUrl} | New | A show starts with every fact awaiting official confirmation. Needs the official website |
| `saveEvent` {show, id?, name, start, end, note, url} | New. Dates live in the calendar page data today | Refused without an official link, like any other fact |
| `removeEvent` {show, id} | New | None beyond the above |
| `saveStatus` now keeps `statusSource` | Part | The source link for a status was being thrown away. It is stored and shown now |
| `editPlan` {id, kind, title, detail}, `removePlan` {id, kind} | New | kind is `plan` or `idea` |
| `newPaymentLink` {id} | New | Only for an expired link, and refused while trader payments are switched off |
| `saveQuiet`, banner, notice and offline times | Part | Times are typed on the 24 hour clock and checked by `CR.time` |

Other changes the backend should copy:

* **Undo is per change.** Each undo step remembers the value it wrote. If that value has been changed again since, undo is refused with a plain sentence and nothing moves. Switches, put off items, notes, facts and running orders undo one key at a time, never a whole block of settings.
* **Messages are never cut.** A chat message over 2000 characters is refused with the count. The check runs on the text after the first name is filled in.
* **The first name marker** reads `[first name]`. `CR.fill(text, name)` swaps it (and still accepts the older `{first}`). Stray brackets are refused before a send.
* **Countdown sends** (message several, group notices) wait in a bar of their own with Cancel. They carry across areas and are cancelled by "Start the example again". On a real backend the send should only be queued after the countdown ends.
* **Approve and chat** approves the volunteer, then opens the chat with the "Welcome to the team" saved reply (found by id `sr2`, then by name) loaded in the box. Nothing is sent until I press Send.
* **Page links** in Website use the addresses in `links.js`. A page with no address there is shown without a link.

## Things an ordinary database cannot do by itself

These need more than collections and web functions. Plan them on their own.

* **Scheduled jobs**: banner and notice end times, the site coming back by itself after being offline, snoozed chats and put off items returning, the advert renewal prompt at 14 days, deleting an account after the 14 day hold.
* **Live updates**: new messages appearing without a refresh, Seen, typing, and counts changing by themselves. The preview fakes these with timers. The real thing needs a realtime channel or polling.
* **Push alerts**: telling me on my phone when something lands. Not built. Email is the only alert today.
* **Incoming email**: contact form replies are sent from my own email app, so answers from those people arrive in my inbox, not here. Pulling them into Chat would need an incoming email service.
* **Offline sync**: Show Day edits are kept on the phone and published when I say. In the preview that is localStorage. The real thing needs the same on device store, and a check before publishing that nobody else changed the order in the meantime.
* **Unsendable messages**: "Not sent, try again" needs each message to carry an id made on the device, so the server can ignore a second copy.

## Not verified

* `backend/forum.web.js` is not in this repo, so the forum approve and reject actions are taken on trust from `hq.js`.
* Member to member chat functions (`listChats` and so on) were not found in `velo/`.
* Field names inside payloads were matched to the backend files by reading them, not by calling them.
* Dragging to reorder was checked with a mouse in Chromium only. Touch screens use the up and down arrows, and the drag handle is hidden below 920px.
* Opening a `mailto:` link with a long reply depends on the email app. Very long replies can be cut by some apps, which is why Copy reply stays beside it.
* Only Chromium was used for the checks. Safari and Firefox were not run.
