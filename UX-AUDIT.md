# MST Startup Builder: test results and recommended changes

## How this was tested

A scripted browser run covered sign-in, onboarding, all six dashboard tabs, events, projects, the navbar and the grant form, at 1440px and 390px wide. Public data (events, level definitions) was real. Accounts, projects and every write were **mocked**, so nothing was sent to the backend. This means the real backend's behaviour on writes is untested. Google sign-in is also untested.

## Fixed in this change

- Team tab showed "undefined/undefined Levels".
- Unsaved submission and profile text was erased by opening the Team tab.
- Refreshing an event page showed a different event.
- An unknown project link showed another project.
- The sign-in screen showed developer setup instructions to users.
- "+ Submit Project" actually overwrote the signed-in founder's project. It is now labelled "Edit my project" and says so. The URL field, which was never saved, is gone.

## Critical: fix before launch

| # | Problem | Recommended change |
|---|---|---|
| 1 | **Team codes are not real.** Any made-up code is accepted. "Joining" is saved only in that browser, and banking and submit controls are hidden only on screen. | Add server endpoints to create, validate and join teams, and enforce roles on the server. |
| 2 | **Team codes are guessable**: they come from the builder ID (for example `MST-0047`). | Issue random, revocable invite codes. |
| 3 | **Grant application sends nothing** but says it was received. | Connect it to an endpoint, or remove the form. |
| 4 | **CMS token is committed** in `src/app/api/events/route.ts`. | Rotate it and read it only from the environment. |
| 5 | **API proxy forwards any path** (`src/app/api/[...path]/route.ts`) and defaults to a temporary ngrok URL. | Allow only the paths the app uses, and require a real backend URL. |
| 6 | **Google sign-in will be blocked** once a client ID is set: the security policy does not allow `accounts.google.com`. Found by reading `next.config.ts`. | Allow it in `script-src`, `frame-src`, `style-src` and `connect-src`. |

## Navbar and toasts: done

- Phones have a menu, and the header fits the screen.
- "Login" opens the dashboard. Signed-in visitors get an account menu with Sign out.
- The logo and nav items are real links, and the footer matches the navbar.
- Both areas share one toast: success, error and info styles, stacked, dismissible, announced to screen readers. Errors stay until closed.

"Journey" and "Dashboard" have no active state because this navbar does not appear on those two pages.

## Dashboard

- Handle an expired session during a save: the token is cleared but the screen still looks signed in.
- Save submission drafts, and warn before leaving with unsaved text.
- Mask the bank account number after saving, and ask the user to confirm it when entering it.
- Add a "forgot password" link and a show-password toggle.
- "Inspect" on locked levels is unclear. Use "View", and say what unlocks the level.
- "1 reward(s) issued" should be "1 reward issued".
- The Profile tab's address is `#gtm`. Rename it to `#profile`.
- Remove the unused GTM draft code.
- Split `page.jsx` (over 3,000 lines) into one file per tab, in TypeScript.

## Events and projects

- Signed-out visitors cannot see any project. Offer a public, read-only directory.
- The home page still shows sample events and, when signed out, sample projects with invented numbers. Use live data or label them as examples.
- Event pages have no title or address a search engine can index. Give each its own route.
- Compress the originals in the CMS, and replace the third MIT ADT photo, which returned "not found" when checked earlier.
- Add paging to the project directory before it grows large.

## Smaller items

- The Academy and course pages are not restored on refresh or Back.
- The 3D globe appears to keep rendering behind content pages. Pause it there to save battery.
- `e2e/home.spec.ts` still expects the old headings and navbar items. Update it.
- Two unit tests fail (`selectors.test.ts`, `components.test.tsx`) in journey code this change did not touch.
- The security policy allows `localhost`, ngrok and `unsafe-eval`. Remove them for production.
- `npm audit` reported one critical issue in `cross-spawn`. Run `npm audit fix`.
