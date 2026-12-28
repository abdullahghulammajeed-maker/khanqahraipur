# Khanqah Raipur

The Next.js application is in app/. Use Node 22 or 24. Run `npm install`, `npm test`, then `npm run dev`. The production commands are `npm run build` and `npm start`. Run `npm run verify` after a default offline build to check generated pages. The original HTML files are preserved in Git at ca90278. Never publish the repository root as a static folder or use the old admin. Serve the Next.js application on a host with incremental regeneration. The old HTML URLs redirect to /ar.

Arabic is the default. Switch between /ar, /ur and /en. Each language has a /studio route. Local preview uses lib/seed.json from the original HTML. An empty live database shows no sample content.

## Project guide

| Folder | Responsibility |
| --- | --- |
| app/[lang] | Page routing, metadata, language direction and style imports |
| components/layout | Header, language switcher and footer |
| components/archive | Homepage, shortcuts, methodology, search, bookmarks, reader, PDF and lineage views |
| components/studio | Admin sign-in, dashboard, editor, site settings, OCR and quote design |
| lib/locales | Arabic, Urdu and English interface labels |
| lib/firebase | Shared content reads, authenticated writes and book uploads |
| lib/reports.mjs | Publication totals, language counts and CSV output |
| styles | Shared typography, layout, archive, reader, forms, dashboard and mobile styles |
| tests | Content, translation, report and generated page checks |

Use `npm run dev` for local editing. It starts a loopback-only server. With LOCAL_STUDIO_HASH in the untracked .env.local file, choose Sign in from the header or menu and enter the local code. Changes, test messages and PDFs stay in .local-archive/. The access code is never used for live publishing. A default production build with Firebase disabled is a read-only preview. Use `npm run dev:firebase` only for configured Firebase testing.

The homepage rotates up to four publications, starting with the first pinned item. Otherwise the feature uses an available article or biography. The daily highlight, contact details, seal and audio source are editable in Settings. Audio starts on demand. The headphones control stops playback on a second click. Theme and reading preferences stay on the device.

Each section counts a publication once. Language columns count available titles, so their sum can exceed the number of publications. The homepage methodology describes the archive's editorial approach and does not certify individual records.

The studio can export and merge JSON backups. Store PDFs separately. The import updates matching IDs and is not transactional. Make a backup before import. The admin-only drafts collection protects draft records. Public PDF download links and legacy records remain accessible independently of draft status. Review the legacy document for any private material before making it readable. The contact form accepts bounded public submissions. Configure abuse protection and check the new Firestore rules before launch.

## Connect the existing project

1. Confirm project khanqahraipur-25f31 in the Firebase console with its owner. Back up current data and rules. Verify the web config against lib/config.json. Review the existing collections before deploying rules, especially if the project has other apps. The rules deny access to unmatched paths. The legacy public document must contain only public material.
2. Enable Firestore, Google sign-in and the configured Storage bucket if needed. Add the deployment host to Authentication authorized domains. Check Storage billing and browser CORS for PDF reads before enabling uploads. Keep credentials outside the repository.
3. Test the rules in a development project or emulator. Anonymous and ordinary signed-in users must fail to write entries, settings or files. Even admins cannot modify legacy data. Test entry creation, updates and removal with a verified Google user carrying the boolean admin claim. Deploy from the project root using `firebase deploy --only firestore:rules,storage --project khanqahraipur-25f31` after reviewing any existing rules. Retire the old site at cutover.
4. Set SITE_URL to the public HTTPS origin and NEXT_PUBLIC_ARCHIVE_LIVE=true at build time. Leave NEXT_PUBLIC_STUDIO_ENABLED=false for read-only UI. Rebuild. Check all languages and the sitemap. A missing legacy document is valid. A permission error is not treated as an empty database.
5. When ready, set NEXT_PUBLIC_STUDIO_ENABLED=true and rebuild. Sign in once at /ar/studio with the intended Google account. The first attempt creates an Authentication record but cannot publish. Check its UID and verified email in Authentication. On a trusted workstation with Application Default Credentials for this project, run `npm install --prefix ops` and `node ops/access.mjs grant UID EMAIL` with the actual values. Sign in again. To remove access use `node ops/access.mjs revoke UID EMAIL`. Existing ID tokens may persist until expiry. For urgent lockdown deny writes in deployed rules. The UI flags alone do not enforce access.

### Production access code

Enable Email/Password in Firebase Authentication. Use a verified account with a password provider and grant its UID the admin claim with the command above. Deploy both rules files. With both public feature flags enabled, Studio accepts the Firebase email and password. Set NEXT_PUBLIC_STUDIO_EMAIL to a public administrator email and rebuild to show only the access-code field. The code is the Firebase password, entered at sign-in. Keep passwords out of environment variables and source control. The development code hash is separate.

## Editorial workflow

Choose a section and add or edit a record. Supply at least one translated title. Other languages use the available original. Publish only material intended for public reading. New records go to entries, settings to publication/profile. The original site_data/khanqah_raipur_main and pdf_chunks remain read-only. A deletion hides the entry using a marker. It does not erase underlying files or revoke existing download URLs. Purge files separately if needed. Public pages refresh on subsequent requests after the cache interval.

Use one chain per line with / between successive names after the root. For sources that only identify generations, enter layers instead to avoid implying individual links. OCR runs in the browser using Tesseract and Urdu language data. Proofread before publishing. The card tool exports a 1080 × 1350 PNG for upload in Gallery. The reader loads PDF.js on demand. These tools need network access to their respective CDNs. New PDF uploads are limited to 100 MB and inline images to 600 KB.
