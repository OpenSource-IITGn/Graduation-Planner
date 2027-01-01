# Graduation Planner

A course and credit planner for IIT Gandhinagar BTech students, built with React and Vite. It runs entirely in the browser: plans are kept in local storage and saved to `.gradplan.json` files. There is no server.

This is an unofficial planning aid. Your faculty advisor and the academic office confirm what counts.

## Run it

```sh
npm install
npm run dev      # local server
npm test         # tests
npm run build    # production build in dist/
```

## Where things are

| Path | Contents |
| --- | --- |
| `src/data/` | The rules: course catalogue, programmes and baskets, minors. Edit these when an advisory changes. |
| `src/lib/engine.js` | Works out baskets, checks, minors and totals from a plan. Never changes the plan. |
| `src/lib/actions.js` | Everything that changes a plan. |
| `src/lib/planFile.js` | Reads and writes plan files. |
| `src/lib/portal.js` | Reads courses copied from the institute portal's grade page. |
| `src/hooks/usePlan.js` | Current plan, undo and local storage. |
| `src/components/` | The interface. |
| `docs/gradplan-format.md` | The plan file format. |

## Deployment

Every push to `main` or `master` tests, builds and publishes to GitHub Pages through `.github/workflows/deploy.yml`. In the repository settings, under Pages, the source must be "GitHub Actions".

The site address follows the repository name. The build uses relative paths, so renaming the repository needs no code change.
