# Verification record

Verified on December 12, 2026 using Node.js 24.22.3 on Windows.

| Check actually executed                                                                                          | Final result                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `npm run build`                                                                                                  | Passed TypeScript checks and Vite production build                                     |
| `npm test`                                                                                                       | 15 tests passed, including INR formatting and USD support                              |
| `node node_modules/playwright/cli.js test --reporter=line` (equivalent to `npm run test:e2e -- --reporter=line`) | 12 tests passed: six scenarios each at desktop and mobile sizes                        |
| `npm audit`                                                                                                      | Zero vulnerabilities reported                                                          |
| Production build served with Vite preview                                                                        | Passed browser smoke test for initial data, editing, second dataset and preview dialog |
| Production console and requests                                                                                  | Zero console errors, zero uncaught page errors, zero failed requests in the smoke test |
| Visual review                                                                                                    | Captured and inspected full-page desktop (1440px) and mobile (390px) screenshots       |

The execution environment did not include the npm launcher on PATH, so npm scripts were invoked through a temporary npm CLI outside the deliverable. A standard Node.js installation includes npm; the README commands are the intended normal workflow.

The latest run verifies the INR default, updated sample prices, currency-aware previews and exports, and Indian lakh/crore number grouping. Exported amounts use `totalsInMinorUnits` (paise for INR).

## Browser coverage

The Playwright suite checks:

- Editing quantities and prices, clearing values and entering negative values.
- Inline error messages, invalid percentages and disabled review/export controls.
- Adding items, editing their names and prices, removing them, and recalculating totals.
- Exporting actual JSON and checking its filename, edited notes and calculated total.
- Preview dialog content and Escape dismissal.
- Removing every item, empty-state recovery, focus after deletion/addition and keyboard traversal.
- Independent edits when switching between two sample datasets.
- Loading, empty and error demos, retry and reset recovery.
- Reset cancellation, help dialog and restored keyboard focus.
- Horizontal overflow checks at 320, 390, 600, 768, 1024, 1280 and 1440px across tests.
- Axe accessibility scans of the normal editor, preview dialog, invalid input, empty state and error state.
- Assertions for zero browser console errors and zero uncaught page errors throughout each scenario, starting before navigation.

Unit tests cover both datasets, fractional quantities and paise rounding, zero items, full discounts, required/negative/non-numeric/oversized/overprecision input, zero rates, and quote validity.

## Scope

Browser tests use Chromium desktop/mobile viewports. Safari, Firefox, physical devices and manual screen-reader testing were not performed. GitHub CI is configured; its remote result is tracked separately in SUBMISSION_CHECKLIST.md. Vercel production deployment succeeded at https://quote-editor-omega.vercel.app/. Data is intentionally mock and held in memory.

## Final design

The chosen design is Inter with a dark navy background/header and lighter editor cards. Temporary style comparisons and unused font packages were removed. The final application passed 12 desktop/mobile browser tests, 15 unit tests, a type-checked production build and a production browser smoke test. Accessibility scans and browser console error assertions passed. Reviewed the final desktop and mobile screenshots.

## Public production verification — 13 December 2026 IST

Vercel reported Deployed to Production for https://quote-editor-omega.vercel.app/. The complete 12-test browser suite passed against that exact production domain using fresh browser contexts without Vercel login cookies (desktop and mobile projects, 21.7 seconds). This verifies public access and the same interaction, keyboard, validation and accessibility checks used locally. No console/page errors occurred in the tested flows. The production app retains the final dark navy design and INR mock data.

## Presentation verification

The 12-slide PowerPoint contains embedded screenshots of the actual prototype. Package integrity, layout/heading/font checks and first-party reimport passed. All slides were rendered and visually reviewed. Text, source notes and shared layouts remain editable. Native PowerPoint execution was not tested.

## GitHub publication and CI

Source and submission files were pushed to https://github.com/duttasomtirtha2005-ctrl/folio-quote-editor on main. The initial remote head was ec2eb1c0043bdb5688977d5c68ece2ed79c15af6. GitHub Actions run 49014215346 completed with conclusion success. The run executes npm ci, unit tests, the production build and the Chromium desktop/mobile browser suite on Ubuntu with Node.js 24. Final documentation/image revisions are committed separately.
