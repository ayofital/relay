# Progress

One entry per working session, newest first. Claude drafts each entry; Abdullateef checks and corrects it before it's committed.

## 2026-11-25: M0 setup, Git and first TypeScript install

**What I did**
- Finished `package.json`: fixed a `test` script that called itself, added `private`, `engines` and the MIT `license`.
- Turned the folder into a Git repo and made my first commits, including one fixed with `git commit --amend`.
- Installed TypeScript 7 and `@types/node` as dev dependencies.
- Reinstalled packages after finding my computer had switched to Node 16.

**What I learned**
- What `package.json` fields do, and that `"type": "module"` decides whether `import` works.
- Exit codes: 0 means success, anything else means failure.
- Git's three places: working folder, staging area, history. `git status --short` codes, and reading the two columns.
- Conventional Commits: a message says what the change does, not which files changed.
- `.gitignore` can't hide a file that's already committed.
- `dependencies` vs `devDependencies`, and why `package-lock.json` is committed but `node_modules/` isn't.
- Node 24 runs `.ts` files but doesn't check types; only `tsc` does.

**What's confusing**
- (Add anything here.)

**Exceptions:** none. Claude wrote only its agreed files (config, `LICENSE`, lessons), each in a commit with a `Co-Authored-By: Claude` trailer.

**Next step:** TypeScript basics lesson, then my first `.ts` file in `src/`.
