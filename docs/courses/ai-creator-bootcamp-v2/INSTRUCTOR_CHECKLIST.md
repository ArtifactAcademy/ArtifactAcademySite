# AI Creator Bootcamp 2.0 instructor checklist

## Pre-cohort dependency — student portfolio template

Prepare and test a separate `student-portfolio` template repository before Session 5. This is an operational dependency, not unfinished lesson content, and it is not built inside the Artifact Academy application repository.

Expected structure:

```text
student-portfolio/
├── README.md
├── resume.md
├── design-bible.md
├── context/
│   ├── about-me.md
│   ├── interests.md
│   └── project-ideas.md
├── projects/
│   ├── threejs-world/
│   └── personal-artifact/
├── assets/
├── index.html
└── resume.html
```

Required starter files are `README.md`, `index.html`, `resume.html`, `resume.md`, `design-bible.md`, the three `context/*.md` files, empty project destinations, and any package/configuration files needed by the chosen static-site setup. The README must identify authoritative files, safe project-import locations, and commands.

The template must provide one tested local-run command, preferably `npm install` followed by `npm run dev`, plus a static production build if the starter uses a build tool. Document exact Node requirements and avoid secret-dependent setup.

GitHub Pages publishing must use repository Settings → Pages with either a static root/docs folder or a reviewed GitHub Actions build for the template. Test project-relative asset paths, refresh behavior, and the final public URL before the cohort.

For students unable to run Claude Code locally, provide a browser/cloud development fallback or an instructor-prepared import path that preserves the same repository files and lets the student commit through GitHub. Do not make local Claude Code access a graduation blocker.

Imported Three.js and personal artifacts must retain their existing HTML, CSS, JavaScript, assets, interactions, and licenses. The template must support project-relative paths, isolated project folders, keyboard/touch instructions, and links or embeds that do not break the portfolio shell. Do not introduce Three.js as an application dependency of Artifact Academy.

## Before Session 1

- Confirm students can access Claude and understand which account they will use.
- Prepare and test a small Three.js-compatible starter or no-code Artifact fallback.
- Test the Three.js interviewer and revision prompts.
- Prepare an accessible example finished scene with visible interaction instructions.
- Review privacy guidance, especially safe contact information for minors.

## Before Session 5

- Confirm GitHub accounts and repository-visibility choices.
- Confirm Git and Claude Code access, or assign the browser/cloud fallback above.
- Publish and test the student portfolio template dependency.
- Test create-from-template, clone/open, local-run, artifact-import, commit, and push steps.
- Keep branches, pull requests, rebasing, and advanced merges out of the beginner workflow.

## Before Session 8

- Confirm repository visibility and each learner's privacy choice.
- Test the current GitHub Pages method and the template's public asset paths.
- Review safe contact options for minors.
- Run secret, credential, private-file, personal-information, broken-link, mobile, keyboard, console, and README checks.
- Confirm each public portfolio and both imported projects work from another device.

