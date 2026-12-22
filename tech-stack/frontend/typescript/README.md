# Frontend — TypeScript

Use TypeScript for new browser features and gradually migrate existing JavaScript modules. Do not rewrite the whole site in one pass.

## Local setup

From this directory:

```sh
npm install
npm run typecheck
```

The shared production navigation source is maintained at `../../../js/navigation.ts`. GitHub Actions compiles it into `js/navigation.js` during the Pages deployment. Keep edits in the TypeScript source; the generated JavaScript file is a build output.
