# Stitch UI prototype

The current reference is [the updated Stitch archive](stitch_expense_tracker_ui_design.zip), including its ten HTML designs, embedded artwork, and `wdm_spend_tracker_design_system.md`. It replaces the earlier five-screen archive and the improvised authentication layout. The user requested one working prototype using these designs, with no design rounds or variant picker.

## Flow and routes

The main flow is Welcome 1 → Welcome 2 → Welcome 3 → Email address → OTP → Home. Skip goes to login, not past verification. Returning-user entry is available directly at `/login`.

| Route | Reference | Working prototype behavior |
| --- | --- | --- |
| `/` | Welcome | Supplied intro artwork, WDM logo, Hinglish greeting, Skip, progress, and Next. |
| `/welcome-2` | Welcome 2 | Piggy-bank artwork above a black sheet; selectable tracking-focus chips. |
| `/welcome-3` | Welcome 3 | Mint background, balance artwork, Back, progress, and enter button. |
| `/login` | Email OTP login, address state | Supplied key illustration, email address input, validation, and live code request. |
| `/verify` | Email OTP login, code state | Six code boxes, paste/backspace handling, Change email, resend timer, and provider verification. |
| `/home` | Home | Mint summary calculated from the local ledger, period selectors, History entry, and pastel spend rows. |
| `/analytics` | Analytics goals | Peach chart, striped bars, solid selected bar, white value tooltip, Spending/Income, pie view, upcoming reminders, and three savings goals. |
| `/budgets` | Budgets | Monthly summary, income and budget-limit editor, category progress cards, and create/edit budget forms. |
| `/aidvice` | AIdvice | Advice deck, habit cards, and reversible sample action states. |
| `/settings` | Settings accounts | Account selection and editing, profile, preferences, Weekly recap, export, and reset. |
| `/log-spend` | Manual spend entry | Recipient selection, decimal keypad, account/category/payment-time selection, and local save. |
| `/history` | Functional extension | Search, account/source/review filters, and ordering by payment or read time. |
| `/transaction/[id]` | Functional extension | Source timestamps, original values, persistent edit history, and corrections. |

The ten Stitch designs produce eleven base routes because login and OTP are separate states. The first functional increment adds History and transaction detail while retaining the five-tab navigation. The persistent bottom tabs are **Home, Analytics, Budgets, AIdvice, Settings**, in that order. Onboarding, login, verification, and manual entry do not show the tab bar. `/expense` remains a redirect to `/home`.

Home's action row is SMS import, daily bank-statement upload, Add spend, and categories. The second action uses a document-upload icon following the supplied Home reference. It opens a sheet describing historical setup and daily reconciliation. File selection and parsing are not connected in this preview; Phase 2 implements the reviewed import flow.

## Visual contract

Use the supplied mint, peach, lavender, sky, white, and black palette, scalloped hero outline, rounded shapes, flat tonal controls, 20-pixel gutters, and supplied artwork. Fonts are bundled Instrument Sans, Plus Jakarta Sans, and Red Hat Mono. The prototype uses local embedded images, not runtime image-generation or remote illustration services. The other manual-entry portraits still use initials where local assets have not been supplied.

Web uses a centered frame no wider than 430 logical pixels; Android uses the available screen with safe-area insets. Content scrolls within the frame, with main-tab navigation kept visible. Text does not scale with desktop browser width. The new Analytics chart replaces the old plain bars and vertical axis with a peach card, diagonal stripes, top markers, and a white tooltip.

## Prototype behavior and limits

Non-financial UI samples reset on reload. Accounts and transactions use the local development ledger, now separated by verified Supabase user ID. The former shared ledger is preserved without being assigned to a user. Financial storage is unencrypted, so use synthetic records only.

Email signup and login now send codes through Supabase Auth and Resend SMTP. The former demo code is removed. The current Resend test sender delivers only to the email associated with its account. The six-box code UI accepts the actual emailed code. Signed-out financial routes show a session-loading state and redirect to login without mounting financial content. A missing configuration disables sign-in and explains the setup requirement.

Native session tokens use SecureStore. Web sessions use sessionStorage and survive reloads within the tab, but not closing that tab. Restored access is validated online with Supabase. Settings Log out signs out the current installation and hides its records without deleting them. Provider expiry or invalidation closes access; network failure while restoring access shows a retry state. SMS, protected financial storage, and native qualification remain unfinished.

Tracking-focus chips record a temporary preference only. They do not request permissions. SMS and habit-notification switches do not read messages or schedule background work. Applying sample advice does not call AI, move money, or enable automatic saving.

Budgets support creating/editing category limits and changing monthly income and the overall spending limit independently. Both start at ₹45,000 to match the reference. Sample budget spending is illustrative, not calculated from a reconciled ledger. Progress can exceed 100% while the fill stops at the end of the track.

Upcoming Payments supports adding a name, positive amount, and valid calendar date. Saving adds a temporary card, not an actual notification or a payment. Existing reminders can be opened for detail. A reminder does not count as spending.

Analytics uses a sample expense series totaling ₹3,096 and a sample income series totaling ₹12,450. Selected bars, tooltips, and mode totals update together. Bar heights are proportional to their values rather than copying the reference's schematic heights. Date-range selection is a preview control; it does not load historical data.

Home no longer adds hardcoded sample totals to manual entries: it calculates period totals and spend rows from ledger records. It starts empty; Load sample history adds synthetic bank-alert examples. One example happened yesterday but was first read today. Edit a record through History and reload to inspect the persisted correction. Budgets, Analytics, and goals remain explicitly illustrative and do not yet reconcile to this ledger. Web CSV export contains local records for the current account scope; native sharing and encrypted backup remain deferred.

After loading, an empty Home spending list shows `nothingtosee.jpg`. Empty History and searches with no matches show `nothingtosee2.jpg`, with actions to log a spend or clear active filters. Loading has separate text and does not show an empty-state illustration.

## Manual walkthrough

1. Open `/`, advance through the three welcome screens, and toggle the focus chips. Check Skip and Back.
2. Enter a valid-format email address at `/login`. Try an incomplete/wrong OTP, paste the latest emailed code, change the email address, and inspect the resend timer.
3. At Home, switch daily/weekly/monthly periods, open alerts, and use the Add spend action.
4. In Analytics, select bars, switch Spending/Income and chart views, and add a reminder. An impossible date must not save.
5. In Budgets, add a category budget and edit its limit. Change income independently from the monthly spending limit.
6. In Settings, switch accounts, add/edit/remove a demo account, toggle preferences, and reset sample data. Revisit Home to inspect the account scope.
7. From Home open History, load sample history, and inspect the delayed-read and needs-review examples. Edit amount, date, account, or classification and inspect the preserved original values.
8. Reload to confirm ledger records and corrections remain; other UI samples reset. Archive an account and verify its records remain available in History.

Run `npm start` from the repository root and select Expo's web option. Run `npm run preview:check` against the running server for public route rendering and the loading gates of protected routes, thirteen checks total. This no longer renders private screens without authentication. Use `npm run preview:check -- --help` for the URL flag. Lint and Android JavaScript export do not establish visual fidelity, client interaction, or native SMS feasibility.

## Decisions still open

- An owned sending domain, provider-limit qualification, recovery, email changes, and authenticated offline behavior beyond the initial online restore policy remain pending in [pendingissues.md](../pendingissues.md).
- Define onboarding revisit/skip rules and whether focus preferences affect later setup.
- Define budget periods, overlapping categories, account scope, zero-income behavior, overspending alerts, and refund effects.
- Define reminder recurrence, timezone, permission prompts, quiet hours, snooze, and paid/dismissed states.
- Define savings-goal contributions and their relationship to budgets. Real money movement remains outside the tracker scope.
- Design split entry and transaction review, including account ambiguity and reimbursements.
- Map UPI aliases to underlying bank accounts without double counting.
- Define production deletion/retention and the location of Support. The current account removal action archives the account and preserves its history.

Run `npm run test:ledger` for the ledger and storage-contract tests. Use one app window for this development workspace; concurrent windows and native background writers are not yet production-qualified.
