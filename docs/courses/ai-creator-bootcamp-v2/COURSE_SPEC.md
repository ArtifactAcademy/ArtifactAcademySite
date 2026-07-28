# AI Creator Bootcamp
## Build with Claude. Publish a Portfolio.

**Course type:** Flagship general AI course  
**Format:** 8 sessions × approximately 60 minutes  
**Audience:** Beginners, students and young adults 15+, creators, job seekers and career changers  
**Primary tools:** Claude chat, Claude Artifacts, Claude Design, Claude Code, GitHub and GitHub Pages  
**Content version:** 2.0.0 candidate  
**Initial release state:** Draft  
**Enrollment:** Administrator controlled  

> The production course ID must be selected only after auditing the existing `ai-creator-bootcamp` course for enrollments, progress and submissions. Never overwrite active student history.

---

# 1. Course promise

Students learn general AI skills by gradually building a real personal portfolio.

Prompt engineering, context management, design systems, GitHub and Claude Code are not taught as isolated theory. Each concept appears when students need it to improve, preserve, organize or publish something they already created.

By graduation, every student should have:

1. One interactive Three.js experience.
2. One interest-based interactive artifact.
3. A reusable personal AI context pack.
4. A personal design bible and portfolio mockup.
5. A GitHub repository containing their work.
6. An evidence-based resume.
7. A complete portfolio website.
8. A public GitHub Pages link.
9. Experience using Claude chat, Artifacts, Design and Code.
10. Experience correcting, testing and directing AI output.

---

# 2. Final student repository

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

The repository structure is introduced gradually. Students should not be asked to manage the complete structure in Session 1.

---

# 3. Teaching principles

## Build before theory

Students create something visual in the first class. Concepts are introduced when they solve an immediate problem.

## Ask small questions

Choice-based interviews reduce blank-screen pressure. Students should make a series of small decisions rather than write one perfect prompt from scratch.

## One question at a time

Interview prompts should:

- Ask one question at a time.
- Keep each question under 15 words.
- Give 4–6 concrete options.
- Include an `Other` option.
- Ask no more than seven questions.
- Produce a complete structured specification afterward.

## Compare and revise

Students should rarely accept the first output. Every artifact should include at least one intentional revision.

## Preserve decisions in files

Important facts, preferences and constraints move from temporary chat into Markdown files that Claude and Claude Code can read later.

## Evidence over invention

AI may organize and improve presentation, but it must not invent resume claims, accomplishments, metrics, responsibilities or project results.

## Keep technical setup subordinate

Account setup, Git installation and deployment troubleshooting should not consume the creative portion of class. Provide templates and fallbacks.

## Protect student privacy

Do not require private addresses, personal phone numbers, credentials, API keys or unnecessary identifying information. Minors should use safe contact options.

---

# 4. Standard session structure

Each session uses the Artifact Learning OS sequence:

1. **Lesson 1 — Understand and choose:** approximately 15 minutes.
2. **Lesson 2 — Build and improve:** approximately 15 minutes.
3. **Artifact assignment — Finish and submit:** approximately 30 minutes.

Every session ends with a finished artifact or a reviewable project state.

---

# 5. Shared Artifact Interviewer pattern

```text
Help a beginner define an interactive project.

Ask one question at a time.

Rules:
- Each question must contain 4–6 concrete options and an “Other” option.
- Keep every question under 15 words.
- Prioritize visual and playful choices before technical choices.
- Ask no more than seven questions.
- Do not ask the student to describe the entire idea from scratch.

After the interview, produce:

1. Project concept
2. Intended user
3. User experience
4. Visual style
5. Required features
6. Constraints
7. A complete Claude Artifact creation prompt
```

---

# Session 1 — Build Your First 3D World

**Outcome:** Students create a small interactive Three.js experience through a guided interview.  
**Artifact:** Interactive Three.js starter world  
**Primary tool:** Claude Artifacts  
**Core skills:** Clear outcomes, constraints, iterative prompting and directing visual changes  
**Submission fields:** Project URL or source URL, image URL, notes  

## Lesson 1 — Turn Choices Into a Project

**Duration:** 15 minutes

Students learn that a strong prompt can be built through small decisions.

The interview should ask about:

- World: space, ocean, nature, fantasy, city or other.
- Interaction: explore, collect, click, avoid, transform or other.
- Mood: calm, mysterious, energetic, playful, dramatic or other.
- Visual style.
- One surprising feature.
- Input method: mouse, keyboard, touch or automatic.
- Scope boundary.

### Three.js interviewer prompt

```text
Help a beginner define a small interactive Three.js experience.

Ask one question at a time.

Rules:
- Each question must contain 4–6 concrete choices and an “Other” option.
- Keep every question under 15 words.
- Ask no more than seven questions.
- Prioritize visual and playful choices before technical choices.
- Keep the project small enough to finish in one class.
- Prefer one scene and one main interaction.
- Do not ask the student to explain the entire idea from scratch.

After the interview, produce:

1. Project title
2. One-sentence concept
3. User experience
4. Visual style
5. Required interaction
6. Technical constraints
7. A complete Claude Artifact creation prompt
```

### Scope rule

Session 1 should produce one scene and one main interaction. It should not become a complex game, multiplayer experience or multi-page application.

## Lesson 2 — Generate, Test and Direct

**Duration:** 15 minutes

Students generate the artifact and test:

- Does it load?
- Is the main interaction obvious?
- Are instructions visible?
- Does it match the chosen mood?
- Does it work with the chosen input?

Each student makes:

1. One visual change.
2. One interaction change.
3. One usability improvement.

### Revision pattern

```text
Preserve the current scene structure and main interaction.

Change only these items:

1. [SPECIFIC VISUAL CHANGE]
2. [SPECIFIC INTERACTION CHANGE]
3. [SPECIFIC USABILITY IMPROVEMENT]

Do not add new screens or unrelated features.

After editing:
- test the interaction;
- confirm the scene still loads;
- explain what changed.
```

## Artifact Assignment — Three.js Starter World

**Duration:** 30 minutes

Students submit:

- A working project or Artifact link.
- A screenshot.
- The final creation prompt.
- A note describing one intentional revision.

### Finished means

- The experience loads without visible errors.
- It has one clear interaction.
- It includes visible instructions.
- It matches the selected mood.
- The student can explain what they changed.

### Instructor note

Optimize for excitement and agency, not code quality.

---

# Session 2 — Create Something About You

**Outcome:** Students build an interactive artifact based on a personal interest.  
**Artifact:** Personal interest project  
**Primary tool:** Claude Artifacts  
**Core skills:** Prompt structure, branching interviews, follow-up prompts, conversational debugging and chat boundaries  
**Submission fields:** Project URL or source URL, image URL, notes  

## Lesson 1 — Choose the Right Project Shape

**Duration:** 15 minutes

Students choose:

- Personality quiz.
- Music visualizer.
- Interactive story.
- Mini game.
- Sports simulator.
- Study tool.
- Travel explorer.
- Fashion or room designer.
- Business idea prototype.
- Other.

The interview adapts to the category.

Examples:

- Games ask about goals, obstacles and rewards.
- Study tools ask about subject, level and feedback.
- Visualizers ask about movement, input and atmosphere.
- Stories ask about characters, choices and endings.
- Business prototypes ask about user, problem and core action.

### Personal Artifact Interviewer

```text
Help a beginner define an interactive project based on their interests.

First ask them to choose a project category.

Then ask one question at a time.

Rules:
- Each question must contain 4–6 concrete choices and an “Other” option.
- Keep every question under 15 words.
- Adapt the questions to the selected project category.
- Ask no more than seven questions.
- Do not ask the student to describe the entire idea from scratch.
- Prefer decisions about experience, visuals and behavior before technical details.
- Keep the project small enough to finish as a Claude Artifact.

After the interview, produce:

1. Project title
2. Project concept
3. Intended user
4. User experience
5. Visual style
6. Required features
7. Constraints
8. A complete Claude Artifact creation prompt
```

## Lesson 2 — Improve Through Conversation

**Duration:** 15 minutes

Students use this debugging loop:

1. State what happened.
2. State what should have happened.
3. Ask for the likely cause.
4. Request the smallest safe fix.
5. Test again.

### Debugging prompt

```text
Current behavior:
[WHAT HAPPENED]

Expected behavior:
[WHAT SHOULD HAVE HAPPENED]

Please:

1. Identify the most likely cause.
2. Propose the smallest safe fix.
3. Preserve all unrelated behavior.
4. Apply the fix.
5. Explain how I should test it.
```

Students also learn:

- Continue the same chat when preserving the same project and decisions.
- Start a new chat when the goal changes or the conversation becomes confused.
- Bring the latest specification and current version into a new chat.

## Artifact Assignment — Personal Interest Project

**Duration:** 30 minutes

Students submit:

- A working Artifact or project link.
- One screenshot.
- The final creation prompt.
- A note describing one AI mistake they corrected.

### Finished means

- The main experience works.
- The artifact reflects a real student interest.
- The student made at least one intentional correction.
- The student can explain when they continued or restarted the conversation.

---

# Session 3 — Give AI Better Context

**Outcome:** Students compare weak and strong context, then create durable project files.  
**Artifact:** Personal AI Context Pack  
**Primary tools:** Claude Projects or project files  
**Core skills:** Context hierarchy, source-of-truth files, relevance and persistent decisions  
**Submission fields:** Project URL or source URL, notes  

## Lesson 1 — Run the Context Experiment

**Duration:** 15 minutes

Students compare:

1. A vague one-sentence request.
2. A structured prompt.
3. A structured prompt with examples.
4. A prompt with reference files and previous decisions.

They evaluate:

- Accuracy.
- Consistency.
- Repetition.
- Corrections required.
- Preservation of earlier choices.

### Context comparison prompt

```text
We are testing how context changes an AI result.

Goal:
[GOAL]

Evaluate the four request versions below.

For each version, score:

- clarity
- relevance
- consistency
- risk of misunderstanding
- amount of correction likely required

Then explain which context changed the answer most and why.

Requests:
[PASTE FOUR REQUEST VERSIONS]
```

Reuse the existing Context Window Packing Lab where appropriate. Move or extract it into a reusable content module rather than duplicating it.

## Lesson 2 — Build the Context Pack

**Duration:** 15 minutes

Students create:

### `context/about-me.md`

- Current stage.
- Interests.
- Strengths.
- Goals.
- Preferred learning style.

### `context/interests.md`

- Topics enjoyed.
- Visual styles preferred.
- Project categories to explore.
- Things they do not want to build.

### `context/project-ideas.md`

- Current projects.
- Future ideas.
- Questions to explore.
- Skills to develop.

### `README.md`

- Project purpose.
- Important folders.
- Authoritative files.
- What Claude should read first.
- What should not change without permission.

### Context pack prompt

```text
Help me create a reusable AI context pack.

Ask one short question at a time.

Do not request sensitive personal information.

After no more than seven questions, produce drafts for:

1. context/about-me.md
2. context/interests.md
3. context/project-ideas.md
4. README.md

The README must identify which files are authoritative and what an AI agent should read before making changes.

Use only facts I provided. Mark missing information instead of inventing it.
```

## Artifact Assignment — Personal AI Context Pack

**Duration:** 30 minutes

Students submit the four Markdown files.

### Finished means

- Each file has a clear purpose.
- Facts are reusable and non-sensitive.
- The README identifies authoritative files.
- A new chat could understand the student’s goals without repeating the full interview.

---

# Session 4 — Design Your Digital Identity

**Outcome:** Students turn preferences into a design system and visual mockup.  
**Artifact:** `design-bible.md` and portfolio homepage mockup  
**Primary tools:** Claude Design or a Claude Artifact mockup  
**Core skills:** Design constraints, visual roles, consistency and communicating intent  
**Submission fields:** Project URL, image URL, source URL, notes  

## Lesson 1 — Choose the Visual Direction

**Duration:** 15 minutes

Students choose:

- Minimal, cinematic, playful, editorial, futuristic or other.
- Light, dark, adaptive or other.
- Rounded, sharp, mixed or other.
- Calm, energetic, dramatic or other.
- Which project receives visual priority.
- What visitors should remember.
- What visual choices to avoid.

### Design Interviewer

```text
Help a beginner define a personal portfolio design system.

Ask one question at a time.

Rules:
- Give 4–6 concrete choices and an “Other” option.
- Keep each question under 15 words.
- Ask no more than seven questions.
- Ask about emotional direction before colors and components.
- Avoid requiring professional design vocabulary.
- Do not imitate one specific real website or brand.

After the interview, produce:

1. Identity summary
2. Intended audience
3. Visual direction
4. Color roles
5. Typography direction
6. Layout rules
7. Component rules
8. Motion rules
9. Image style
10. Writing voice
11. Accessibility rules
12. Choices to avoid
13. A complete prompt for a portfolio homepage mockup
```

## Lesson 2 — Create the Design Bible

**Duration:** 15 minutes

Students create:

```markdown
# Design Bible

## Identity
## Audience
## Visual Direction
## Color Roles
## Typography
## Layout Rules
## Components
## Motion
## Image Style
## Writing Voice
## Accessibility
## Avoid
```

Use semantic roles rather than arbitrary values:

- Background.
- Surface.
- Primary text.
- Secondary text.
- Accent.
- Success.
- Warning.

## Artifact Assignment — Design Bible and Mockup

**Duration:** 30 minutes

Students submit:

- `design-bible.md`
- One homepage mockup or style board.
- One sentence describing what visitors should remember.

### Finished means

- The design bible contains usable rules.
- The mockup visibly follows those rules.
- The student can name at least one choice the portfolio should avoid.
- The output is visual, not only a Markdown file.

---

# Session 5 — Meet GitHub and Claude Code

**Outcome:** Students create a portfolio repository and use Claude Code inside the full project.  
**Artifact:** First live GitHub repository  
**Primary tools:** GitHub and Claude Code  
**Core skills:** Repository mental model, commits, pushing, project inspection and plan-before-edit workflows  
**Submission fields:** Project URL, source URL, notes  

## Lesson 1 — The Only Git Concepts Needed

**Duration:** 15 minutes

Teach:

- **Repository:** Project folder plus history.
- **Commit:** Named save point.
- **Push:** Upload local changes to GitHub.
- **README:** Instructions and explanation.
- **GitHub Pages:** Static publishing.
- **Claude Code:** AI working inside the complete project.

Do not teach branches, pull requests, rebasing or advanced merge workflows in this beginner course.

## Lesson 2 — Let Claude Read the Project

**Duration:** 15 minutes

Students:

1. Create a repository from the Artifact Academy template.
2. Clone or open it locally.
3. Launch Claude Code.
4. Ask Claude to inspect it.
5. Import the first two artifacts.
6. Make one visible improvement.
7. Commit and push.

### First Claude Code prompt

```text
Read the repository before changing anything.

First explain:

1. What this project contains
2. Which files are important
3. How the site currently works
4. Where my projects should be placed
5. The smallest safe improvement we can make today

Do not edit files until you explain the plan.

After I approve the plan:

- import my Three.js project;
- import my personal artifact;
- preserve their existing behavior;
- add clear links to both projects;
- run the site;
- fix visible errors;
- summarize every file changed.
```

## Artifact Assignment — First GitHub Repository

**Duration:** 30 minutes

Students submit:

- Repository URL.
- A screenshot or preview URL.
- The latest commit description.
- A note explaining repository, commit and push in their own words.

### Finished means

- The repository exists.
- The README explains the project.
- Both early artifacts are included or linked.
- At least one commit has been pushed.
- The project runs locally or through the provided fallback.

---

# Session 6 — Build Your Resume with AI

**Outcome:** Students create a factual resume and a portfolio-ready resume page.  
**Artifact:** `resume.md` and resume webpage  
**Primary tools:** Claude and Claude Code  
**Core skills:** Evidence-based prompting, guided interviews, factual review and structured presentation  
**Submission fields:** Project URL, source URL, image URL, notes  

## Lesson 1 — Collect Evidence Without Blank-Screen Pressure

**Duration:** 15 minutes

Students choose:

- Current stage: student, job seeker, creator, employee, entrepreneur or other.
- Strongest areas: technical, creative, communication, leadership, organization or other.
- Experience sources: school, work, volunteering, projects, clubs or other.
- Desired opportunities.
- Tools used.
- Preferred resume style.

Ask one short follow-up only when evidence is missing:

- What did you make?
- Who was it for?
- What problem did it solve?
- What was your contribution?
- What improved?
- What can be verified?

### Resume Interviewer

```text
Help a beginner create an accurate resume.

Ask one question at a time.

Rules:
- Begin with concrete multiple-choice questions.
- Include an “Other” option.
- Keep each question under 15 words.
- Ask only one short follow-up when evidence is missing.
- Never invent experience, metrics, awards, responsibilities or skills.
- Mark uncertain information for review.
- Do not request sensitive personal information.

After the interview, produce:

1. Professional summary
2. Skills
3. Experience
4. Education
5. Projects
6. Optional activities or volunteering
7. Missing-information checklist
8. A complete resume.md
```

## Lesson 2 — Turn the Resume Into a Page

**Duration:** 15 minutes

### Resume-page Claude Code prompt

```text
Read resume.md and design-bible.md before editing.

Create or update a responsive resume page.

Requirements:

- preserve every factual claim;
- follow the design bible;
- include a print-friendly layout;
- use clear semantic headings;
- avoid rating bars and fake skill percentages;
- avoid adding missing facts;
- mark unresolved placeholders clearly;
- test mobile and desktop layouts;
- summarize every file changed.
```

## Artifact Assignment — Resume Webpage

**Duration:** 30 minutes

Students submit:

- `resume.md`
- Resume page URL or preview.
- Screenshot.
- A note confirming that every claim was reviewed.

### Finished means

- The resume is factual.
- The page follows the design bible.
- It works on mobile.
- It prints cleanly.
- It excludes unnecessary private information.

---

# Session 7 — Assemble the Portfolio

**Outcome:** Students combine all outputs into one coherent local portfolio.  
**Artifact:** Complete local portfolio website  
**Primary tool:** Claude Code  
**Core skills:** Authoritative context files, project-level prompting, planning, integration and QA  
**Submission fields:** Project URL, source URL, image URL, notes  

## Lesson 1 — Give the Agent an Operating Brief

**Duration:** 15 minutes

Authoritative files:

1. `README.md`
2. `design-bible.md`
3. `resume.md`
4. `context/about-me.md`
5. `context/interests.md`
6. Existing project folders

### Portfolio Assembly Prompt

```text
Read these files before editing:

- README.md
- resume.md
- design-bible.md
- context/about-me.md
- context/interests.md

Then inspect everything under /projects.

Before changing files:

1. Explain the current architecture.
2. Identify missing content.
3. Propose a small implementation plan.
4. Identify any risk to the existing projects.

After I approve:

- build the portfolio homepage;
- add an About section;
- add the resume page;
- integrate the Three.js project;
- integrate the personal artifact;
- add concise project descriptions;
- add a safe contact section;
- follow the design bible consistently;
- preserve each project’s behavior;
- ensure keyboard and mobile usability;
- run the project and fix visible errors.

Do not invent resume facts or project results.
```

## Lesson 2 — Review Like a Product Owner

**Duration:** 15 minutes

Students inspect:

- Navigation.
- Mobile layout.
- Broken links.
- Project loading.
- Visual consistency.
- Readability.
- Contact privacy.
- Console errors.
- Missing descriptions.
- Keyboard usability.

### Issue-report prompt

```text
I found this issue:

Page or feature:
[LOCATION]

Current behavior:
[WHAT HAPPENS]

Expected behavior:
[WHAT SHOULD HAPPEN]

Please:

1. Reproduce or inspect the issue.
2. Identify the likely cause.
3. Propose the smallest safe fix.
4. Preserve unrelated behavior.
5. Apply the fix.
6. Run the relevant checks.
7. Summarize what changed.
```

## Artifact Assignment — Complete Local Portfolio

**Duration:** 30 minutes

Required:

- Homepage.
- About section.
- Projects section.
- Resume page.
- Safe contact section.
- Three.js project.
- Personal artifact.
- Design-consistent navigation.

### Finished means

- All major sections are reachable.
- Both projects still work.
- The site follows the design bible.
- Mobile and keyboard use are acceptable.
- There are no visible broken links.

---

# Session 8 — Publish and Present

**Outcome:** Students publish the portfolio and explain their decisions.  
**Artifact:** Public GitHub Pages portfolio  
**Primary tools:** GitHub, GitHub Pages and Claude Code  
**Core skills:** Deployment, privacy review, final QA, presentation and ownership  
**Submission fields:** Project URL, source URL, image URL, notes  

## Lesson 1 — Prepare for Publication

**Duration:** 15 minutes

Students verify:

- No secret keys.
- No credentials.
- No private files.
- No home address or unnecessary personal data.
- No broken internal links.
- No missing assets.
- README is understandable.
- The site builds from the correct folder.
- Projects work after deployment.

### Pre-publication audit prompt

```text
Audit this repository for public GitHub Pages deployment.

Check:

1. secrets, tokens and credentials;
2. private or unnecessary personal information;
3. broken internal links;
4. missing assets;
5. incorrect file paths;
6. console errors;
7. mobile layout;
8. keyboard navigation;
9. README accuracy;
10. GitHub Pages compatibility.

Do not expose secret values in your report.

Return:

- blockers;
- warnings;
- safe fixes;
- exact deployment steps.
```

## Lesson 2 — Publish and Present

**Duration:** 15 minutes

Students publish through GitHub Pages and test the public URL on another device.

Presentation:

1. Who they are.
2. What they created.
3. Favorite artifact.
4. One AI mistake they corrected.
5. One decision preserved through context files.
6. What they want to build next.

## Artifact Assignment — Published Portfolio

**Duration:** 30 minutes

Students submit:

- Public portfolio URL.
- GitHub repository URL.
- Homepage screenshot.
- Final reflection.

### Reflection questions

1. Which artifact are you most proud of?
2. What did AI misunderstand?
3. What did you change yourself?
4. Which context file was most useful?
5. What would you build next?

### Finished means

- The public URL loads.
- Projects work publicly.
- No private information is exposed.
- The repository is understandable.
- The student can explain their role in the work.

---

# 6. Final deliverable map

| Session | Artifact | Recommended submission |
|---|---|---|
| 1 | Interactive Three.js starter world | Project/source URL + image + note |
| 2 | Personal interest artifact | Project/source URL + image + note |
| 3 | Personal AI context pack | Project/source URL + note |
| 4 | Design bible and mockup | Project/source URL + image + note |
| 5 | First GitHub repository | Repository/project URL + note |
| 6 | Resume webpage | Project/source URL + image + note |
| 7 | Complete local portfolio | Project/source URL + image + note |
| 8 | Published GitHub Pages portfolio | Public URL + repository URL + image + reflection |

---

# 7. Shared artifact rubric

## Complete

All required parts are present.

## Clear

Another person can understand the result.

## Intentional

The student made deliberate choices.

## Consistent

The artifact follows previous project decisions.

## Improved

The student revised an initial AI output.

## Owned

The student can explain what the AI did and what they changed.

Review labels:

- Strong
- Developing
- Revise

---

# 8. Instructor feedback pattern

Give:

1. One thing already working.
2. The single most important revision.
3. One concrete next step.

Avoid overwhelming beginners with a long list of corrections.

---

# 9. Operational requirements

## Before Session 1

- Confirm students can access Claude.
- Prepare a small Three.js-compatible starter or fallback.
- Test the interviewer prompt.
- Prepare an example finished scene.

## Before Session 5

- Confirm GitHub accounts.
- Confirm Git is installed or provide a browser/cloud fallback.
- Confirm Claude Code access.
- Prepare the student portfolio template repository.
- Test the clone/open/run workflow.

## Before Session 8

- Confirm repository visibility and privacy choices.
- Confirm GitHub Pages publishing method.
- Test the template’s public paths.
- Review safe contact options for minors.

---

# 10. Publication requirements

Keep the new curriculum draft until:

- The production-data safety audit is complete.
- The correct course ID strategy is selected.
- All eight sessions contain exactly two lessons and one artifact.
- All item durations are non-zero.
- No placeholder blocks remain.
- Interview prompts are tested.
- Session 1 has been tested with at least two beginners.
- The GitHub/Claude Code setup has a fallback.
- Assignment submission fields are configured.
- Administrator preview works.
- Ordinary students cannot access the draft.
- Existing student progress is not overwritten or misapplied.
- The full validation suite and clean Supabase reset pass.
- The content version and changelog are updated.

---

# 11. Versioning rule

The current production course may already contain student state.

Use this rule:

- **No enrollments, progress or submissions:** the existing internal ID may be updated in place, with content version `2.0.0`.
- **Any historical or active progress/submissions:** create a versioned successor internal ID such as `ai-creator-bootcamp-v2`, title it `AI Creator Bootcamp`, keep it draft/admin, and preserve the original course and all historical state.

Do not reuse old item IDs for different lessons when that could mark new lessons complete for past students.
