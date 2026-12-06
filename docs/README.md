# Tawsil: build specs

Four specs, one folder each. Every folder has the same layout:

```
<name>-spec/
├── <NAME>_SPEC.md   the spec (read this first)
├── screens/         screenshots of every screen and state, referenced by name in the spec
└── assets/          the real images, logos and icons to use as they are
```

| Folder | What it is | Platform |
|---|---|---|
| `client-spec/` | Client app: the customer orders trucks | Mobile app |
| `contractor-spec/` + `driver-spec/` | **One** store app with two roles. First launch asks "Contractor or Driver?", then each role has its own intro, signup and tabs. | Mobile app |
| `dashboard-spec/` | Office dashboard for staff (admin, executive, operations, sales, supply) | Web app |

## How to use these with Claude Code

1. Clone this repo and open your **own, empty project** next to it. Only the `docs/` folder matters. Ignore everything else in the repo.
2. Copy the spec folder you are building into your project, or point Claude Code at it.
3. Prompt it like this:

   > Read `docs/client-spec/CLIENT_APP_SPEC.md` and look at the images in `screens/`. Build it exactly as specified. Use the files in `assets/` as they are. Do not draw or invent artwork or screens. Anything marked "Decision needed" is open: ask me before choosing.

4. Build one spec at a time, and compare your result with the screenshots as you go.

## Suggested order

1. **Client**. It defines the design tokens, motion, haptics and shared patterns the others reuse.
2. **Contractor + Driver** as a single app. Read both specs before you start, because the role chooser at the start is shared.
3. **Dashboard**, a separate web app.

## Rules

- The screenshots are the visual source of truth. If the text and a screenshot disagree, ask.
- Use the supplied `assets/` as they are. Don't redraw them.
- The specs are stack-neutral. You choose the framework, but not the look, the flows or the copy.
- Wherever a spec says **"Decision needed"**, the prototype is ambiguous or fakes something (for example contractor-to-driver dispatch, Arabic, Help & Support). A recommendation is given. Confirm it before building.
