# CBSE declarations

Added `/cbse/declarations` using the existing CBSE document list, filters, inline PDF viewer, download controls and shared layout. The navbar's Declaration link opens this page. The result-archive entry from the legacy design points to `/academics#results`.

`src/content/cbseDeclarations.js` keeps titles, source order, descriptions, and file hashes separate from presentation. Current PDFs are stored under `public/CBSE files/declarations/`. The legacy website printout is archived at `reference/declarations/old-website-declarations.pdf`.

The original no-homework declaration remains dated 1 June 2025. Newer single-shift and animal-use declarations have since replaced their earlier PDFs. The current book list is for 2026-2027. No scanned document has been reconstructed or edited. Source school code 75026 is used on this page; other CBSE pages' existing metadata is unchanged.

The declarations page reads the office phone from the existing `src/config/contact.js`. Contact configuration edits already in progress have not been overwritten; other CBSE pages' contact content is unchanged.

Validation: source PDFs visually inspected, including both textbook pages and both homework pages; PDF hashes verified against originals; build/lint/tests and desktop/mobile navigation, filtering, inline viewing, downloads, direct document links and history checked.

## 2026–2027 disclosure refresh

The supplied 2026–2027 records replace the prior building safety, fire safety, water and sanitation, academic calendar, School Management Committee, Parent Advisory Committee, and possession certificate PDFs in the Mandatory Public Disclosure list. The two drinking water reports are appended after the supplied water and sanitation certificate in one three-page PDF so the existing disclosure record keeps a single preview and download.

The supplied `RESULT ARCHIVE.docx` adds the 2025-2026 Class X and Class XII Science, Commerce, and Humanities top results to `src/content/academics.json`. The original DOCX is retained at `reference/academics/RESULT ARCHIVE 2025-2026.docx` as the source. The supplied three-year results PDF replaces the previous Last Three Years Result disclosure.

Validation: production build succeeds. The disclosure directory still contains 14 PDFs, matching the 14 configured records.

## Text Books and curriculum

The CBSE Text Books menu now opens `/cbse/text-books`, matching the two-resource structure in the supplied legacy Text Books printout. It includes the supplied 2026-2027 textbook PDF and an external CBSE Curriculum link opening in a new tab. The user-specified URL, `https://cbseacademic.nic.in/curriculum_2024.html`, is preserved exactly and labelled as the 2023-24 curriculum, as shown on the official linked page.

`src/content/cbseTextBooks.js` stores the link metadata and references the current textbook document. The legacy Text Books printout is archived at `reference/declarations/old-website-text-books.pdf`. Desktop/mobile checks confirm the exact external link, PDF preview/download controls, navbar route and absence of horizontal overflow. Build, lint and all tests passed before this 2026-2027 content refresh.

## November 2026 document refresh

The supplied school-information form replaces the Mandatory Public Disclosure PDF, and the supplied class-wise three-year pass summary replaces the Last Three Years Result PDF. The 2026-2027 textbook list now appears in both the CBSE Text Books and Affiliation sections. Updated single-shift and no-animal-use declarations replace those records on the Declarations page. The third declaration attachment duplicates the single-shift declaration and is not listed twice. The older no-homework declaration remains because no new version was supplied.
