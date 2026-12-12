# Implementation notes — Folio Quote Editor

Assessment: **FE-042, Frontend Development, individual assignment**. This document describes the implemented application and verified behavior. Source of requirements: the assessment image supplied by the applicant and the reviewers' additional instruction to submit a publicly accessible deployment and a PPT/PPTX containing prototype images.

## Project overview

Folio is a standalone frontend quotation editor for fictional clients. Users edit service line items and see recalculated prices immediately. The final design uses locally bundled Inter fonts, a dark navy background and header, and light editor cards. The default currency is Indian rupees with Indian number grouping.

The application uses mock data and has no backend, company integration, authentication, or account system. Changes remain in React memory until the tab reloads. Export downloads JSON. PDF export and persistent draft storage are outside the implemented scope.

## Objectives

- Implement adding, editing and removing quotation items with live totals.
- Provide a standalone reusable component with a typed public contract.
- Demonstrate the same component with two independent datasets.
- Handle loading, empty and error states and invalid input.
- Support narrow screens, keyboard interactions and labeled controls.
- Prepare reviewable source, documentation, a screenshot-based presentation, and deployment configuration.

The assessment lists React + TypeScript or Vue, CSS/Tailwind, Vitest or a browser test runner, and Git as suggested tools. The chosen application stack matches those suggestions. The assessment's three-day plan describes stages of work, not a requirement to invent a three-day development history. API/data design, interactions/accessibility, and verification/documentation all appear in this implementation.

## Technology stack and justification

| Tool                     | Actual use and reason                                                                                                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React 19                 | Controlled inputs, reusable components and predictable UI updates.                                                                                                                        |
| TypeScript 5.9           | Explicit `Quote`, `LineItem` and `QuoteEditorProps` interfaces and strict type checks.                                                                                                    |
| Vite 7                   | Local development server and optimized static production output in `dist/`.                                                                                                               |
| CSS                      | Grid layouts, responsive breakpoints and semantic color variables without a CSS framework.                                                                                                |
| Lucide React             | Consistent UI icons with labels on action buttons.                                                                                                                                        |
| Fontsource Inter         | Bundled font files, avoiding external font requests at runtime.                                                                                                                           |
| Vitest                   | Pure calculation and validation unit tests.                                                                                                                                               |
| Playwright + axe         | Chromium desktop/mobile interaction tests and automated accessibility scans.                                                                                                              |
| Prettier                 | Consistent code formatting.                                                                                                                                                               |
| Git/GitHub configuration | `.gitignore`, a lockfile and GitHub Actions workflow prepare the source for version control. The source and submission materials have been committed and pushed to the public repository. |
| Vercel configuration     | `vercel.json` specifies the Vite build and static output. Production deployment succeeded at https://quote-editor-omega.vercel.app/.                                                      |

Exact installed package versions are recorded in `package-lock.json`. Node.js 24 is the documented development/CI version. The project does not use Tailwind, Vue or server-side rendering.

## Folder structure

```text
quote-editor/
  .github/workflows/ci.yml      # Unit tests, build and browser tests on push/PR
  src/
    components/QuoteEditor.tsx  # Reusable controlled component, summary and preview
    data/quotes.ts             # Acme Studio and Orbit Labs mock data
    lib/quote.ts               # Currency formatting, validation and calculations
    lib/quote.test.ts          # 15 unit test cases
    types.ts                   # Public data and prop contracts
    App.tsx                    # Demo host, dataset/state selection and reset/help
    main.tsx                   # React entry point
    styles.css                 # Final dark navy design and responsive behavior
  tests/editor.spec.ts         # Six flows run in desktop and mobile projects
  docs/screenshots/            # Actual production UI images for report/presentation
  README.md                   # Installation, running, reuse and deployment guide
  IMPLEMENTATION_NOTES.md      # This document
  PRESENTATION_OUTLINE.md      # Slide content, speaker cues and demo script
  SUBMISSION_CHECKLIST.md      # Four deliverables, pending actions and link checks
  VERIFICATION.md              # Actual checks and their limits
  package.json
  package-lock.json
  playwright.config.ts
  vite.config.ts
  vitest.config.ts
  tsconfig.json
  vercel.json
```

`node_modules/`, `dist/`, test reports and local deployment metadata are generated/ignored files. They do not belong in the clean source ZIP or GitHub upload.

## Component architecture

`main.tsx` mounts `App` under React Strict Mode. `App` owns the active quotation index, the array of quotes, mock loading/error state, and the help/reset dialogs. It initializes the samples using `structuredClone` so editing does not mutate the source fixtures.

`QuoteEditor` receives its data from its parent and emits a new quotation through `onChange`. This makes it a **controlled component**: the host owns the source of truth and decides how to load or persist it. It imports no mock datasets and makes no network requests. The component keeps only transient UI state, including the preview dialog and action announcements.

```ts
interface QuoteEditorProps {
  quote: Quote;
  onChange: (quote: Quote) => void;
  status?: 'ready' | 'loading' | 'error';
  onRetry?: () => void;
}
```

`quote` and `onChange` are required. `status` defaults to `ready`; the host should provide `onRetry` when it uses the error state. `Quote` includes ID, title, client details, dates, currency, items, discount, tax and notes. Each item needs a unique stable ID. Currency supports `INR` and `USD`; the demo uses INR throughout. There is no currency selector or automatic exchange-rate conversion.

### Integration example

```tsx
import { useState } from 'react';
import { QuoteEditor } from './components/QuoteEditor';
import type { Quote } from './types';
import './styles.css';

export function ClientQuote({ initialQuote }: { initialQuote: Quote }) {
  const [quote, setQuote] = useState(initialQuote);
  return <QuoteEditor quote={quote} onChange={setQuote} />;
}
```

The host can pass its own compatible dataset. It must include the stylesheet, React and the component's declared package dependencies. Loading/persistence belong to that host rather than the reusable component.

## Add, edit and remove functionality

**Add:** `addItem()` generates an ID with `crypto.randomUUID()` and appends an item using a new array. New items start with an empty required name, optional empty description, quantity `"1"` and rate `"0"`. After React renders, `requestAnimationFrame` focuses the new name input. A polite live status message announces the addition. UUID generation works on localhost and deployed HTTPS.

**Edit:** `updateItem(id, patch)` uses `map` to replace only the matching item with an object spread. It sends an immutable quotation to `onChange`. Names, descriptions, quantity and unit price are controlled inputs. Notes and percentage edits also emit new quotation objects. There is no separate Save button because state updates as the user types.

**Remove:** the labeled trash button uses `filter` to remove the selected ID. It announces the action and places focus on Add line item. Removing the final item shows the empty state and zero totals. Required review/export actions remain disabled until a valid item exists.

Review opens a native modal dialog displaying the current quote, notes and calculated amounts. Export serializes the quote with `totalsInMinorUnits`, creates a JSON Blob, triggers a local download, and revokes its temporary object URL after use. It does not email a customer or submit an order. Reset restores only the selected sample after confirmation. Cancel preserves edits.

## Calculation logic

Numeric draft inputs remain strings so clearing a field does not silently become a valid zero. The pure helpers in `src/lib/quote.ts` validate the strings before calculation.

1. Convert unit price to an integer number of minor units with `Math.round(Number(rate) * 100)`.
2. Calculate each line as `Math.round(Number(quantity) * rateInMinorUnits)`.
3. Sum line amounts for the subtotal.
4. Calculate and round the percentage discount on the subtotal.
5. Calculate and round tax on `subtotal - discount`.
6. Final total equals `subtotal - discount + tax`.

Minor units are **paise for INR** and **cents for USD**. Rounding each line and adjustment before summing makes the displayed breakdown reconcile. Invalid line values temporarily contribute zero; invalid percentages temporarily contribute zero. These are editing fallbacks, and review/export stay disabled until the complete quote is valid.

### Reproducible example: Acme Studio

| Amount          | Calculation               | Result         |
| --------------- | ------------------------- | -------------- |
| Brand strategy  | 1 × ₹12,000               | ₹12,000.00     |
| Visual identity | 1 × ₹24,000               | ₹24,000.00     |
| Website         | 5 × ₹4,500                | ₹22,500.00     |
| Support         | 4 × ₹1,000                | ₹4,000.00      |
| Subtotal        | Sum of lines              | ₹62,500.00     |
| Discount        | 10% of subtotal           | ₹6,250.00      |
| Tax             | 8% of ₹56,250             | ₹4,500.00      |
| Final total     | ₹62,500 − ₹6,250 + ₹4,500 | **₹60,750.00** |

`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` provides the rupee symbol and lakh/crore grouping. USD uses `en-US`. The tax rates and prices are illustrative mock values, not a claim of GST compliance or exchange-rate conversion.

## Mock data implementation

`src/data/quotes.ts` exports two typed quotations. Acme Studio has four items and starts at ₹60,750.00 after discount/tax. Orbit Labs has two items, a ₹25,500 subtotal, 0% discount and 5% tax, producing **₹26,775.00**.

The Sample quote selector changes the input to the same `QuoteEditor`. Edits to each dataset remain independent within the tab session. Changing datasets briefly shows loading. Reset deep-clones the original fixture for the selected client. No API or real customer data is involved.

## Loading, empty and error states

| State   | Implementation and recovery                                                                                                                                                                                    |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading | The initial host load and dataset switches use a 650ms mock timer. The component shows a spinner, text and `aria-busy`. The demo selector can keep loading visible for inspection.                             |
| Empty   | A ready quote with `items: []` shows Add-first-item guidance. The add button creates a new row. The empty demo clears the selected dataset's rows.                                                             |
| Error   | `status="error"` shows an alert and Try again. In this host, retry triggers mock loading and returns to the current quotation. This simulates an error rather than reporting an actual failed backend request. |

The host clears its timer on unmount and before new loads. Review and export are unavailable while the editor renders a loading/error state. The state demo remains visible because the assignment asks reviewers to inspect those states.

## Input validation

| Field        | Implemented rule                                                                             |
| ------------ | -------------------------------------------------------------------------------------------- |
| Item name    | Required after trimming whitespace. Input limits typing to 120 characters.                   |
| Description  | Optional, input maximum 250 characters.                                                      |
| Quantity     | Required, greater than 0, maximum 10,000, up to two decimal places.                          |
| Unit price   | Required, 0–10,00,000 in the quote currency, up to two decimals. Zero-price items are valid. |
| Discount/tax | Required, 0–100%, up to two decimal places.                                                  |
| Notes        | Optional, textarea maximum 2,000 characters.                                                 |

The numeric regex rejects negative values, exponential notation, alphabetic input, leading/trailing whitespace, missing digits and more than two decimal places. Blank values show Required. There is no silent clamping. A trailing decimal such as `1.` remains an invalid draft until the user completes it. Field messages use `aria-describedby`, and invalid controls use `aria-invalid`. At least one valid named item is required to review or export.

The length limits live on HTML controls. The integration contract assumes the parent supplies well-formed typed data, stable item IDs and valid ISO dates. There is no runtime schema validator for hostile external JSON because this prototype has no import feature or backend.

## Responsive design and accessibility

CSS Grid presents an editor column and a live summary on wide screens. At 900px and below, the summary moves below the editor. At 600px and below, each line rearranges into a stacked card with quantity, unit price and amount labels. Additional rules adjust intermediate widths and a compact header at 380px.

Accessibility features include a skip link, native keyboard-operable buttons/selects, labels for every input and icon button, visible focus outlines, native modal dialogs, Escape dismissal, focus management after item addition/removal, polite action announcements, and an alert for error state. Reduced-motion preferences disable animations. The final colors passed automated axe checks. Automated scanning does not prove complete accessibility or replace manual screen-reader review.

## Testing performed and actual results

The final source was checked locally using Node.js 24 on Windows:

| Check                                 | Actual result                                                                                                        |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                       | Passed TypeScript checks and Vite production compilation to `dist/`.                                                 |
| `npm test`                            | **15 unit tests passed.**                                                                                            |
| `npm run test:e2e -- --reporter=line` | **12 browser tests passed:** six scenarios each at desktop/mobile viewports.                                         |
| Production browser smoke test         | Passed both datasets, quantity editing, preview and axe scan. No console/page errors or failed requests in that run. |
| UI screenshots                        | Actual production screenshots captured for desktop, mobile, validation, preview, second dataset and each state.      |

Unit coverage includes both fixture totals, fractional quantity rounding, full discounts, empty quotes, invalid rates, numeric bounds, zero-price behavior, quote validity, INR grouping and USD formatting. Browser tests cover editing/add/remove, invalid inputs, exported filename/JSON values, preview, reset and cancellation, state recovery, independent datasets, keyboard focus, responsive overflow and axe scans. Every browser flow captures console/page errors starting before navigation and asserts none occurred.

Viewport checks include 320, 390, 600, 768, 1024, 1280 and 1440px across tests. Browser execution uses Chromium, not physical phones. Firefox, Safari, manual screen-reader testing and native PowerPoint execution have not been verified. The Vercel production domain passed all 12 browser tests without login. The recorded zero-console-error result applies to the tested flows, not an unlimited claim about every environment.

## Deployment and submission status

The build is a static Vite application. Use the repository folder containing `package.json` as Vercel's root, framework Vite, install command `npm ci`, build command `npm run build`, output directory `dist`, and Node.js 24.x. No environment variables are needed.

The local server is a development/QA preview and does not satisfy public hosting. No GitHub repository URL or live deployment URL is invented in this package. The public prototype is live at https://quote-editor-omega.vercel.app/ and passed all 12 browser tests in fresh unauthenticated contexts. Source publication, final link checks and the actual submitted PPTX are tracked in [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md). Source publication and presentation preparation are complete. A GitHub Actions run completed successfully for the initial source commit. The applicant still needs to review and submit the files through the internship channel.
