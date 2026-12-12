# Folio · Quote Editor

A complete frontend internship assignment built with React, TypeScript and Vite. The UI uses a responsive workspace layout, a live pricing summary, and two editable mock quotations. No backend, account, environment variables, or API keys are needed.

## Submission deliverables

- [Live public prototype](https://quote-editor-omega.vercel.app/) — deployed on Vercel and tested without login.
- [Public source repository](https://github.com/duttasomtirtha2005-ctrl/folio-quote-editor).
- [Detailed implementation notes](IMPLEMENTATION_NOTES.md).
- [PowerPoint presentation with actual screenshots](PROJECT_PRESENTATION.pptx).
- [Presentation outline and demo script](PRESENTATION_OUTLINE.md).
- [Final submission checklist](SUBMISSION_CHECKLIST.md).

![Actual desktop application](docs/screenshots/desktop.png)

## Start locally

1. Install **Node.js 24 LTS** (includes npm).
2. Open a terminal inside this `quote-editor` folder.
3. Run:

```bash
npm ci
npm run dev
```

Open the local URL printed in your terminal (normally `http://127.0.0.1:5173`). Keep the terminal running. Press Ctrl+C to stop it.

```bash
npm run build       # Type-check and build into dist/
npm run preview     # Serve the production build
npm test            # Calculation and validation unit tests
npx playwright install chromium
npm run test:e2e    # Desktop and mobile Chromium browser tests
```

On Windows PowerShell, use `npm.cmd ci` and `npm.cmd run dev` if `npm` is blocked by script policy. Run the commands inside this folder, where `package.json` is visible.

## Try the application

- Edit item names, descriptions, quantities and prices directly in each row.
- Click **Add line item** or the labeled trash button to add/remove items.
- Edit the discount and tax percentages. Totals update immediately.
- Change the payment terms, select **Review quote**, and inspect the accessible preview dialog.
- **Export quote** downloads a JSON file with the quote and totals in minor units (paise for INR). This is a real local download, not an email/send operation.
- Switch **Sample quote** between Acme Studio and Orbit Labs. Each retains its own edits during the current session.
- Use **Component demo** to inspect loading, empty and error states. Loading stays visible until another state is selected; error has a working retry button. Empty clears the active quote's items so you can test adding the first row. Reset restores the original selected sample after confirmation.

The first load and dataset switches also show a short mock loading state. Data lives in React memory; refreshing the page restores the samples. The interface explicitly states this behavior.

## Final visual design

The final interface uses Inter throughout, a deep navy background and header, and lighter editor cards with readable dark text. The temporary style comparison controls have been removed. Theme colors and font stacks remain easy to customize through CSS custom properties in `src/styles.css`.

## Project structure

```text
src/
  components/QuoteEditor.tsx  # Reusable controlled editor, summary and preview
  data/quotes.ts             # Two typed mock datasets
  lib/quote.ts               # Pure calculation and validation functions
  lib/quote.test.ts          # Unit tests for those business rules
  types.ts                   # Public component and data interfaces
  App.tsx                    # Demo host: dataset selection and state controls
  main.tsx                   # React entry point
  styles.css                 # Responsive styling and focus/reduced-motion rules
tests/editor.spec.ts         # Real browser flows and axe accessibility checks
```

React handles state and reusable components; TypeScript makes the component's contract explicit; Vite handles development and optimized static builds. CSS is intentionally kept framework-free. Lucide supplies icons. Fontsource packages bundle Inter locally, so the running application makes no external font requests.

## Reuse the component

Import `QuoteEditor`, the public types, the calculation helpers, and the stylesheet into a React host. The host owns the quotation and passes updated state back through `onChange`:

```tsx
import { useState } from 'react';
import { QuoteEditor } from './components/QuoteEditor';
import type { Quote } from './types';
import './styles.css';

function ProjectQuote({ initialQuote }: { initialQuote: Quote }) {
  const [quote, setQuote] = useState(initialQuote);
  return <QuoteEditor quote={quote} onChange={setQuote} />;
}
```

| Prop       | Type                              | Purpose                                                             |
| ---------- | --------------------------------- | ------------------------------------------------------------------- |
| `quote`    | `Quote`                           | Required controlled data; each item must have a unique stable `id`. |
| `onChange` | `(quote: Quote) => void`          | Required callback with a new immutable quotation on edits.          |
| `status`   | `'ready' \| 'loading' \| 'error'` | Optional; defaults to `ready`.                                      |
| `onRetry`  | `() => void`                      | Supply when using the error state to reload/recover in the host.    |

`Quote` contains client details, ISO date strings, currency, editable items, discount, tax, and notes. The demo defaults to INR with Indian number grouping. The currency prop also supports USD; every price label, preview amount and export follows the quote currency. Numeric draft inputs are **strings** so blank/partially typed inputs can be represented without silently turning them into zero. The parent controls persistence and loading; this component has no backend coupling or dependency on the mock data.

## Calculation and validation rules

- Required item name (up to 120 characters); optional description (250) and notes (2,000).
- Quantity: greater than 0, maximum 10,000, up to two decimals.
- Unit price: ₹0–₹10,00,000, up to two decimals.
- Discount and tax: 0–100%, up to two decimals.
- Blank, negative, non-numeric, exponential notation, and excessive precision are rejected with inline messages and `aria-invalid` / `aria-describedby`.
- Prices convert to integer minor units (paise for INR), each line rounds to the nearest minor unit, then lines sum to the subtotal. Discount rounds to minor units; tax applies to the discounted subtotal and rounds to minor units. Final total = subtotal − discount + tax.
- Invalid line amounts contribute zero while editing, and invalid percentages temporarily contribute zero. Review/export stay disabled until every field is valid and at least one item exists.
- Acme's expected initial total: **₹60,750.00** (₹62,500 subtotal, 10% discount, 8% tax). Orbit's: **₹26,775.00** (₹25,500 subtotal, no discount, 5% tax).

Sample INR prices are illustrative mock prices, not exchange-rate conversions. Tax percentages are editable demo values.

## Accessibility and responsive behavior

Visible/screen-reader labels identify every input and icon button. Native buttons, selects and dialogs support keyboard use. The editor includes a skip link, visible focus rings, live action messages, accessible loading/error states, automatic focus on new item names, and reduced-motion support. Mobile line items rearrange into cards. The browser suite checks desktop/mobile layouts, intermediate viewport widths, keyboard focus, and axe accessibility for the editor and preview. Automated checks do not replace all manual screen-reader testing.

## GitHub and Vercel

The lockfile, `.gitignore`, CI workflow and `vercel.json` are included. Dependencies, generated builds and test output are ignored.

1. Create an empty GitHub repository.
2. From this folder, run `git init`, `git add .`, and `git commit -m "Build Folio quote editor"`.
3. Follow GitHub's commands to add your remote and push the main branch.
4. In Vercel, choose **Add New → Project**, import that repository, and use the **Vite** preset.
5. Set project root to this folder (repository root if you upload its contents directly), build command `npm run build`, and output directory `dist`. Deploy.

No environment variables are necessary. Vercel's Vite integration is documented at https://vercel.com/docs/frameworks/frontend/vite. The first production deployment used Vercel’s Drop to Deploy workflow. The source and submission files are pushed to the public GitHub repository. CI runs on pushes and pull requests. The current deployed app is public at https://quote-editor-omega.vercel.app/. Future code changes require redeployment or connecting the GitHub repository to Vercel.

## Requirement coverage

| Assignment requirement        | Implementation                                                              |
| ----------------------------- | --------------------------------------------------------------------------- |
| Add/edit/remove items         | Inline fields, add button, labeled remove buttons                           |
| Automatic totals              | Tested pure helpers and live summary                                        |
| Standalone reusable component | Controlled `QuoteEditor` with exported typed props                          |
| Mock data and second dataset  | Acme Studio and Orbit Labs using the same component                         |
| Loading/empty/error           | Initial loading, state demo selector, add-first-item state and retry        |
| Invalid and empty input       | Inline accessible validation and disabled completion actions                |
| Responsive and accessible     | Mobile layout, labels, focus, dialogs, automated axe checks                 |
| Functional interactions       | Reset confirmation, help, review and downloadable JSON                      |
| Verification                  | Unit/browser tests, type-checked production build, console error assertions |

## Verification record

See `VERIFICATION.md` for the commands actually run and final results. GitHub Actions reruns the unit tests, production build and browser tests on pushes and pull requests.
