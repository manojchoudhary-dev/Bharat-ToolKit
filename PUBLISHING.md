# Publishing Bharat Toolkit

Step-by-step for Manoj. Nothing here has been published yet — these steps
are yours to run.

## 0. Before you start

- Node 18+ installed (`node --version`).
- An npm account (create one free at https://www.npmjs.com/signup if needed).
- The GitHub repo: https://github.com/manojchoudhary-dev/Bharat-ToolKit
  (already created; the `repository` fields in every `package.json` point
  at it).

## 1. Push the code to GitHub

From this folder (`bharat-toolkit/`):

```bash
git init
git add .
git commit -m "Bharat Toolkit v1.0.0: india-format, india-validate, upi-qr, india-holidays"
git branch -M main
git remote add origin https://github.com/manojchoudhary-dev/Bharat-ToolKit.git
git push -u origin main
```

## 2. Check the package names are free on npm

Package names on npm are first-come-first-served. Check each one:

```bash
npm view india-format
npm view india-validate
npm view upi-qr-kit
> Name check done 5 Dec 2026 against the npm registry: `india-format`, `india-validate`, `upi-qr-kit` and `india-holidays` were all unregistered (404). The original name `upi-qr` was already taken, so the package is named `upi-qr-kit`. Re-run the `npm view` checks right before publishing in case anything changed.

npm view india-holidays
```

`npm view` returning **404 / "is not in this registry"** means the name is
free. If it prints package details, the name is taken — see the fallback in
step 4.

Also worth a 10-second look at each name on https://www.npmjs.com to see
whether a similar package already exists.

## 3. Publish each package

```bash
npm login          # opens the browser; log in with your npm account

cd packages/india-format
npm test           # must be green
npm publish --access public

cd ../india-validate
npm test
npm publish --access public

cd ../upi-qr
npm test
npm publish --access public

cd ../india-holidays
npm test
npm publish --access public
```

Then verify one from a clean folder:

```bash
mkdir /tmp/check && cd /tmp/check
npm init -y
npm install india-format
node -e "import('india-format').then(m => console.log(m.formatINR(1234567.5)))"
# → ₹12,34,567.50
```

## 4. If a name is taken — scoped fallback

Publish under your npm scope instead. For a package named e.g.
`india-format`, change the `name` in its `package.json` to
`@manojchoudhary-dev/india-format`, then:

```bash
cd packages/india-format
npm publish --access public
```

(`--access public` is required for scoped packages, otherwise npm makes
them private.) Update the install commands in the READMEs to the scoped
names before publishing the rest, so the docs match reality. The GitHub
repo name does not need to change.

## 5. Releasing updates later

1. Make the change + tests in the package.
2. Bump `version` in that package's `package.json`:
   - bug fix → patch (`1.0.1`)
   - new feature, backwards compatible → minor (`1.1.0`)
   - breaking change → major (`2.0.0`)
3. `npm publish --access public` from the package folder.
4. Commit and push; optionally tag: `git tag india-format-v1.1.0 && git push --tags`.

npm never allows re-publishing the same version, so every release needs a
version bump.

## 6. After publishing — getting the first users

- Add the npm links to the GitHub repo README (the package table).
- Post a short launch note where Indian developers hang out (X, dev.to,
  Hashnode, relevant Discord/Reddit communities) — one honest post about
  the problem each package solves beats ten promotional ones.
- Open the good-first-issues listed in CONTRIBUTING.md as real GitHub
  issues and label them `good first issue` so new contributors can find
  them.
- Apply to the Claude for Open Source program once the packages have real
  usage (or via the "ecosystem quietly depends on it" track with honest
  numbers): https://claude.com/contact-sales/claude-for-oss
