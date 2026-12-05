# LinkHub V7

A complete website interface for the LinkHub education concept, with a standalone distribution and a separate connected platform. The existing navy, ivory and gold design, nine-page structure, authentic city photographs and integrated evidence are preserved.

## Start

Extract the full folder and open `index.html`. No terminal commands, package installation or external image service are needed. Keep the nine HTML pages and `assets/` together. The standalone version supports opening from a local file or a static host such as GitHub Pages.

The connected edition is at **https://linkhub-learning-network.st-georges-2513.chatgpt.site**. It is private to the owner initially. This ZIP does not modify the existing GitHub repository or change the hosted edition’s audience.

## Pages

| Page | Contents |
| --- | --- |
| Home | Mission, sourced context, barrier explorer and country networks |
| Our hubs | Ten city photographs, country/subject/search filters, schematic maps, city dialogs and a six-room proposed hub tour |
| Programme | Two-to-five-year pathways, phased learning journey and application entry point |
| Learning | Lessons, quizzes, prepared study help, weekly planner, pathway finder, learner portal and connected-service entry point |
| Teachers | Proposed teaching roles, real independent education resources and guidance requests |
| Impact | Dated evidence, transparent cost model, scenarios and export |
| Support | Access support, the proposed one-off £5,000 reward and readiness checklist |
| About | Mission, evidence definitions, source links and complete photograph credits |
| Contact | Local enquiry drafting and authenticated submission in the hosted edition |

There is no competition page. The ten-slide presentation opens from the top bar or About page and includes source links and optional speaker notes.

## Four languages

Use the top-bar selector for English, French, German or Spanish. Translations are packaged locally, including the main content, learning materials, quizzes, forms, presentation and generated interface labels. The choice is saved where browser storage is available and carried in local page links. User-entered text stays as written. Original photograph titles, authors, provider names and licence identifiers are retained where appropriate.

## Learning and local records

- Twelve introductory lessons across economics, mathematics, business, English, computing and biology.
- Six four-question practice quizzes with explanations and saved best scores.
- Prepared explanations for study questions, including translated prompt matching.
- Weekly planner with exact time totals, two-to-seven study days, selected subjects and text download.
- Four interest pathways with illustrative programme durations.
- A local visitor profile, application drafts, guidance preferences and message drafts.
- A dashboard reflecting lesson/quiz progress and the saved weekly plan.
- A printable or downloadable HTML learning-studio record. Use Print / Save PDF in the browser to produce a PDF.
- Validated JSON backup/import, with a review step before replacement.

A local visitor profile is not a secure account. Avoid personal details on shared browser profiles. Storage may be cleared or unavailable; download a backup when needed. Imported delivery claims are marked unverified rather than treated as sent messages.

## Connected services

The hosted application uses platform sign-in and a private database. The source is saved in its own project repository; its runtime, database and secrets are not included in this static ZIP.

The service supports account sync with conflict detection, user-owned records, idempotent application/enquiry submissions, private request/reply threads, organiser review, published session slots, capacity-checked bookings, cancellation and calendar files. Booking creates an organiser conversation for joining instructions. An application is an expression of interest in a proposed programme, not an offer of admission.

An organiser must publish real times before any are bookable. No teachers, available appointments, admissions decisions or messages are prepopulated. Replies are in the website inbox; this version does not claim to send email or SMS notifications.

The live AI route is implemented on the server and requires an authorised API key. It is not activated without that connection. The prepared lesson helper remains available. AI calls use the question, selected lesson context and recent conversation text; the website does not save that chat to its database. The server applies request limits. No API key belongs in `config.js`, browser code or a public repository.

Signing out clears account-owned local copies. Account-boundary and origin checks protect mutations. Deleting connected data removes stored learning and request content while retaining a minimal account-version marker so stale writes cannot restore deleted content.

## Model and evidence

All locations are candidate cities; photographs show the real cities and do not claim to show operating LinkHub premises. The proposed full programme lasts two to five years. The £5,000 reward is one proposed payment after completing the full programme and teacher assessment, subject to funding and approved eligibility rules. There is no live reward-payment service or accredited LinkHub degree.

The cost model is an illustrative cohort model, in GBP. It includes teaching/operations, access support, one-off setup, completion rewards and a contingency. Assumptions are editable. A zero-completion scenario correctly leaves cost per graduate undefined. The model does not claim a measured return on investment.

Spain and Luxembourg statistics keep their original years and definitions. Sources are linked beside the claims and on About. They are context indicators, not LinkHub results or a country ranking.

## Photographs and offline assets

All ten JPEG photographs are bundled in `assets/images/`. They require no Unsplash connection. `PHOTO-CREDITS.md` and `PHOTO-CREDITS.json` retain authors, original sources, exact licences and modification notes. Preserve those credits when copying or publishing the site. No external fonts, chart libraries, image CDNs or map SDKs are required for page rendering.

## Accessibility and verification

The interface includes skip navigation, native form labels and dialogs, visible keyboard focus, responsive layouts, reduced-motion support, larger reading text, language metadata and keyboard-operated tabs, tours and slides. Wide study tables scroll inside their own container.

Validation covered local links/anchors, unique IDs, JavaScript syntax, translated labels and restoration, real city assets, portal/import/identity logic, server authorisation and account isolation, duplicate retries, record conflicts, booking capacity/cancellation and mobile layouts. The live AI provider has not been tested without an authorised connection. A school-network or physical-device test is not implied by the browser checks.
