# M0 lesson: Git basics and your first commit

This lesson assumes you know nothing about Git. Every new word is explained the first time it appears.

The examples use a toy project called `pizza-timer`, not Relay. You'll apply the ideas to Relay yourself.

## Words you'll need first

| Word | Meaning |
| --- | --- |
| **Terminal** | The window where you type commands instead of clicking. In VS Code: menu **Terminal → New Terminal**. Yours runs PowerShell. |
| **Command** | One instruction you type into the terminal and run with Enter. For example, `git status`. |
| **Flag** | An extra option added to a command, starting with `-` or `--`. In `git init -b main`, `-b main` is a flag. |
| **Folder** (directory) | The same folder you see in File Explorer. Your terminal is always "inside" one folder. |

## What Git is

Imagine writing an essay and saving `essay-v1.docx`, `essay-v2.docx`, `essay-final.docx`, `essay-final-REAL.docx`. That's messy, and you can't easily see what changed between versions.

**Git does that job properly.** It saves snapshots of your whole project and keeps them in order. Each snapshot is called a **commit**, and it records:
- Exactly which lines changed
- Who made the change, and when
- A short message saying why

You can look back at any commit, compare two of them, or return to an old one if something breaks.

## Git is not GitHub

- **Git** is a program on your computer. It works without the internet.
- **GitHub** is a website that stores a copy of your project, so others can see it and you have a backup.

Everything in this lesson happens on your own computer. Putting the project on GitHub comes later.

## What a repository is

A **repository** (often shortened to **repo**) is a project folder that Git is tracking.

To make a normal folder into a repo, you run `git init` once. It creates a hidden folder called `.git` inside your project, where Git keeps all the snapshots. Your own files aren't changed. Don't edit or delete the `.git` folder.

## What a branch is

A **branch** is a separate line of work. You can try something on a branch without disturbing the main version, and join the two later.

For now you only need one branch, and by convention it's called `main`. That's why the command below is `git init -b main`.

## The three places a change can be

Saving a commit takes two steps, not one. Think of posting a parcel:

| Place | Parcel comparison | What it is | How a change gets there |
| --- | --- | --- | --- |
| Working folder | Items on your desk | Your files as they are on disk right now | You edit and save a file |
| Staging area | The open box | Changes you've chosen for the next commit | `git add` |
| History | A sealed, labelled parcel | Saved commits | `git commit` |

**Why two steps?** Because you choose what goes in each box. If you changed two unrelated things, you can stage and commit one, then stage and commit the other. That gives you small commits that each make sense on their own.

## The commands, one at a time

| Command | What it does | Does it change anything? |
| --- | --- | --- |
| `git --version` | Shows that Git is installed, and which version | No |
| `git init -b main` | Turns the current folder into a repo with a branch called `main` | Yes, once |
| `git status` | Shows what has changed and what is staged | No, always safe |
| `git add index.js` | Stages one file (puts it in the box) | Only the staging area |
| `git diff --staged` | Shows exactly what you're about to commit | No |
| `git commit -m "feat: add oven timer"` | Seals the box with that message. `-m` means "message". | Yes |
| `git log --oneline` | Lists the commits so far, one per line | No |

**Run `git status` whenever you're unsure.** It changes nothing, and it usually tells you what to do next.

**Add files by name while you're learning.** `git add .` stages every file in the folder, and that's how passwords and junk end up in a repo by accident.

## Your name and email go into every commit

Each commit records a name and an email address. You can check what yours are set to:

```
git config user.name
git config user.email
```

If a command prints nothing, it isn't set yet.

**Once your project is on GitHub, anyone can read that email in your commits.** If you'd rather keep your address private, GitHub gives you a `noreply` address to use instead. Look for "commit email address" in GitHub's help pages.

Sort this out **before** your first commit, because changing it afterwards is difficult.

## `.gitignore`: files Git should leave alone

`.gitignore` is a plain text file listing files and folders Git should pretend don't exist:

```
node_modules/
.env
```

- `node_modules/` is where npm puts installed packages. It can be huge, and `npm install` can rebuild it.
- `.env` holds secrets, such as database passwords.

**`.gitignore` only works on files Git isn't tracking yet.** If a password was committed, adding it to `.gitignore` afterwards won't remove it from the history. You'd have to treat it as leaked and change it.

## Commit messages: Conventional Commits

**Conventional Commits** is a common format for commit messages:

```
type: short description of the change
```

| Type | Use it for | Pizza-timer example |
| --- | --- | --- |
| `feat` | A new feature | `feat: add oven timer` |
| `fix` | A bug fix | `fix: stop timer going below zero` |
| `test` | Adding or changing tests | `test: cover the zero-minute timer` |
| `docs` | Documentation only | `docs: explain how to run the timer` |
| `refactor` | Restructuring with no change in behaviour | `refactor: split timer into two functions` |
| `chore` | Project upkeep | `chore: add package.json` |

A good description:
- **Is an instruction:** "add timer", not "added timer".
- **Is specific:** `fix: stuff` tells a reader nothing.
- **Covers one idea:** if you need the word "and", it may be two commits.

## Why this matters in Relay

- Your Relay history will be public, so a reviewer can read it like a story of how you grew.
- Small commits make bugs easier to find, because each one is small enough to read in full.
- Your database password, kept in `.env`, must never reach GitHub.

## Check the official docs yourself

- Pro Git, "Recording Changes to the Repository": https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository
- `.gitignore` patterns: https://git-scm.com/docs/gitignore
- Conventional Commits: https://www.conventionalcommits.org/en/v1.0.0/
