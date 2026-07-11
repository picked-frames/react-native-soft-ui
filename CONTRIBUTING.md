# Contributing to react-native-soft-ui

Thanks for your interest in improving the library! This is a small project, so the process is light.

## Use of AI assistants

**AI tools may help you write code changes.** That's welcome and expected.

**Pull request and issue descriptions must be written by a human.** Please write, in your own words, what you changed (or what you're reporting) and why. Do not paste an AI-generated summary as the PR or issue body. Reviewers rely on the description to understand intent and trade-offs, and a human-written explanation is what makes that useful.

If your PR description looks machine-generated, you'll be asked to rewrite it before review.

## Project layout

This is an npm-workspaces monorepo:

- `packages/react-native-soft-ui` — the published library (TypeScript, built `src` → `lib` with `tsc`).
- `example` — an Expo app that showcases every component and doubles as the manual test bed.

## Getting started

```sh
npm install            # install all workspaces
npm run build          # type-build the library (src → lib)
npm run typecheck      # type-check without emitting
npm run example ios    # run the showcase app (or: android)
```

The example imports the library by its package name and resolves to the library's TypeScript source, so changes to `packages/react-native-soft-ui/src` are picked up live by Metro — no rebuild needed while developing.

## Making a change

1. Create a branch off `main`.
2. Make your change. Keep components accessible (roles, states, labels) and prefer the shared design tokens/constants over magic numbers.
3. If you touched anything in `packages/react-native-soft-ui`, add a changeset describing the change for the changelog:

   ```sh
   npx changeset
   ```

   Pick `patch` for fixes, `minor` for new features/components, `major` for breaking API changes. Changes that only touch the `example` app or repo tooling don't need a changeset.
4. Run `npm run typecheck` and verify your change in the example app (ideally in more than one theme).
5. Open a PR against `main` with a human-written description.

## Releases

Releases are automated with [Changesets](https://github.com/changesets/changesets) and published to npm with GitHub Actions using [Trusted Publishing (OIDC)](https://docs.npmjs.com/trusted-publishers) — there's no long-lived npm token. Merging the "Version Packages" PR (opened automatically when changesets land on `main`) bumps the version, updates the changelog, and publishes.

## Code style

Formatting is handled by Prettier:

```sh
npm run format
```
