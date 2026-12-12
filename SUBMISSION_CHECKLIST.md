# FE-042 submission checklist

**Deadline in the supplied assessment: 13 December 2026, 11:59 PM IST.**

## Required submission links and files

| Deliverable                      | Current status                                            | Location / next action                                                                                        |
| -------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1. GitHub repository             | **Source and submission materials pushed**                | https://github.com/duttasomtirtha2005-ctrl/folio-quote-editor                                                 |
| 2. Public working prototype      | **Deployed and tested without login**                     | https://quote-editor-omega.vercel.app/                                                                        |
| 3. Detailed implementation notes | **Prepared**                                              | [IMPLEMENTATION_NOTES.md](IMPLEMENTATION_NOTES.md)                                                            |
| 4. PowerPoint presentation       | **Completed with embedded screenshots and speaker notes** | [PROJECT_PRESENTATION.pptx](PROJECT_PRESENTATION.pptx) and [PRESENTATION_OUTLINE.md](PRESENTATION_OUTLINE.md) |

The public prototype uses Vercel production hosting. It is not an AI tool preview, dashboard URL or localhost server. Twelve browser tests passed against that exact domain in fresh browser contexts with no Vercel login cookies. Do not submit the Vercel project dashboard URL.

## Assignment checks

- [x] Add, edit and remove quotation line items.
- [x] Automatically calculate subtotals, discount, tax and total.
- [x] Reusable standalone `QuoteEditor` with typed props and an integration example.
- [x] Mock data and a second dataset using the same component.
- [x] Loading, empty and error states with usable recovery actions.
- [x] Empty and invalid input handling.
- [x] Responsive layouts and accessibility labels.
- [x] Keyboard and edge-state browser tests.
- [x] Zero console/page errors in the tested browser flows.
- [x] React + TypeScript, CSS, Vitest and browser testing match the suggested tools in FE-042.
- [x] Production build passed; no backend or environment variables required.
- [x] Actual prototype screenshots captured for the presentation and report.
- [x] Source files, notes, screenshots and presentation committed and pushed to the public repository.
- [x] Public website, repository, README, implementation notes and PowerPoint links returned HTTP 200 without login.
- [ ] Submit the links and files through the internship's requested channel.

## Vercel deployment settings

| Setting               | Value                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| Framework             | Vite                                                                                                |
| Root directory        | The directory containing `package.json`; use `./` if the source contents are at the repository root |
| Install command       | `npm ci`                                                                                            |
| Build command         | `npm run build`                                                                                     |
| Output directory      | `dist`                                                                                              |
| Node.js               | 24.x recommended                                                                                    |
| Environment variables | None                                                                                                |

The first production deployment used Vercel's **Drop to Deploy** source ZIP workflow. GitHub auto-deploy is not automatically connected by that upload. Future UI changes require a new deployment or connecting the repository in Vercel project settings. Documentation-only updates do not change the running UI.

## Verified automated checks

- Production TypeScript/Vite build passed.
- 15 unit tests passed.
- 12 local desktop/mobile browser tests passed.
- All 12 browser tests passed again against the public Vercel URL without login cookies.
- [GitHub Actions run](https://github.com/duttasomtirtha2005-ctrl/folio-quote-editor/actions/runs/49014215346) completed successfully for the initial source commit.
- PowerPoint package integrity, layout and first-party reimport checks passed.

## Simple manual steps before submission

1. Open the live URL above in an Incognito/InPrivate window. Confirm it opens without asking you to log in. Edit a quantity, switch the sample client and try Review quote.
2. Open the repository URL while signed out. Confirm you can see `src/`, `README.md`, `IMPLEMENTATION_NOTES.md` and the PowerPoint file.
3. Download and open `PROJECT_PRESENTATION.pptx` in PowerPoint or another compatible viewer. Make sure the screenshots display and rehearse the demo script in `PRESENTATION_OUTLINE.md`.
4. Add your name or internship ID if your reviewer requires it. The package deliberately does not invent applicant details.
5. Submit the GitHub URL, public Vercel URL, implementation notes, and the `.pptx` file before the deadline. Upload the actual presentation file if the form asks for a file.

Source and presentation are submission materials, not a guarantee of acceptance. Reviewers decide acceptance. Refreshing the prototype restores mock data, and exported quotes are JSON rather than PDF; the documentation states these limits.

## Useful official references

- [Vercel's Vite integration](https://vercel.com/docs/frameworks/frontend/vite)
- [Vercel deployment protection](https://vercel.com/docs/deployment-protection)
- [GitHub repository quickstart](https://docs.github.com/en/repositories/creating-and-managing-repositories/quickstart-for-repositories)

## Final link verification

Verified 21 local document/image links with zero broken links. The live website, public repository, README, implementation notes and PowerPoint page each returned HTTP 200 in requests without account cookies. The public application also passed all 12 desktop/mobile browser tests without login. Recheck them manually once before submitting in case hosting or access settings change.
