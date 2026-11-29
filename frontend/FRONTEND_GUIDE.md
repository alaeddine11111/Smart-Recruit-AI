# SmartRecruit AI frontend guide

This guide describes the Angular web interface as it is currently implemented: its routes, page contents, visible actions, and the APIs those actions use. It is intended as a map for understanding and redesigning the frontend, not as a product specification.

## At a glance

- **Framework:** Angular, with standalone components and lazy-loaded route pages.
- **App shell:** `src/app/app.html` contains only `<router-outlet />`. There is no single global navigation bar; each page supplies its own header or navigation.
- **Global styling:** `src/styles.css` imports Tailwind and defines the chalk/white/navy/cobalt/yellow/berry design tokens and UI/document fonts. Several offer and recruiter pages use inline templates and Tailwind utility classes; other pages have separate HTML and CSS files.
- **Language:** The login, CV, recommendations, interview, and admin experiences are mostly French. Offer browsing and recruiter tools, plus the applications page, are mostly English.
- **API calls:** Frontend services use fixed `http://localhost` URLs. The HTTP interceptor adds the stored JWT as a Bearer token to requests when a user is logged in.
- **Authentication storage:** The JWT and user object are saved in browser `localStorage` (`sr_token`, `sr_user`). Logout clears both and navigates to `/connexion`.

## Route map and access

| URL | Page | Intended user/access |
|---|---|---|
| `/` | Redirects to `/connexion` | Everyone |
| `/connexion` | Login | Everyone |
| `/inscription` | Candidate registration or recruiter request | Everyone |
| `/tableau-de-bord` | Role-specific dashboard | Logged-in users |
| `/mon-cv` | CV upload and candidate profile editor | Logged-in user; intended for candidates |
| `/recommandations` | Ranked internal and external offer matches | Logged-in candidate |
| `/mes-candidatures` | Candidate application history | Candidate |
| `/preparation-entretien` | Interview practice and session history | Candidate |
| `/offres` | Search internal SmartRecruit offers | Logged-in user |
| `/offres/externes` | Search third-party job offers | Route itself has no login guard |
| `/offres/:id` | Internal offer details and apply | Logged-in user |
| `/recruteur/entreprise` | Recruiter company profile | Recruiter or admin |
| `/recruteur/offres` | Recruiter's offer list | Recruiter or admin |
| `/recruteur/offres/new` | Create an offer | Recruiter or admin |
| `/recruteur/offres/:id/edit` | Edit an offer | Recruiter or admin |
| `/recruteur/candidatures` | Applications received by recruiter | Recruiter or admin |
| `/recruteur/candidatures/:id` | Application and candidate details | Recruiter or admin |
| `/admin/demandes` | Review recruiter account requests | Admin |
| Any unmatched URL | Redirects to `/connexion` | Everyone |

The route guards redirect unauthorized users to the login page; they do not render a dedicated “not authorized” page. The external-offers route is notably not guarded at the route level, although saving an external click to application history calls a protected API.

## Pages and actions

### Login — `/connexion`

**Displays:** Login heading, email and password inputs, validation messages, server error feedback, and a decorative resume/job-offer preview. The preview changes when the registration role is switched; it is not user-entered profile data.

**Actions and destinations:**

- **Se connecter:** submits credentials to the auth API. On success, candidates go to `/mon-cv`; other roles go to `/tableau-de-bord`.
- **Créer un compte:** opens `/inscription`.
- If a recruiter registration request was just submitted, the form is replaced by a confirmation state. **Aller à la connexion** returns to `/connexion`.

### Registration — `/inscription`

**Displays:** A role selector, account fields, and the same illustrative resume/offer preview.

- **Candidat** shows name, email, password, optional phone and city. **Créer mon compte** creates the account immediately, logs the user in, and navigates to `/mon-cv`.
- **Recruteur** shows name, email, password, company name, optional job title, company website, and description. **Envoyer ma demande** submits a request for admin approval; it does not immediately create an active recruiter session. A confirmation message then appears.
- **Déjà inscrit ? Se connecter** opens `/connexion`.

Name, email, password (minimum eight characters), and recruiter company name are validated in the browser. The backend can impose additional rules.

### Dashboard — `/tableau-de-bord`

The content depends on the signed-in role. All variants show the user's name and **Se déconnecter**.

- **Candidate:** loads the account and profile, then displays personal details, validated skills, experience, and education. Empty sections show explanatory messages.
  - **Consulter les offres d’emploi** → `/offres`
  - **Mes candidatures** → `/mes-candidatures`
  - **Préparer un entretien** → `/preparation-entretien`
  - **Modifier mon profil** → `/mon-cv`
- **Recruiter:** displays links to company profile, own offers, received applications, and publishing an offer. It also shows total/pending/accepted/rejected application counts and counts by offer.
  - **Profil de l’entreprise** → `/recruteur/entreprise`
  - **Mes offres** → `/recruteur/offres`
  - **Candidatures reçues** → `/recruteur/candidatures`
  - **Publier une offre** → `/recruteur/offres/new`
- **Admin:** links to recruiter account requests and displays a users table with name, email, role, and creation date.
  - **Demandes de comptes recruteur** → `/admin/demandes`

### CV and profile editor — `/mon-cv`

**Displays:** Current uploaded PDF (name, size, date), a drag-and-drop/file-selection area, upload progress and analysis state, then an editable profile with personal details, detected/legacy/validated skills, experiences, and education.

**Actions:**

- **Choisir un fichier / Remplacer mon CV:** opens a file picker. Dragging a PDF onto the drop area is also supported. Only PDFs up to 5 MB are accepted.
- **Déposer ce CV:** uploads the selected file to the CV API, then polls analysis status every two seconds. A successful analysis refreshes the profile. A failed analysis is shown in the result area.
- **Retirer:** clears the selected file before upload; it does not delete the already uploaded CV.
- **Enregistrer mes informations:** saves title, phone, location, and summary.
- Skill checkboxes select/deselect detected, legacy, and previously validated skills.
- **Enregistrer mes compétences:** saves the selected skills and calls profile validation. The page explains that detected skills are not validated until the candidate confirms them.
- **Ajouter une expérience / Ajouter une formation:** opens an editor form. **Enregistrer** adds or updates the item; **Annuler** closes the editor without saving.
- **Modifier:** loads an existing experience/education record into the editor.
- **Supprimer:** immediately saves the profile without that record (there is no confirmation dialog in this page).
- **Mes recommandations** → `/recommandations`; **Mon tableau de bord** → `/tableau-de-bord`; **Se déconnecter** logs out.

The PDF and profile data use the CV service on port `8082`; CV analysis depends on the OCR service on `8083`.

### Recommendations — `/recommandations`

**Displays:** Ranked internal and external offers, match percentage/progress bar, explanation, employer/location, description, matching skills, and skills to develop. Notices explain the score limitations for external listings and report unscored/temporarily unavailable external offers.

The page requires a candidate profile marked valid and at least one validated skill. Without them, the page displays the reason and may link to `/mon-cv`.

**Actions:**

- **Réessayer:** recalculates recommendations.
- **Revoir mon CV / Mon CV:** opens `/mon-cv`.
- **Toutes les offres:** opens `/offres`.
- **Voir l’offre** for an internal offer → `/offres/:id`.
- **Voir l’offre originale** for an external offer → opens the source site in a new tab.
- **Se déconnecter** logs out.

The page gets internal offers and external search results, then submits offer/profile skill data to the matching API (`8082`); offers and external search use `8084`.

### Internal offer search — `/offres`

**Displays:** Searchable/paginated internal offers. Each card shows title, company, location, contract type, up to five skills, and publication date.

- Title, location, comma-separated skills, and contract type fields filter results automatically after a short debounce.
- Selecting an offer card opens `/offres/:id`.
- **Offers from other sites** opens `/offres/externes`.
- **Previous / Next** change pages when there is more than one page.

Offer data comes from port `8084`.

### Internal offer detail — `/offres/:id`

**Displays:** Title, employer, location, contract, optional salary range/currency, required skills, description, publication date, and—when available—company details.

- **Back to offers** → `/offres`.
- **Apply:** submits an internal application. It changes to **Applied** on success or if an application already exists; errors are shown below the button. The user must be signed in as a candidate.

### External offer search — `/offres/externes`

**Displays:** Third-party listings with title, employer, location, source, short description, and a translation/source-language note when available.

- **Search:** submits the keyword and optional location fields.
- **Back to Smart-Recruit offers** → `/offres`.
- **See matches for my profile** → `/recommandations`.
- **Apply on [source]** opens the external application page in a new tab and separately records the redirect in application history. If tracking fails, the external page still opens and an error is shown.

These are links to outside job listings; applying happens on the external provider's website, not in SmartRecruit.

### Candidate applications — `/mes-candidatures`

**Displays:** Two histories:

- Internal applications: offer, company/location, application date, and pending/accepted/rejected status.
- External redirects: offer, company/source, click date, and a redirected status.

**Actions:** **Back to offers** → `/offres`; **View offer** opens the internal offer detail; **Open original application page** opens the external job site in a new tab. This page is read-only.

### Interview preparation — `/preparation-entretien`

**Starting state:** Describes personalized interview practice, offers an optional internal job selector (or general interview), and lists prior sessions with date, question count, and score/status.

- **Démarrer un entretien:** creates a session and generated questions. Requires at least one validated profile skill. An optional offer tailors the session.
- Selecting a history item opens that session.

**Active session:** Shows target offer/general session, status, progress, current question/type, answer text area, and feedback after a submitted answer.

- **Envoyer ma réponse:** sends the answer for evaluation; advances to the next unanswered question and displays score, relevance, accuracy, missing points, and advice.
- **Terminer et voir mon bilan:** appears after all questions are evaluated; ends the session and shows overall score, strengths, weaknesses, improvement areas, advice, and per-question feedback.
- **← Toutes mes sessions** returns to the start/history view.
- **Mon CV**, **Toutes les offres**, **SmartRecruit AI**, and **Se déconnecter** navigate to CV, offers, dashboard, and logout respectively.

History/session data is handled by the CV API on port `8082`; the page loads offer choices from `8084`. AI actions require the configured backend AI integration. Note: the page copy currently says Gemini generates the questions; the Java `InterviewAiClient` in the CV service is configured to call Groq. Verify the intended provider/copy before changing or documenting that behavior.

### Recruiter company profile — `/recruteur/entreprise`

**Displays:** A form for company name (required), description, sector, city, website, contact email, phone, logo URL, and address. Existing company information is loaded into the form; otherwise the page prompts the recruiter to create it.

- **Save company:** creates or updates the recruiter's company profile, shown to candidates on offers. The page shows success/error feedback.

Uses the offers API on `8084`.

### Recruiter offer list — `/recruteur/offres`

**Displays:** A table of own offers with title, location, contract, status, and creation date. A status selector filters the list.

- **Post an offer** → `/recruteur/offres/new`.
- **Publish:** changes a non-published offer to published.
- **Close:** changes a published offer to closed.
- **Edit** → `/recruteur/offres/:id/edit`.
- **Delete:** asks for browser confirmation, then deletes the offer.
- **Previous / Next:** paginate the table.

### Create/edit offer — `/recruteur/offres/new`, `/recruteur/offres/:id/edit`

**Displays:** Form for title, description, location, contract type, salary minimum/maximum, comma-separated required skills, and status. Edit mode loads the selected offer.

- **Create offer / Save changes:** validates and saves, then returns to `/recruteur/offres`. Currency is currently sent as TND.
- **Cancel** → `/recruteur/offres`.

### Recruiter applications — `/recruteur/candidatures`

**Displays:** Applications received, with candidate name/email, offer, application date, and status.

- Offer selector filters by one of the recruiter's offers.
- Status selector filters pending/accepted/rejected.
- Candidate name/email text input filters the already-loaded results as you type.
- **View details** → `/recruteur/candidatures/:id`.
- **Back to dashboard** → `/tableau-de-bord`.

Application data and stats come from `8084`; candidate names are fetched through `8081`.

### Recruiter application detail — `/recruteur/candidatures/:id`

**Displays:** Application status/date and applied offer, candidate contact details, validated skills, education, experience, and uploaded CV metadata. Sections can show an error independently if a particular data source is unavailable.

- **Back to applications** → `/recruteur/candidatures`.
- **Keep pending**, **Accept**, and **Reject:** each asks for confirmation, updates the application status, and shows success/error feedback.

This view combines APIs on ports `8081`, `8082`, and `8084`. It displays CV metadata; this page does not include a CV download button.

### Admin recruiter requests — `/admin/demandes`

**Displays:** Recruiter requests with company, requester name/job title, email, optional website/description, request date, status, and refusal reason when applicable.

- **En attente / Acceptées / Refusées:** tabs filter the requests by status.
- **Accepter:** approves a pending request and removes it from the currently displayed list.
- **Refuser:** opens an optional refusal-reason text area.
- **Confirmer le refus:** submits the refusal and removes the request from the current list.
- **Annuler:** closes the refusal form without submitting.
- **Tableau de bord** → `/tableau-de-bord`; **Se déconnecter** logs out.

Admin requests use the auth API on port `8081`.

## Frontend-to-backend map

| Port | Service | Frontend features using it |
|---|---|---|
| `8081` | Auth | Login/registration, current user, admin user list and recruiter requests, recruiter candidate contact |
| `8082` | CV/profile | CV upload and analysis status, candidate profile and skill validation, matching, interview sessions, recruiter candidate profile/CV metadata |
| `8084` | Offers | Internal/external offer search, company details, offer management, applications, recruiter stats |
| `8083` | OCR/AI | Called by backend services for CV extraction/AI tasks and external-offer translation; the browser frontend does not call it directly |
| `4200` | Angular dev server | Website UI |

The relevant frontend API code is in `src/app/core/`: `auth.service.ts`, `admin.service.ts`, `cv.service.ts`, `profil.service.ts`, `matching.service.ts`, `offre.service.ts`, `offre-externe.service.ts`, `entreprise.service.ts`, `candidature.service.ts`, and `interview-preparation.service.ts`.

## Useful source files when redesigning

- Route registration and page access: `src/app/app.routes.ts`, `src/app/features/offres/offres.routes.ts`
- Root shell and global styles: `src/app/app.html`, `src/app/app.css`, `src/styles.css`
- Auth pages: `src/app/features/auth/`
- Dashboard: `src/app/features/dashboard/`
- Candidate features: `src/app/features/condidat/` (folder name is spelled this way in the repo)
- Admin page: `src/app/features/admin/`
- Offer/recruiter pages: `src/app/features/offres/`
- API models/contracts: `src/app/core/models.ts`, `src/app/core/offers.models.ts`

Some pages keep their template and styles in a component `.ts` file rather than a separate `.html`/`.css` file. When redesigning, check the route component source as well as the stylesheets.

## Practical observations for a redesign

1. Build a shared header/navigation and consistent page layout deliberately; there is no shared app-wide navigation at present.
2. Choose a consistent display language. The current UI mixes French and English across routes.
3. Keep the existing route URLs or update links and route definitions together.
4. Preserve loading, empty, validation, and error states—not only the successful-data view.
5. Keep API keys out of browser code. The frontend calls local backend APIs; secrets belong in backend process configuration.
6. Candidate pages use the role in browser-stored user state for some conditional display, while APIs must still enforce authorization server-side.
