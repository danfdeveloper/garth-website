# Garth Betts — portfolio site

A static site (`index.html`, `styles.css`, `script.js`) hosted on Vercel, with content edited by Garth in a Sanity Studio dashboard (`studio/`).

```
index.html, styles.css, script.js   the website (no build step)
studio/                             the editing dashboard (Sanity Studio)
studio/seed/starter.ndjson          starter categories + settings to import
EDITING.md                          guide for Garth
```

How it fits together: Garth edits in the Studio, Sanity stores the text and photos, and the site loads them straight from Sanity's API whenever someone opens the page. Nothing needs redeploying when content changes.

Until the Sanity project ID is set in `script.js`, the site shows placeholder content.

## One-time setup (about 20 minutes)

You need Node 22.12 or newer.

**1. Create the Sanity project**

1. Sign up at [sanity.io](https://www.sanity.io) and create a new project at [sanity.io/manage](https://www.sanity.io/manage). Name it "Garth Betts", with a dataset called `production` set to **public** (public lets visitors' browsers read it; only logged-in members can edit).
2. Copy the **Project ID** from the project page.

**2. Configure and deploy the Studio**

```bash
cd studio
cp .env.example .env              # then paste the project ID into .env
npm install
npx sanity login
npx sanity dataset import seed/starter.ndjson production   # adds the 4 categories
npm run deploy                    # publishes the dashboard to https://garthbetts.sanity.studio
```

If `garthbetts` is taken, change `studioHost` in `studio/sanity.cli.ts` and deploy again. To try the Studio locally first, run `npm run dev` and open http://localhost:3333.

**3. Point the site at Sanity**

In `script.js`, set the project ID:

```js
const SANITY = {
  projectId: 'abc123xy',
  ...
```

**4. Allow the site to read from Sanity**

In [sanity.io/manage](https://www.sanity.io/manage) → your project → **API** → **CORS origins**, add each address the site runs on, with "Allow credentials" **off**:

- `https://your-site.vercel.app`
- your custom domain, e.g. `https://garthbetts.com`
- `http://localhost:3000` (or whichever port you preview on locally)

**5. Host on Vercel**

Push this folder to a GitHub repo and import it at [vercel.com/new](https://vercel.com/new). Framework preset: **Other**. Leave the build command and output directory empty. `.vercelignore` keeps the `studio/` folder off the website.

**6. Invite Garth**

[sanity.io/manage](https://www.sanity.io/manage) → project → **Members** → **Invite**, using Garth's email with the **Editor** role. Garth can log in with that email, Google or GitHub. Then send Garth `EDITING.md` and the Studio link.

## Changing what Garth can edit

The fields Garth sees are defined in `studio/schemaTypes/`. To add a field:

1. Add it to the schema (e.g. `workItem.ts`) and run `npm run deploy` in `studio/`.
2. Add it to the `QUERY` in `script.js`, then render it where it should appear.

Most one-off extras don't need this: every gallery piece has an **Other details** list (label → value) that shows in the full-screen viewer automatically.

## Contact form

The form has no backend: it opens the visitor's mail app with the message filled in, addressed to the email in Site settings. To receive messages directly instead, hook it up to a form service such as Formspree and replace the submit handler at the bottom of `script.js`.
