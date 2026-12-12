# Project presentation outline

Assessment FE-042. The accompanying [PowerPoint](PROJECT_PRESENTATION.pptx) contains 12 slides with actual prototype screenshots and presenter notes. Use this outline to rehearse a 7–10 minute presentation. No screenshot placeholders remain.

## Slide 1 — Folio Quote Editor

Frontend Development Internship, assessment FE-042. Introduce the fictional client scenario and the working editor.

![Actual desktop prototype](docs/screenshots/desktop.png)

## Slide 2 — A working quote editor for fictional clients

Edit line items and see totals change immediately

- Add, edit and remove quotation items.
- Review a quote and download its JSON.
- Use two independent mock datasets.
- Keep the experience readable on mobile.

![Actual prototype: desktop](docs/screenshots/desktop.png)

**Presenter cues**

- Start with the user task: preparing a clear quote without a backend.
- Demonstrate a quantity edit and point to the live summary.

Evidence: src/components/QuoteEditor.tsx; actual production screenshot docs/screenshots/desktop.png

## Slide 3 — The chosen stack matches assessment FE-042

React and TypeScript with CSS, Vitest and browser tests

- React owns the interactive view. TypeScript defines the component contract.
- Vite serves local development and builds static assets into dist/.
- CSS Grid adapts the layout. Fontsource bundles Inter locally.
- Vitest checks calculations. Playwright and axe check browser flows.

**Presenter cues**

- The supplied assessment lists these as suggested tools. It does not require Vue or Tailwind.
- The GitHub workflow is prepared. A workflow file alone does not prove a remote CI run.

Evidence: Assessment FE-042 image supplied by applicant; package.json; .github/workflows/ci.yml

## Slide 4 — The host owns data, the editor emits changes

A controlled component keeps loading and persistence outside the editor

### App.tsx

Owns active dataset and quote state.
Simulates loading and retry.
Hosts reset and help dialogs.

### QuoteEditor.tsx

Receives quote and onChange.
Renders editable rows and summary.
Manages preview and announcements.

### lib/quote.ts

Validates numeric drafts.
Rounds amounts to minor units.
Formats INR and USD.
**Presenter cues**

- Explain controlled inputs in simple terms: the parent supplies the current data and receives every new quotation.
- QuoteEditor imports no mock fixtures and makes no API requests. Its inputs are typed in src/types.ts.

Evidence: src/App.tsx; src/types.ts; src/components/QuoteEditor.tsx; src/lib/quote.ts

## Slide 5 — Every item action updates the same quotation

New arrays and objects preserve predictable React updates

- Add creates a stable UUID and focuses the new item name.
- Edit maps the matching ID to an updated item.
- Remove filters the ID and restores focus to Add line item.
- Review reads the current quote. Export downloads real JSON.

![Actual prototype: preview](docs/screenshots/preview.png)

**Presenter cues**

- The preview shown here comes from the implemented native modal dialog.
- New items start with quantity 1 and rate 0. A name is required before review or export.

Evidence: QuoteEditor addItem/updateItem/remove/download functions; docs/screenshots/preview.png

## Slide 6 — Totals reconcile after discount and tax

Acme Studio starts at ₹60,750.00

- Subtotal: ₹62,500.00
- 10% discount: −₹6,250.00
- 8% tax on ₹56,250: +₹4,500.00
- Final total: ₹60,750.00
- Round each line and adjustment to paise.

![Actual prototype: summary](docs/screenshots/summary.png)

**Presenter cues**

- Tax applies after the discount. The mock percentages are editable demo values, not a GST compliance claim.
- Each rate converts to minor units. Lines, discount and tax round before the final sum.

Evidence: src/lib/quote.ts; src/data/quotes.ts; quote.test.ts; docs/screenshots/summary.png

## Slide 7 — Invalid drafts show clear field messages

Review and export stay disabled until the quote is valid

- Names are required. Zero-price items are allowed.
- Quantity must be greater than zero.
- Rates reject negative values and excessive precision.
- Discount and tax must stay between 0% and 100%.

![Actual prototype: validation](docs/screenshots/validation.png)

**Presenter cues**

- Clear a unit price to reproduce the screenshot. The field stays editable and Required appears.
- Invalid values contribute zero while editing. Completion actions remain disabled so that temporary fallback cannot be exported as a valid quote.

Evidence: numericError/isValidQuote in src/lib/quote.ts; docs/screenshots/validation.png

## Slide 8 — Loading, empty and error states have recovery

The demo selector makes every required state easy to inspect

![Actual prototype: loading](docs/screenshots/loading.png)

![Actual prototype: empty](docs/screenshots/empty.png)

![Actual prototype: error](docs/screenshots/error.png)

**Presenter cues**

- Loading normally lasts 650 milliseconds on initial load and dataset switches. The demo can hold it visible.
- Empty clears items in the active sample and offers Add line item. Error simulates a failure and Try again reloads the current data.
- There is no real backend request behind these state demonstrations.

Evidence: App status/demoState/load; QuoteEditor state rendering; actual production screenshots

## Slide 9 — The editor adapts to narrow screens

Stacked line items preserve labels and keyboard access

- Two columns on desktop, stacked sections on smaller screens.
- Every input and icon action has an accessible label.
- Dialogs support Escape and return keyboard focus.
- Axe scans and overflow checks passed at tested sizes.

![Actual prototype: mobile](docs/screenshots/mobile.png)

![Actual prototype: mobile-items](docs/screenshots/mobile-items.png)

**Presenter cues**

- The images show the actual 390px-wide UI, rather than a device mockup.
- Tests also inspect widths from 320 to 1440 pixels. Manual screen-reader testing and physical-device testing have not been performed.

Evidence: src/styles.css; tests/editor.spec.ts; docs/screenshots/mobile.png and mobile-items.png

## Slide 10 — A second dataset reuses the same component

Orbit Labs starts at ₹26,775.00

- Two items produce a ₹25,500.00 subtotal.
- 0% discount and 5% tax produce ₹26,775.00.
- Switching clients preserves each dataset’s edits in memory.
- Refreshing restores the original mock samples.

![Actual prototype: second-dataset](docs/screenshots/second-dataset.png)

**Presenter cues**

- Use the Sample quote selector to demonstrate reuse without changing the component implementation.
- The two clients and their .example email addresses are fictional. No customer data or backend integration is required.

Evidence: src/data/quotes.ts; App dataset selector; docs/screenshots/second-dataset.png

## Slide 11 — The local checks passed on the final source

15 unit tests and 12 desktop/mobile browser tests

- Production build: TypeScript and Vite passed.
- Unit tests: calculation, formatting and validation cases passed.
- Browser tests: six scenarios each at desktop and mobile sizes passed.
- Console/page error assertions and axe scans passed in tested flows.

**Presenter cues**

- Use precise scope. These are actual local results on Windows with Node.js 24 and Chromium.
- Production smoke also passed edits, both datasets and preview, with no failed requests. Remote CI, Safari and Firefox are not yet verified.

Evidence: VERIFICATION.md; src/lib/quote.test.ts; tests/editor.spec.ts; local execution results

## Slide 12 — The public prototype is live on Vercel

Fresh browser sessions passed all 12 interaction tests

- Live prototype: https://quote-editor-omega.vercel.app/
- Source repository: github.com/duttasomtirtha2005-ctrl/folio-quote-editor
- Vite build: npm run build, output dist, Node.js 24.x.
- The submission package includes implementation notes and actual UI screenshots.

**Presenter cues**

- Vercel reported Deployed to Production. All 12 browser tests passed against the public production domain in fresh browser contexts without login cookies.
- The source repository has been created. Confirm that the source commit is visible before submitting its link.
- Use this PowerPoint file with the notes and both verified submission links.

Evidence: Vercel production success page; public browser test results; SUBMISSION_CHECKLIST.md

## Suggested live demo

1. Open https://quote-editor-omega.vercel.app/ and point out the initial ₹60,750 total.
2. Change the first quantity from 1 to 2. The subtotal becomes ₹74,500 and the total becomes ₹72,414.
3. Clear the first unit price. Show Required and disabled review/export. Restore 12000.
4. Add an item, give it a name and price, then remove it.
5. Open Review quote, close with Escape, and export the JSON.
6. Switch to Orbit Labs. Show the ₹26,775 total with the same component.
7. Demonstrate the loading, error/retry and empty states, then reset the quote.
8. Explain that refreshing restores mock data and export uses JSON.

## Before presenting

Open the PPTX once in your chosen viewer. Add your own name/ID if required. Confirm that both links on the final slide work. This deck uses editable text and embedded screenshots. It has been rendered and checked with the authoring tools, not opened in native PowerPoint during automated verification.
