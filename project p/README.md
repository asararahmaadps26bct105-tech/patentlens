# PatentLens (with automatic claim retrieval)

Enter a patent number or Google Patents link, review the extracted claims, then analyse them
(Claim Understanding, Visual Claim Map, Product Comparison, Final Report).

## Run it (VS Code)
1. Install Node.js 18 or newer (https://nodejs.org).
2. Open this folder in VS Code, open the terminal (Ctrl+`).
3. Run: `node server.js`  (no `npm install` needed, there are no dependencies)
4. Open http://localhost:3000

Do not use Live Server or open index.html directly: the app needs the server for retrieval.
Optional: copy `.env.example` to `.env` to change the port.

## How retrieval works
Browser -> `GET /api/patent?q=...` on YOUR server -> server fetches the Google Patents page ->
server extracts title, abstract and numbered claims -> JSON back to the browser.
The browser never calls Google directly, so CORS is not a problem.
Only `patents.google.com` links and publication numbers are accepted (this also prevents the
server being used to fetch arbitrary sites). Results are cached for 10 minutes and each IP is
limited to 20 requests a minute.

## Security
No secret keys are needed for the current source. If you add an API that needs one
(for example EPO OPS), put it in `.env`, read it only in `server.js` through `process.env`,
and never place it in anything under `public/`. Do not commit `.env`.

## Honest limits
- Retrieval reads the public Google Patents page layout. If Google changes that layout, or blocks
  automated requests from your network, retrieval fails with a clear message and the paste or
  upload options still work. Check it against a few real patents before your demo.
- Some records have no machine-readable claims, and non-English records show Google's translation.
- Extracted claims can contain mistakes. That is why every claim is editable before analysis.
- Removing a claim keeps the other claim numbers. A claim that referred to a removed claim is shown
  as standing alone, with a note.
- Not legal advice. Check official records and talk to a registered patent agent.
