# Open Questions & Decisions

## Decided
| # | Question | Decision |
|---|---|---|
| 1 | Breakfast weekday | **Thursday**. Reminder every Tuesday unless that Thursday is skipped (holiday). |
| 2 | RSVP deadline | **Wednesday 5:00pm ET** |
| 3 | Ordering window | **No automatic window.** Chelsea opens and closes ordering by hand. Some Thursdays (e.g. bagels) have ordering off. |
| 4 | Reminder time | **Tuesday 10:00am ET** |
| 5 | Slack channel | **#108state** |
| 6 | Walk-ins | **Yes**, including unscheduled coworkers and guests such as clients. |
| 7 | Sponsor shape | ~~A team, or one or two people.~~ Superseded by #52: one sponsor per sponsorship. |
| 8 | Headcount visibility | **Visible to everyone.** |
| 9 | Menu | ~~A Menu tab~~ → superseded by #20: Chelsea sets each Thursday's menu item on the Schedule; people sponsor it by adding their names. |
| 10 | Organizers | **Just Chelsea.** |
| 11 | Hosting/DB | **Vercel + Neon.** |
| 12 | Meaning of a name next to a menu item | **They pay $30 to Chelsea.** Chelsea checks off when paid. |
| 13 | Who can add names to menu items | **Anyone.** |
| 14 | RSVP visibility | **Names and numbers visible to everyone.** |
| 15 | Source of truth when docs and design disagree | **The design** (`design/Breakfast Club.dc.html`). |
| 16 | Sponsorship is per menu item | **Yes** — no "sponsor the whole week". (design) |
| 17 | ~~Two people or a team on one sponsorship~~ | Superseded by #53: **each sponsor gives $30**. |
| 18 | More than one sponsorship per item | **Yes, up to the Thursday's sponsors-needed count** (default 1). (design) |
| 19 | Payment status visibility | **Chelsea + the sponsor only; never in Slack.** (design) |
| 20 | Menu items per Thursday | **One**, edited inline on the Schedule; no Menu page. (design) |
| 21 | Kitchen queue visibility | **Everyone can watch; only Chelsea moves orders.** Route `/kitchen/[id]`. (design) |
| 22 | Cancel a Thursday | **Not in the design** — Skip/Restore only for MVP. |
| 23 | Item options (e.g. egg style) | **Seed/DB-only for MVP.** The order form shows them; there's no editor screen. |
| 24 | Screen sizes | **Desktop-first**, matching the design. Responsive down to phone width: the left nav becomes a **hamburger menu**, and the kitchen queue's **cooking animation is hidden** on phones. |

### Decided 2026-10-07 (grilling session)
| # | Question | Decision |
|---|---|---|
| 25 | Hosting account | **Chelsea's personal Vercel (Hobby) account.** Hobby is "non-commercial, personal use only" — revisit if that becomes a problem. |
| 26 | Database | **Neon via the Vercel Marketplace.** Neon branch `main` = live app; branch `dev` = local `.env` and preview deploys. |
| 27 | Seed data | **Dev only.** `db:seed` refuses to run unless `ALLOW_SEED=true` and never in production. Live members come only from Slack sign-in; the organizer comes from `ORGANIZER_SLACK_IDS`. |
| 28 | Who can sign in | **Anyone who is a member of #108state** (public channel). Checked with `conversations.members` (scope `channels:read`) at sign-in and re-checked every few hours; leavers are signed out, their history stays. |
| 29 | Guests & Slack Connect users | Slack app has **public distribution on** (unlisted) so external users can sign in if their org allows it. Workspace guests are likely blocked by Slack itself. Anyone who can't sign in is **entered by name** by Chelsea. Test with a real guest and a real external account. |
| 30 | Slack app | Chelsea creates it now and requests admin approval in parallel. |
| 31 | Organizer access | **Only Chelsea's account.** No role toggle; one nav = member pages + Thursdays, Payments, Settings. |
| 32 | Signing in during development | A **"Sign in as…" picker** of seed members, **local dev only** (never in production). Seed Chelsea is the only organizer in it. |
| 33 | When a Thursday is done | Ordering weeks: when **Chelsea closes ordering** (she can reopen that day). Home keeps showing that Thursday until **midnight NY**, then moves on and the event becomes `COMPLETED`. Ordering-off weeks complete automatically at midnight NY. |
| 34 | Forgotten close | "Still open" warning on Thursday afternoon, then **auto-close at midnight NY** with a "closed automatically" note. |
| 35 | Creating Thursdays | Topped up to **8 weeks ahead** whenever Schedule/Thursdays loads or the reminder cron runs. Chelsea can go further with **Add next Thursday** (Thursdays only). |
| 36 | Reminder timing (Hobby cron is daily, ±59 min) | **Two Tuesday crons, 14:00 and 15:00 UTC**; the first run at/after 10:00 NY posts (`reminderSentAt` guard). Lands **10:00–10:59 ET**; Settings shows "Tuesday, 10–11am ET". |
| 37 | Walk-in name box | **Suggests members as you type**; a name not picked becomes a guest. |
| 38 | RSVP after the deadline | Buttons **shown disabled** with "RSVPs closed Wed 5pm". |
| 39 | Tests | **Vitest** for rules and logic from M0; **Playwright** end-to-end from M2 (moved up from M3 to verify the Skip flow). |
| 40 | Workflow | **One branch + PR per milestone**, reviewed and merged by Chelsea. |

### Decided 2026-10-07 (later)
| # | Question | Decision |
|---|---|---|
| 41 | ~~Sign-in while the Slack app can't be created~~ (superseded by #42) | **Google SSO for now.** Only verified Google accounts on `ALLOWED_EMAIL_DOMAINS` (default `jahnelgroup.com`) can sign in; members are matched by email. **cmerrill@jahnelgroup.com** is the organizer (`ORGANIZER_EMAILS`); everyone else is a member. The #108state gate (#28) and Slack sign-in stay in the code, off until `AUTH_SLACK_ID`/`AUTH_SLACK_SECRET` are set. Supersedes #28/#29 until then. |
| 42 | Sign-in method | **Slack only** (2026-10-08). One Slack app gives Sign in with Slack and the reminder bot. Google sign-in is removed; no Google key needed. Only **#108state** members can sign in (#28); the organizer is set by **`ORGANIZER_SLACK_IDS`** (Chelsea's Slack user ID). Until the Slack app exists, only the local dev picker signs anyone in. |
| 43 | Organizer editing other people's RSVPs | **Not for now.** Chelsea can change her own RSVP after the deadline, but not anyone else's; no screen for it. Visitors without the app are a separate thing she *can* write in (#58). |
| 44 | Cancel a Thursday (vs. Skip) | **Not needed — Skip covers it.** `CANCELLED` stays in the schema, unused. |
| 45 | More than one menu item / item-options editor | **Not needed.** One menu item per Thursday. The order form's free-text box is labelled **"Customize"** (was "Notes (allergies, no cheese...)") and covers choices like egg style; item options stay DB-only (#23). |
| 46 | Removing finished orders | **Chelsea can Delete an order once it's Picked up** (kitchen card, with a confirm). Organizer-only, enforced on the server; other statuses can't be deleted (Placed orders can still be Cancelled). |
| 47 | Name of the kitchen board | **"Kitchen queue"** for everyone (was the design's "Kitchen view"). Route stays `/kitchen/[id]`. |
| 48 | After placing an order | Members are **redirected to the kitchen queue** to watch their order (was: back to Home). Cancelling still returns Home. |
| 49 | Headcount in the Tuesday reminder | **Removed** — the Slack message no longer has a "Headcount so far" line (the Settings preview matches). Headcount still shows in the app. |
| 50 | "Your order is ready" | **Slack DM to the member when their order moves Cooking → Ready** (needs only `chat:write`). Guests and seed members are skipped; sent after the kitchen tap responds, only if the order is still Ready; Picked up / ← Back don't re-send. Turn on **App Home → Messages Tab** in the Slack app so people see it. |
| 51 | In-app help | **App Guide** page at `/guide`, linked at the bottom of the nav for everyone. Same content as the shared guide artifact; the "For Chelsea" section shows only to the organizer. |
| 52 | Who a sponsorship is | **Just the person who pressed *Sponsor this*** (no more Just me / Me + someone / A team), or a name Chelsea types in on the Schedule. Old team / two-person rows still display. |
| 53 | What each sponsor pays, and how | **Each sponsor gives Chelsea $30** — one sponsor gives $30; two sponsors each give $30. Pay by **cash or Venmo @Chelsea-Merrill-1** (shown after sponsoring, on Home → My sponsorships, and in the App Guide). |
| 54 | "My usual" reorder, shopping list | **Not planned.** |
| 55 | "Ordering is open" Slack post | **Chelsea types the message each week** when she opens ordering (what to put in Customize depends on the breakfast). Optional **Post to #108state** (ticked on the first open, unticked on a reopen); a **Place your order** button. The message also shows on the order form as **From Chelsea**. |
| 56 | Unpaid-sponsor reminder | **Slack DM every Wednesday at 11am ET** to each sponsor not yet marked Paid, listing every unpaid sponsorship for that week's Thursday or earlier (skipped/cancelled weeks don't count) and how to pay (cash or Venmo @Chelsea-Merrill-1). Repeats weekly until Chelsea marks it Paid. Names Chelsea typed in (no Slack account) and seed members get nothing. Two Wednesday crons (15:00 and 16:00 UTC) for EDT/EST; `paymentReminderSentAt` on the Thursday stops a second send. Never posted in the channel. |
| 57 | Testing before production | **A `staging` environment** (2026-10-15): the `staging` git branch deploys as a Vercel preview on the Neon `dev` database, signs in with Slack, and posts to the public **#breakfast-club-test** channel. Feature PRs go into `staging`; `staging` → `main` releases to production. Outside production the app refuses to post to #108state. See `docs/environments.md`. |
| 58 | Visitors who'll be in on Thursday | **Chelsea writes in guest RSVPs** (2026-12-08) on the Home *This Thursday* card → *Guests coming* → *+ Add guest*, by name (e.g. "Client – Acme"), anytime before the Thursday is over (the Wednesday deadline doesn't apply to her). A guest RSVP is always a Yes, shows in **In:** as "Name (guest)" for everyone, and counts in the headcount; × removes it. If the guest later gets a kitchen order under the same name (case-insensitive), they aren't counted twice as a walk-in. Same name twice for one Thursday is refused. Still no editing of **members'** RSVPs (#43). |
