# DECISIA unslop audit

Applied the approach in [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0, revision `620163eedb3529d9cd23a3994ed8d287d06f760d`. The external skill is local research, not a runtime dependency or a copied skill in the repository.

## Product direction

DECISIA is an enterprise AI services site, not the Swa mobile app named in the supplied generic template. Buyers need to understand how a forecast becomes a decision, who approves it, and how to start a consultation. Character: measured, operational, accountable. World: paper, ink and a green ledger. The memorable details are the sample decision trail and the interactive workspace, not decorative chrome. No customer proof, features or results were invented.

Existing tokens retained: paper `#f5f8f3`, surface `#ebefe8`, ink `#131914`, secondary `#4c534d`, action `#006d41`, dark workspace `#101814`; Source Serif 4 for headings, Libre Franklin for body and JetBrains Mono for system data. Spacing follows the existing 4/8-point scale where practical; browser and diagram internals have not all been rewritten onto an exact grid.

## Inventory and audit

| Surface | Audit and change |
| --- | --- |
| Navigation and mobile drawer | The fixed bottom CTA covered content while the top navigation repeated the action. Removed the bottom bar; retained the 44px menu, booking action, drawer, scroll lock and keyboard states. |
| Hero and sample console | A badge, centered stack, grid, glow and motion competed with the decision. Replaced with a quiet split composition and labeled the console an example. Removed the autoplay loop and zoom-to-fit behavior. |
| Thesis and data flow | The numbered eyebrow and looping diagram did not aid comprehension. Removed the folio and animation; retained the data-to-decision illustration and its accessible text. |
| Services | Repeated numbered labels and shaded stages dominated the descriptions. Removed folios, used quiet separators and flat stages; kept all three examples and copy. |
| Demo / pipeline | The simulated values could be mistaken for live data and the mobile bar obscured steps. Labeled it sample data, removed the overlay and preserved the run control and statuses. |
| Demo / automation | Mobile hid the contract, previous invoices and invoice comparison. Restored that context; approve, reject and replay remain interactive. |
| Demo / value estimate | Mobile hid the formula and comparison. Restored both, enlarged slider touch areas and retained the calculation. |
| Industries and integrations | Removed the folio and decorative surround; retained the complete list and hub. |
| Method | Removed the folio and decorative striping from the operate phase; kept the timeline and assumed markers. |
| Questions | Removed the folio and retained readable, always-visible answers; no fabricated proof added. |
| Security | Removed the folio and decorative stage treatment; retained commitments and sample audit log. |
| Booking | Removed the folio and bottom obstruction; retained labels, errors, status, endpoint and recovery copy. Inputs use 16px on phones to avoid browser zoom. |
| Closing and footer | Kept the existing CTA and links, without a scroll-triggered curtain or magnetic displacement. |
| Privacy, terms and 404 | Added a shared readable document shell and skip link; policy text was not changed. Privacy and terms remain drafts requiring counsel review. |

The existing Lenis driver, anchor/history handling, reduced-motion fallback, tab logic and contact API remain. Pointer spotlights, magnetic CTAs, per-section reveal animations, hero parallax and the decorative iris were removed. No native mobile APIs or haptics were added to a web-only project.

## Verification and limitations

- `npm test` passes for local and Vercel contact handlers; production delivery was not tested. `CONTACT_TO` and SMTP still need production configuration.
- Chromium checks at 1440×900, 390×844 and 320×640: no horizontal overflow; tested drawer lock, anchor links, demo pipeline, approval/rejection/replay, calculator, invalid form, mocked success and failure with retained inputs, reduced-motion changes, and demo deep link.
- Keyboard skip link, Back/Forward restoration, JavaScript-disabled readability and all three document pages tested. Automated axe WCAG 2/2.1 A/AA scans returned no violations at 1440 and 390 for the homepage, or at 390 for the document pages. This is not a full accessibility audit.
- Copy lint: 0 FAIL / 0 WARN. A one-run performance check reported 0 FAIL and 6 warnings (font budget and busy host), with measured CLS 0.000 in that run. This is not a guarantee of future performance.
- **GATE: OPEN 31 (rounds used up).** The checker requires full-viewport tiles, strictly aligned splits and an authored entrance/moment; the content-led heights, asymmetric hero and reduced decorative motion intentionally differ. It also flagged copy/category, mock-button/card-family and 390px hero-fold rules. Exact findings are in `.taste-skill/gate.json`. The existing core-pill contrast waiver did not match an open finding and was ignored. The first-round focus-ring findings were addressed and were absent in later rounds.
- `impeccable detect` reported 18 anti-patterns and 3 advisories. They include section/list padding findings and static selectors for pulse/halo and nested cards in the shared kit; not all have been individually resolved. The runtime example and stages no longer use the animated hero loop or radial surround, but the shared kit is not modified to silence the detector.

After the final gate, an additional visual sweep exposed a desktop thesis diagram escaping its panel and overlapping body copy. The panel positioning was corrected and the decorative diagram halos suppressed. Diagram bounds were checked at 1440, 768, 390 and 320px; the gate's recorded result predates that correction and was not rerun after its three-round limit.
