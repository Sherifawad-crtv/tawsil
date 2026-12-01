# Tawsil Contractor — Complete Build Specification (one app, two roles)

**Audience:** an AI coding agent (for example Claude Code) working for a different person, in any language or framework, who has never seen the original code.
**Purpose:** rebuild the **contractor experience** of the Tawsil partner app exactly as designed: every screen, every state, every flow, every motion and haptic.
**Important:** the contractor experience is **one role inside a single store app that the driver role shares** — read **section 0.2** before anything else. The driver experience has its own document (`DRIVER_APP_SPEC.md`, in the sibling folder `docs/driver-spec/`).
**This document is deliberately stack-neutral.** It describes what the user sees and what happens. It names no framework, library, language or file. Choose the stack yourself.

---

## 0. READ THIS FIRST — what you are building

### 0.1 This is a mobile-only app

> **Tawsil is a phone app. It is not a website, not a desktop app, not a tablet app.**
> It must work and look right on **every phone size that exists**: small phones, standard phones, large phones, "Pro Max" / "Ultra" / "Plus" sized phones, and **foldables** (cover screen *and* unfolded inner screen).
> There is no desktop layout. There is no tablet layout. Do not design one.

Everything below is written for a single portrait column that stretches to fit the phone it is on. Section 1 turns that sentence into precise, testable rules. **Read section 1 before writing any layout code.**

### 0.2 ONE STORE APP, TWO ROLES — read this twice

> **Contractor and Driver are published in the app stores as ONE app.** One store listing, one install, one icon. Whoever opens it first chooses **who they are** — exactly like the Tawsil **client** app's first screen asks "I'm a Business / I'm an Individual". From that choice on, the person is inside that role's experience.

The prototype this document was written from is still **two separate builds** (a contractor build and a driver build) because that was quicker to prototype. **This document describes the finished, unified behaviour.** Where the prototype differs, it is called out in 0.2.4 and you must **not** reproduce the prototype's workaround.

#### 0.2.1 The start-up decision (runs on every launch)

```
Is this a desktop (not a phone)?  → "Mobile Only" screen (RS-844x390 shows the width-based prototype version; see 1.5) and stop.
Is a role already chosen on this device AND an account saved for it?
      → go straight to that role's tab experience (the app opens on its Home tab).
Otherwise → onboarding:
   WELCOME / ROLE CHOOSER (A02)  — shared by both roles
      ├─ "I'm a Contractor" ──► Contractor intro (3 steps) ──► Contractor signup (6 steps) ──► CONTRACTOR TABS
      └─ "I'm a Driver"     ──► Driver intro (3 steps)     ──► Driver signup (6 steps)     ──► DRIVER TABS
```

- The role chooser is the **only** screen both roles share before the account exists. Everything after the choice is role-specific.
- **Order is always Welcome → Intro → Signup.** The intro shows **once per device per role** and is skipped on later launches.
- **Back** from signup step 1 returns to the role chooser **and forgets the choice** (so the person can pick the other role).
- **Log out** (Account → Log out → confirm) wipes the role choice, the intro-seen flag and the account from the device and returns to the role chooser, as on a first launch. This is also how someone switches from one role to the other on the same phone. (Decision D2.)
- The moment signup finishes the app switches to that role's tabs; there is no "done" screen.

#### 0.2.2 What is shared and what is role-specific

| Shared (build once) | Role-specific (the two specs) |
|---|---|
| Design language, fonts, colours, icons (section 3) | The **intro walkthrough copy and illustrations** (3 steps each) |
| Component library: buttons, fields, OTP input, segmented control, sheets, confirm sheet, tab bar, trip card shell, status badges, empty state (section 4) | The **signup** (same 6-step shape; different fields, section 9) |
| Platform rules, safe areas, responsive rules (section 1) | The **tab bar items** (Contractor: Home · Orders · Trucks · Drivers · History; Driver: Home · Orders · Account) |
| Motion and haptics modules (sections 6 and 7) | Home, orders, details and every other screen |
| The role chooser **A02**, the "Mobile Only" gate, the Language and Account screens' structure | The data model, the order statuses each role can see, and what each role may do |

#### 0.2.3 Rules for the unified build

1. **One codebase, one binary, one navigation root.** At the root, the role decides which tab set and which screens are mounted. A contractor must never be able to reach a driver screen or the other way round.
2. **Role is stored with the account** on the device (and, once real accounts exist, on the server). A signed-in session always has exactly one role.
3. **The role chooser copy is fixed:** title **"Welcome to Tawsil"**, caption **"Tell us who you are, and we'll set you up."**, card 1 **"I'm a Contractor"** / "Fleet, orders & dispatch", card 2 **"I'm a Driver"** / "Trips, files & proof". Both cards always work (see `A02-role-chooser`).
4. **Everything visible is role-scoped:** a driver's Home shows driver numbers, a contractor's Home shows revenue and fleet numbers; the intro, signup, notifications (if any are added), Account details and the version line ("Tawsil Contractor · v1.9" / "Tawsil Driver · v1.9" in the prototype) follow the role.
5. **Cross-role link (Decision D3):** in real use these two roles are connected. A contractor adds drivers and **dispatches** an order to one; that driver then receives the order (the driver spec's "new order" popup). A driver names the contractor they drive for at signup. In the prototype this link is **only text** (a free-typed contractor name) and the two apps share no data. In the unified app, build the link properly: a driver must be attached to a contractor account, and an order dispatched to a driver must appear on that driver's device. Everything else in this document stays the same.
6. **Pick one store name and icon for the app** — it is not defined by the prototype. (Decision D4.)

#### 0.2.4 What the prototype does instead (do NOT reproduce this)

- Each build shows the same Welcome screen, but tapping the **other** role's card does not continue — it **redirects the browser to the other build's web address** (set by two configuration values), or, if that address is not set, shows the amber note "The {Contractor|Driver} app isn't linked yet." under the cards. In the one-app build both cards simply continue inside the same app and that note does not exist.
- Each build keeps its own on-device keys (`tawsil-contractor-…` / `tawsil-driver-…`). In the one-app build use one set of keys with the role stored inside the account.
- The two builds have separate copies of the same components and styles. In the one-app build they are **one** copy.
- "Role chosen" is a per-build flag. In the one-app build it is simply "the account's role".


### 0.3 How to use this document

1. Read sections 0–8 once, fully. They are the foundations (one-app rules, platform, product, tokens, components, navigation, motion, haptics, data).
2. Build in the order of the **phases in section 11**. Each phase lists what to build, which screenshots to match and when it is "done".
3. For each screen, section 9 gives the purpose, layout, behaviour, **every state**, validation, copy and screenshots. Screenshots are in `screens/` next to this file and are referenced by ID (for example `HM-02`).
4. Section 10 lists **cross-cutting states** (loading, empty, error, offline, permission) and marks which exist in the prototype and which are specified here for you to build.
5. Section 12 is the QA checklist. Run it on real devices.

### 0.4 About the screenshots

- Every screenshot was taken from a working prototype running in a phone-shaped viewport (**440 × 956 logical pixels at 2× density**, with a simulated 62 px top safe area and 34 px bottom safe area). Section 1.6 has the same screens at other sizes.
- Screenshots are **the visual source of truth**. Where this text and a screenshot disagree on spacing, colour or proportion, the screenshot wins; where they disagree on *behaviour*, the text wins.
- **Every state shown was reached by really using the prototype** (typing into the fields, tapping the buttons, dispatching orders until the lists were empty) — none is a mock-up. States the prototype cannot reach (no network, server error, permission refused…) have no screenshot and are specified in section 10 as **Proposed**.
- The prototype uses **sample data and no server**. Every name, price, plate and code in this document is sample data (section 8). Your build can keep the sample data or connect real services; the behaviour described here must not change.
- Screens show a **pale street picture where a live map belongs** (the prototype's live map needs a key that is not shipped). That picture is the intended fallback (3.5, 10).

### 0.5 Status words used in this document

| Word | Meaning |
|---|---|
| **Built** | Exists in the prototype and has a screenshot. Reproduce exactly. |
| **Specified** | The prototype does not show it, but the design intent is clear. This document defines it. Build it. |
| **Proposed** | A reasonable state the prototype lacks entirely (offline, server error…). Defined in section 10. Build it, in the same visual language. |
| **Decision needed** | The prototype is ambiguous or inconsistent. A recommendation is given (section 13); confirm with the product owner if you can. |

---

## 1. Platform rules — mobile only, every phone, every fold

### 1.1 Who uses it, on what

Contractors run a trucking business: they receive orders, put a truck and a driver on each one, keep their fleet and drivers up to date and watch their income. They use the app at a desk, in a yard or in a car. Expect: one-handed use, bright sun, poor networks, notched / punch-hole screens, gesture-navigation bars, on-screen keyboards, large font settings, and foldables used both closed and open.

### 1.2 Target device classes (design and test for all of them)

| Class | Typical logical width × height (px) | Examples | Notes |
|---|---|---|---|
| Small phone | 320 × 568, 360 × 640 | iPhone SE (1st gen), compact Android | The tightest layout. Nothing may clip, overlap or become untappable. |
| Compact / SE | 375 × 667 | iPhone SE (2nd/3rd gen), iPhone 8 | Home-button phones: **no** bottom home-indicator inset. |
| Standard | 390 × 844, 393 × 852, 360 × 800 | iPhone 13–16, Pixel, most Android | The design baseline. |
| Large / Plus | 412 × 915, 414 × 896 | Large Android, iPhone Plus | |
| Pro Max / Ultra | 428–440 × 926–956 | iPhone Pro Max / Plus, Galaxy Ultra | The prototype screenshots are at 440 × 956. |
| Foldable — cover screen | ≈ 344 × 882 | Galaxy Z Fold cover display | Very narrow and very tall. |
| Foldable — unfolded | ≈ 673 × 841 (up to ≈ 768 wide) | Galaxy Z Fold inner, Pixel Fold | A near-square screen. The app must **not** switch to a desktop/tablet layout; it keeps the single column (1.4). |
| Landscape | e.g. 844 × 390, 932 × 430 | any phone rotated | See 1.5. |

**Do not hard-code any one size.** Every pixel value in this document is a *design value at the baseline*; layouts must flex from 320 up to about 768 wide.

### 1.3 Safe areas and system UI

- Respect **all four safe-area insets** (top for the notch / Dynamic Island / status bar, bottom for the home indicator or gesture bar, left/right for landscape cutouts and fold hinges).
- Map and backdrop art run **edge to edge** under the status bar and home indicator. Controls and text never sit inside an inset.
- Fixed controls (the tab bar, bottom action bars, floating back buttons) sit at `bottom inset + a small margin`, with a minimum margin so they never touch the screen edge on phones that report a zero inset. Floating back buttons sit at `top inset + 16 px` from the top and `16 px` from the left.
- Use the **dynamic viewport height** (the height that changes as browser/system bars appear and disappear), never a fixed screen height, so sheets and full-screen layers do not jump or hide behind browser chrome.
- Support the system **text-size / font-scale** setting up to at least 130 % without clipping primary buttons or overlapping labels.

### 1.4 The single-column rule (this is what makes foldables work)

- The whole app is **one column**. Content width = **min(viewport width, 512 px)**, centred, with **16 px** side padding.
- Full-bleed layers (the navy hero on Home, map banners, scrims, sheet backgrounds) still span the **entire** screen width. Only the content *inside* them is limited to 512 px.
- On a wide screen (an unfolded foldable, up to ≈ 768 px) the column stays 512 px and centred. See the `RS-673x841-fold-open-*` screenshots in 1.6.
- Bottom sheets are also limited to 512 px and centred while their scrim spans the full width.
- Never use multi-column layouts, side navigation or hover-only controls.

### 1.5 Orientation and the "Mobile Only" gate

- **Primary: portrait.** All screenshots are portrait.
- **Known problem in the prototype (Decision D1):** the prototype decides "is this a phone?" by **width alone** — anything wider than 767 px is treated as a desktop and shown a full-screen "Mobile Only Experience" message. That wrongly blocks **phones held in landscape** (see `RS-844x390-landscape-phone-gate`, `RS-932x430-landscape-pro-max-gate`) and wide unfolded foldables.
- **Required behaviour for your build:** decide "phone vs desktop" by **device type** (touch as primary input / coarse pointer / the platform's own signal), **not by width**. Then **lock the app to portrait on phones** (recommended), or allow landscape in the same centred 512 px column with every sheet leaving at least 48 px of the screen above it.
- Show the "Mobile Only Experience" screen only on a genuine desktop/laptop. Copy: *"Mobile Only Experience — The Tawsil app is built for mobile. Please open this page on your phone to continue."* In the one-app build the copy says "Tawsil" (the prototype's two builds say "Tawsil Contractor" / "Tawsil Driver").
- If you build a **native** app (not a web app) this gate does not exist at all.

### 1.6 Responsive reference screenshots

Home, a list tab and an order's details were captured at each class (Home, the Trucks tab and an order's details). Match their *behaviour* (content reflows, nothing clips); small differences in spacing are expected.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-1-home.jpg" width="210" alt="RS-320x568-small-phone-1-home"><br><sub><b>320x568-small-phone-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-2-trucks.jpg" width="210" alt="RS-320x568-small-phone-2-trucks"><br><sub><b>320x568-small-phone-2-trucks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-3-order.jpg" width="210" alt="RS-320x568-small-phone-3-order"><br><sub><b>320x568-small-phone-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-1-home.jpg" width="210" alt="RS-360x640-compact-android-1-home"><br><sub><b>360x640-compact-android-1-home</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-2-trucks.jpg" width="210" alt="RS-360x640-compact-android-2-trucks"><br><sub><b>360x640-compact-android-2-trucks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-3-order.jpg" width="210" alt="RS-360x640-compact-android-3-order"><br><sub><b>360x640-compact-android-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-1-home.jpg" width="210" alt="RS-375x667-iphone-se-1-home"><br><sub><b>375x667-iphone-se-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-2-trucks.jpg" width="210" alt="RS-375x667-iphone-se-2-trucks"><br><sub><b>375x667-iphone-se-2-trucks</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-3-order.jpg" width="210" alt="RS-375x667-iphone-se-3-order"><br><sub><b>375x667-iphone-se-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-1-home.jpg" width="210" alt="RS-390x844-iphone-standard-1-home"><br><sub><b>390x844-iphone-standard-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-2-trucks.jpg" width="210" alt="RS-390x844-iphone-standard-2-trucks"><br><sub><b>390x844-iphone-standard-2-trucks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-3-order.jpg" width="210" alt="RS-390x844-iphone-standard-3-order"><br><sub><b>390x844-iphone-standard-3-order</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-1-home.jpg" width="210" alt="RS-412x915-large-android-1-home"><br><sub><b>412x915-large-android-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-2-trucks.jpg" width="210" alt="RS-412x915-large-android-2-trucks"><br><sub><b>412x915-large-android-2-trucks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-3-order.jpg" width="210" alt="RS-412x915-large-android-3-order"><br><sub><b>412x915-large-android-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-1-home.jpg" width="210" alt="RS-430x932-iphone-pro-max-1-home"><br><sub><b>430x932-iphone-pro-max-1-home</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-2-trucks.jpg" width="210" alt="RS-430x932-iphone-pro-max-2-trucks"><br><sub><b>430x932-iphone-pro-max-2-trucks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-3-order.jpg" width="210" alt="RS-430x932-iphone-pro-max-3-order"><br><sub><b>430x932-iphone-pro-max-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-1-home.jpg" width="210" alt="RS-344x882-fold-cover-1-home"><br><sub><b>344x882-fold-cover-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-2-trucks.jpg" width="210" alt="RS-344x882-fold-cover-2-trucks"><br><sub><b>344x882-fold-cover-2-trucks</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-3-order.jpg" width="210" alt="RS-344x882-fold-cover-3-order"><br><sub><b>344x882-fold-cover-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-1-home.jpg" width="210" alt="RS-673x841-fold-open-1-home"><br><sub><b>673x841-fold-open-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-2-trucks.jpg" width="210" alt="RS-673x841-fold-open-2-trucks"><br><sub><b>673x841-fold-open-2-trucks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-3-order.jpg" width="210" alt="RS-673x841-fold-open-3-order"><br><sub><b>673x841-fold-open-3-order</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-844x390-landscape-phone-gate.jpg" width="210" alt="RS-844x390-landscape-phone-gate"><br><sub><b>844x390-landscape-phone-gate</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-932x430-landscape-pro-max-gate.jpg" width="210" alt="RS-932x430-landscape-pro-max-gate"><br><sub><b>932x430-landscape-pro-max-gate</b></sub></td></tr></table>

### 1.7 Responsive rules per component family

| Element | Rule |
|---|---|
| Page title | Large title (28 px baseline) may wrap to two lines on 320 px; never truncate. |
| Greeting on Home | "Good afternoon" + subtitle wrap on narrow screens; the layout below shifts down, nothing overlaps (see `RS-320x568-small-phone-1-home`). |
| Primary buttons | Full column width, minimum height 52 px, label centred; wrap to two lines rather than clip. |
| Segmented controls | Equal-width segments with a count chip; labels may reduce to 12 px on 320 px but never wrap mid-word. |
| Trip cards | Full column width. Their two fixed meta lines (date · time · price; tags) never change the card height with the text length: long text truncates with an ellipsis. Names, prices and statuses never truncate; addresses may. |
| Bottom sheets | Max 512 px wide, max height 88 % of the screen, content scrolls inside, the action button stays pinned; on 320 × 568 the sheet may reach 88 % and still show its action. |
| Tap targets | ≥ 44 × 44 px (icon buttons are 40–44 px squares with a larger hit area). |
| Keyboard | When the keyboard opens, the focused field and its primary button stay visible: the footer lifts by the keyboard height and the page scrolls the field into view. |
| Maps | The order map banner is a fixed-height strip (≈ 36 % of the screen height, 230–320 px). Pins are never hidden under the sheet that overlaps the map. |


---

## 2. Product summary

### 2.1 Who uses the contractor role

A **contractor** owns trucks and employs drivers. Tawsil sends them customers' orders. They **accept** an order, then **dispatch** it — choosing one of their free trucks and one of their free drivers — and then follow it to completion. They also maintain their **fleet** (trucks) and their **drivers** (including licence expiry) and keep an eye on what they have earned.

### 2.2 What a contractor can and cannot do

| Can | Cannot (not in this app) |
|---|---|
| See every order sent to them and its route, load, price and client contact | Set or change an order's price |
| **Dispatch** an accepted order to a free truck + free driver | Reassign an order once dispatched (no UI exists — see D6) |
| Add and edit trucks and drivers; see licence expiry warnings | Deactivate or reactivate a truck or driver (data supports it; no button exists — see D7) |
| See Active Trips, History (completed / cancelled) and revenue | Mark an order started or finished (the **driver** does that in the driver role) |
| Call the client or a driver from an order | Accept a Pending order (no button exists in the prototype — see D5) |
| Change language, toggle Haptics, log out | Edit their own profile (view only; Change Password and Refresh Info are placeholders) |

### 2.3 The five tabs

| Tab | Icon | Purpose |
|---|---|---|
| **Home** | house | Greeting, revenue wallet, three stat tiles, "Needs Dispatch", "Active Trips" |
| **Orders** | receipt | Pending orders (On Demand / Monthly). **Badge** = number of Pending orders |
| **Trucks** | truck | The fleet: Active / Inactive, search, add |
| **Drivers** | people | The drivers: Active / Inactive, search, add |
| **History** | clock | Completed and cancelled orders |

**Account** is not a tab: it opens from the gear button at the top-right of Home.

---

## 3. Design language

### 3.1 Brand and mood

Calm, light, confident. Off-white canvas, navy text, one vivid blue for action and progress. Heavy display type for headings and numbers, a monospaced face for small captions (it gives the "logistics paperwork" feel). Rounded everything. **Consistent bright styling across every screen — no dark-mode screens.** The only dark surfaces are the navy Home hero, the selected-tab pill, the Mobile-Only gate and the scrim. This is the **same visual language as the Tawsil client app and the ops dashboard**; partners and clients see the same colours for the same order status.

### 3.2 Colour

| Token | Value | Use |
|---|---|---|
| Canvas | `#F5F5F3` | Page background, sheet background |
| Card | `#FFFFFF` | Cards, inputs, list rows |
| Navy (ink) | `#040033` | Main text, dark buttons, selected tab pill, first-stop dot, hero gradient start |
| Hero gradient | `linear-gradient(160deg, #040033 0%, #0A0070 62%, #1239B8 100%)` | Home hero |
| Blue (action) | `#1253FA` | Primary buttons, links, selected states, progress, last-stop marker |
| Blue tint | `#EAF0FE` / `rgba(18,83,250,0.08)` | Icon tiles, "Assigned" badge, info notes |
| Border | `#E8E8E5` | Card outlines, dividers, input outlines |
| Divider soft | `#F0F0EE` | Row dividers inside cards, neutral tiles, tag chips |
| Muted text | `#626A76` | Captions, secondary text (4.5:1 on white) |
| Muted text (alt) | `#6B7280` | Inactive labels, tag text |
| Disabled fill | `#D8D9D4` | Disabled primary button, empty OTP borders, switch off-track, grabber |
| Success | `#16803C` text on `#E7F6EC` | "Completed" badge |
| In transit | `#22C55E` text on `#DCFCE7` | "In Progress" badge |
| Warning amber | `#D97706` on `#FEF3E2` | "Pending" / "Accepted" badges; `#B45309` for the "Needs Dispatch" dot and warnings |
| Danger | `#DC2626` on `#FDECEC` | Destructive buttons, errors, "Cancelled", "Expired" pill |
| Scrim | `rgba(4,0,51,0.5)` + 8 px background blur | Behind sheets |

### 3.3 Typography

| Role | Family | Weights | Use |
|---|---|---|---|
| Display | **Archivo Black** | 400 | Page titles (28 px), card titles, prices, big numbers, button labels |
| Body | **Archivo** | 500 / 600 / 700 | Row titles (13–15 px), tab labels, links, names |
| Caption | **Courier Prime** | 400 | Subtitles (12–13 px), helper text, UPPERCASE section labels (10–11 px, tracked 0.06–0.08 em), values in lists |

Scale (baseline): Large title 28 / 1.15 · Welcome title 30 · Sheet title 18 · Card title 13–16 · Body 13–15 · Caption 10–13 · Button 14–15 (display face). All three families are free; bundle them with the app.

### 3.4 Shape, spacing, elevation

- **Radii:** buttons and inputs 16 px; trip cards 20 px; list panels 22 px; large panels 26 px; sheets 28 px (top corners only); chips and pills fully round; icon tiles 12–16 px.
- **Spacing rhythm:** 4 · 8 · 12 · 16 · 24. Page side padding 16 px. Space between stacked cards 12–16 px. Section gaps 24 px.
- **Elevation:** almost flat. Cards sit on the canvas with no shadow. Floating things (tab bar, back button, toasts) have a soft shadow.
- **Icons:** a rounded outline icon set (Material Symbols Rounded style). Outline when inactive, filled/bold when selected.
- **Illustrations and photos:** supplied assets (role illustrations on Welcome, three intro illustrations per role, the three stat tiles on Home, the truck photos on Trucks and in the dispatch sheet, the driving-licence card artwork). **Do not redraw them** — use the supplied files.

### 3.5 Map treatment

- Order maps draw: a white 9 px route line with a blue 5 px line on top; **pickup** = round navy dot with white ring; **last drop-off** = rounded-square blue block; **intermediate drop-offs** = small white ring.
- **The prototype's screenshots show a pale street picture instead of a live map** (the live map needs a Google Maps key that is not in the prototype). This is the intended **fallback**: if the map service is unavailable, the static street picture is shown and everything else keeps working (section 10). Your build should use a real map with the same route styling and keep the fallback.


---

## 4. Component library

Build these once; every screen uses them (and the **driver role uses the same ones** — see 0.2.2). Names are descriptive only.

### 4.1 Buttons

| Variant | Look | When |
|---|---|---|
| **Primary** | Blue `#1253FA` fill, white display-face label (15 px), height ≈ 52–56, radius 16, full width. Disabled: `#D8D9D4` fill, white label, not tappable. | The one main action per screen/step (Continue, Dispatch Now, Assign Driver & Truck, Create Truck…) |
| **Destructive** | Red `#DC2626` fill, white label | Confirm of Log Out |
| **Secondary** | White / canvas fill with border, navy label | Cancel in confirm sheets |
| **Ghost** | No fill, small body-face label (13 px, 600), muted or blue | "Back" in forms (Cancel), "Send again", "Refresh Info", "Skip" |
| **Pill action** | Small blue pill (height 32, radius 12, truck icon + 12 px label) | The **Dispatch Now** shortcut inside an unassigned trip card |
| **Icon button** | 40–44 px rounded-square white tile, navy icon | Back, close, add (+), call, gear |

Press feedback on every tappable surface: scale to ≈ 0.97 (cards 0.99) with a short spring (section 6). Disabled buttons do not animate.

### 4.2 Text field and select

Label above in caption style (UPPERCASE, 10 px, tracked, a red asterisk for required), field below: white fill, 1.5 px border `#E8E8E5`, radius 16, height ≈ 52, 15 px text. **Focus:** border and soft ring turn blue. **Error:** helper text below in danger red (12 px caption face); border turns red. Placeholder text is muted. Fields use the right keyboard (phone, email, numeric, text) and auto-focus the first field of a step. **Select** looks the same with a chevron; **date** fields use the platform date picker.

### 4.3 One-time-code input

Six separate square boxes (≈ 44 × 52, radius 12). Empty = white with light border; filled = white with blue border and bold digit; the active box has a thicker blue border. Typing advances; backspace goes back; pasting six digits fills all. Each box is labelled "Digit n of 6".

### 4.4 Segmented control (pill tabs)

Track `#E8E8E5`, radius 16, 4 px padding; equal-width options; **one white pill slides to the selected option** (spring). Selected label bold navy; others medium muted. **Count chip** (20 × 20, radius 8) after each label. Fires a selection haptic when the selection changes.

### 4.5 Switch (iOS style)

51 × 31 pill; off-track `#D8D9D4`, on-track `#1253FA`; white knob that springs across. The row has an icon tile, a title and a one-line caption. Fires a selection haptic when turned on.

### 4.6 Trip card

The card used on Home, Orders, Active Trips, Needs Dispatch and History. White, radius 20, no shadow, whole card tappable (opens the order's details).

1. **Header:** order id chip (`#F0F0EE`, display face, e.g. `#ORD-2026-000634`) · **status badge** (4.7).
2. **Route:** pickup (navy dot) → optional "+N more stops" → last drop-off (blue square), addresses single-line truncated.
3. **Progress bar** (8 px, gradient navy → blue) filled to the order's stage with a caption (see the stage table in 9.5).
4. **Meta line 1:** calendar icon + date · clock icon + time · **price** at the right (e.g. `1100.0 EGP`).
5. **Meta line 2:** UPPERCASE tag chips (trip type, truck type) — fixed height so the card never changes height with the text.
6. **Driver row (fixed height):** person icon + driver name, or **"No driver yet"**; at the right either the **truck plate** chip (dispatched) or the blue **Dispatch Now** pill (accepted, no driver). Pending orders show "No driver yet" and no pill.

### 4.7 Status badge

Pill (caption face 10 px UPPERCASE, icon + label): **Pending** amber (`#D97706` on `#FEF3E2`, hourglass) · **Accepted** amber (check) · **Assigned** blue (`#1253FA` on `#EAF0FE`, person-add) · **In Progress** green (`#22C55E` on `#DCFCE7`, truck) · **Completed** dark green (`#16803C` on `#E7F6EC`, check-circle) · **Cancelled** red (`#DC2626` on `#FDECEC`, ✕). An **Expired** pill (red on `#FDECEC`) marks an out-of-date licence.

### 4.8 Hero (wallet) with stat tiles

Full-bleed navy gradient header with a faint map texture at 6 % opacity. Contains the greeting, the revenue block (9.4) and **three white stat tiles** (radius 22) each with a supplied illustration (48 px), a number (display face) and a label, plus a chevron; tiles press-scale and navigate.

### 4.9 Fleet cards (truck and driver)

Described in 9.8 and 9.9. Both are white, radius 20, 1.5 px transparent border that turns **red when the licence is expired**.

### 4.10 Bottom sheet (modal)

Slides up from the bottom, top corners 28 px, canvas background, 40 × 6 grabber (`#D8D9D4`), content padded 20 px, bottom padding = bottom inset + 16 (min 16). Scrim = `rgba(4,0,51,0.5)` + 8 px blur; tapping the scrim dismisses. Max height 88 % of the screen; the body scrolls, the action button stays pinned. Enter: rise with spring (420 ms). Exit: drop faster (240 ms). Reduce Motion: fade only (160 ms).

### 4.11 Confirm sheet (destructive confirmation)

Bottom sheet, centred text: **title** (display 17 px), **body** (caption 12.5 px, muted), a **Destructive** button (confirm label) and a **Secondary** "Cancel" button. Confirming fires a *warning* haptic. Used for Log out (`AC-03`).

### 4.12 Floating tab bar

A capsule floating 12 px above the bottom inset: translucent white (≈ 75 %) with a 24 px background blur and a thin white border; **five** items (44 × 44 each). **A single navy pill (108 px wide when active) slides between slots** (380 ms, ease-out, no overshoot); the selected tab shows icon + label, others icon only; the selected icon is the filled variant. A page-colour gradient fades content under the bar. The **Orders** icon carries a small **amber count badge** (Pending orders; "9+" above nine; hidden while Orders is the active tab; announced as "Orders, N pending"). Selecting a different tab fires a selection haptic; tab switching itself is instant. The bar is visible on the five tab roots and **hidden on every pushed screen** (details, forms, Account, lists opened from Home).

### 4.13 Step indicator (signup)

Row of 6 short bars (completed and current ones blue) with "n / 6" at the right; a Back control at the top-left.

### 4.14 Empty state

Centred 64 px rounded-square `#F0F0EE` tile with a light-grey inbox icon, title (body 15 px, 600, navy), one caption line (12 px, muted).

### 4.15 Upload row (signup documents)

A white row (radius 16): document icon, label, hint. States: **empty** (hint text, e.g. "PDF - a copy of your national ID") · **wrong type** (only **PDF** accepted; red text "Please select a PDF file.") · **uploading** (blue icon, "Uploading…", ≈ 2 s simulated) · **uploaded** (blue border, "name.pdf · 55 KB", a small ✕ Remove). Documents are optional.

### 4.16 Expandable section

Row with a blue icon tile, title and chevron; tapping toggles the content (chevron rotates, height eases). Used for **Trip files & images** and **Timeline** on order details.

### 4.17 Licence card (driver cards and forms)

The driver's licence drawn as the printed Egyptian driving-licence card (cream paper, Arabic + English field labels: Name / License no. / Expires, a photo box). An expired licence shows a red **EXPIRED** stamp across it (`DR-02`).

---

## 5. App map and navigation

### 5.1 Start-up decision

See **0.2.1** — it is the same for every launch and is shared with the driver role.

### 5.2 The contractor structure

```
CONTRACTOR TABS (one view, instant switching):   Home · Orders · Trucks · Drivers · History
   Home ──gear──────────────────────► Account ──► Profile Settings · Language · Log out (sheet)
   Home ──"On the road" tile / View All (Active Trips)──► Active Trips list ──card──► Order details
   Home ──"Needs Dispatch" View All──► Needs Dispatch list ──card──► Order details
   Home ──Trucks tile──► Trucks tab        Home ──Drivers tile──► Drivers tab
   Any trip card ───────────────────► Order details (pushes in from the right)
   Order details ──Dispatch Now (bar) / card pill──► Dispatch sheet: Select Vehicle → Select Driver → Assign
   Trucks ──+──► Add Truck     Trucks ──card──► Edit Truck
   Drivers ──+──► Add Driver   Drivers ──card──► Edit Driver
   History ──card──► Order details (read only)
```

### 5.3 Transition kinds

| From → to | Kind |
|---|---|
| Tab ↔ tab | **None** (instant) |
| Tab root / list → details, form, Account | **Push** (from the right) |
| Any of those → back | **Pop** (to the right) |
| Dispatch sheet, Log-out confirm | **Sheet rise / drop** |
| Welcome → Intro → Signup → app | Replacement (no push) |

### 5.4 Back behaviour

- Details, forms, Account, Active Trips, Needs Dispatch: the back arrow at the top-left (on order details a round white button floating over the map). Forms go back to their list tab. The platform back gesture / button must do the same.
- Dispatch sheet: step 2's back chevron returns to step 1 (selections are kept); ✕ or the scrim closes the sheet and **discards** the choices.
- Signup: Back goes to the previous step; on step 1 returns to the role chooser and forgets the role (0.2.1).
- Order details uses "go back" (not "go to list"), so it returns to wherever it was opened from.

---

## 6. Motion specification

Follows Apple's Human Interface Guidelines for motion: **purposeful, brief, precise; follows the gesture; optional; never on things people do constantly.**

### 6.1 Principles

1. Motion explains where something came from and where it goes (slid in from the right → leaves to the right; rose from the bottom → drops to the bottom).
2. Keep it short: 160–420 ms.
3. **Tab switches are instant** (people do them all day).
4. Motion is cancellable: gesture-driven movement stops when the finger stops.
5. **Reduce Motion** (the OS setting): every slide, scale and parallax becomes a **160 ms cross-fade**. Springs become instant. Haptics turn off.

### 6.2 Timing tokens

| Token | Value |
|---|---|
| Push / pop | 380 ms |
| Sheet in | 420 ms (spring) |
| Sheet out | 240 ms (ease-in) |
| Fade | 160 ms |
| Backdrop in / out | 260 ms / 240 ms |
| Press feedback | 220 ms spring |
| Segmented pill | 380 ms spring |
| Tab-bar pill | 380 ms, ease-out, no overshoot |
| Switch knob | 420 ms spring |

**Curves:** *Ease-out* = cubic-bezier(0.32, 0.72, 0, 1) (the iOS push / sheet curve). *Ease-in* ≈ cubic-bezier(0.4, 0, 1, 1). **Spring** = damped, 0.5 s period, damping ratio 0.72 (≈ 3 % overshoot); the bouncier 0.55 is used only for the final map-pin morph in the intro.

### 6.3 Navigation transitions

- **Push** (list → details, tab root → form, Home → list): the new screen slides in from the right (100 % → 0) over 380 ms, ease-out, with a soft left-edge shadow; the screen underneath shifts left by **28 %** and dims slightly. The new screen starts scrolled to the top.
- **Pop:** the reverse; the revealed screen's earlier scroll position is restored.
- **Tab ↔ tab:** **none** — instant. All tab roots share one view, so the tab bar never remounts or flickers.
- **Sheets** (Dispatch sheet, Log-out confirm): rise 420 ms spring / drop 240 ms ease-in; the scrim fades 260 / 240 ms; tapping the scrim dismisses like the sheet's cancel action.
- **Pre-app screens** (Welcome → Intro → Signup): no push; each is a full replacement of the previous one.

### 6.4 Component motion

| Component | Motion |
|---|---|
| Tab bar pill | Slides between slots (380 ms, ease-out); the selected tab's label expands (width + opacity) in the same 380 ms. |
| Segmented control pill | Slides to the selected option with a spring (380 ms). |
| Switch | Knob springs across; track colour cross-fades 250 ms. |
| Press | Cards scale to 0.99, buttons / tiles to 0.97 on touch-down; spring back on release. Disabled buttons do not animate. |
| Trip-card progress bar | Fill width animates 1 s ease to its stage. |
| Expandable sections (Trip files, Timeline) | Chevron rotates; content height eases open. |
| Intro walkthrough | A blue road "draws" from stop to stop, an arrow rides it with a soft bounce; on the last step the arrow morphs into a **map pin** with a bouncy spring (damping 0.55). Text blocks alternate top / bottom between steps. Under Reduce Motion: instant. |
| Hero stat tiles | Press-scale; no count-up. |
| Hide-amounts toggle (Home revenue) | Values swap to dots instantly. |

### 6.5 Reduce Motion mapping (complete)

| Normal | With Reduce Motion |
|---|---|
| Push in / sheet rise | Fade in 160 ms |
| Push-under shift / pop out / sheet drop | Fade out 160 ms |
| Dim shade and edge shadow | None |
| Press scale | Instant (1 ms) |
| Springs (pill, knob) | Direct set, no overshoot |
| Progress-bar fill, stagger | Final value immediately |
| Walkthrough road draw | Instant; arrow jumps |


---

## 7. Haptics specification

A small physical "tap" at meaningful moments. **Five kinds only.** Same kind for the same event; never a haptic on every touch. Haptics are a **bonus** — no feature depends on them and a failure must never surface.

### 7.1 The five kinds

| Kind | Meaning | Android pattern (ms: vibrate, pause, vibrate…) | iPhone |
|---|---|---|---|
| `selection` | Moving between choices | `[6]` | 1 tap |
| `light` | A small action landed | `[10]` | 1 tap |
| `success` | Something finished | `[12, 50, 12]` | 2 taps, 90 ms apart |
| `warning` | A confirmed removal | `[18, 60, 18]` | 2 taps, 90 ms apart |
| `error` | Something failed | `[26, 40, 26, 40, 26]` | 2 taps, 90 ms apart |

### 7.2 Mechanism

- **Android (Chrome / Chromium, installed web app):** the platform vibration API with the patterns above.
- **iPhone (Safari and home-screen web app, iOS 17.4+):** there is no vibration API. The trick: create **one** hidden checkbox-style switch control inside a hidden label, kept **rendered** (tiny 1 × 1 px, opacity 0, pointer-events none, positioned off-screen — **never display:none**), and trigger a click on its label **synchronously inside the user's touch/click handler**. Safari answers with the system switch haptic. For the 2-tap kinds, click twice, 90 ms apart.
- This iPhone method is **unofficial** and **has not been verified on a real iPhone by the team** — verify it (section 12). On older iOS and on desktop: silent, no error.
- In a **native** build, use the platform's haptic APIs: selection feedback / light impact / notification success / warning / error (iOS); clock tick / virtual key / confirm / long-press / reject (Android).

### 7.3 Rules

- Fire **in the same instant** as the visible change, **in the event handler** (not during rendering), **one haptic per event**.
- **Never** for scrolling, ordinary taps on buttons and list rows, typing, or anything repeating many times a second.
- A **Haptics switch** lives in Account (on by default, stored on the device). When off, nothing fires anywhere.
- **Off automatically when Reduce Motion is on.**
- Keep a test hook that lets tests replace what a haptic does, and test: fires when on; silent when off; silent under Reduce Motion.

### 7.4 Where this role fires them

| Kind | Events |
|---|---|
| `selection` | Tab bar: switching to a different tab · Segmented controls (On Demand / Monthly, Active / Inactive, Completed / Cancelled, language choice) · the Haptics switch when turned **on** |
| `light` | Intro walkthrough: each stop reached |
| `success` | Correct one-time code · finishing signup (Confirm & Get Started) · **Assign Driver & Truck** in the dispatch sheet · saving a truck (Create Truck / Save Changes) · saving a driver (Create Driver / Save Changes) · saving the language · intro: the pin landing on the last step |
| `warning` | Confirming **Log Out** |
| `error` | A wrong one-time code |

No haptic: scrolling, opening sheets, selecting a vehicle or a driver in the dispatch sheet (only the final assign fires), search typing, expanding Trip files / Timeline, the hide-amounts eye, ordinary Back / Next / Continue buttons.


---

## 8. Data, storage and mock values

### 8.1 What is remembered on the device

| Item | Detail |
|---|---|
| Account | Role = contractor, plus: full name, company name, national ID, phone, email, (username, empty). **Removing it = Log out.** |
| Role chosen / Intro seen | Cleared by Log out (0.2.1). The intro is tracked **per role**. |
| Haptics setting | On / off, default on. |
| "Hide amounts" choice | Whether Home's revenue figures are hidden (on-device, cleared by Log out). |
| Everything else (trucks, drivers, orders, language) | Sample data in the prototype, held in memory for the session; **not stored**. Language resets to English on relaunch. |

Storage may be unavailable (private mode / cleared data): the app must still work for the session; it just will not survive a restart.

### 8.2 Sample data (keep for demos; replace with services when available)

- **One-time code:** always `123456`. A wrong code shows `That code didn't match - try 123456 (this is a demo, no SMS is actually sent).`
- **Signed-in contractor in the screenshots:** Ahmed Khan · Khan Heavy Haulage · phone +20 100 123 4567 · ahmed@khanhaulage.com · national ID 14 digits.
- **Trucks (14):** plate · type · licence expiry — e.g. ABC-1234 Dababa Box (2027-03-01), ABC-5678 Dababa Open, **ABC-9012 Dababa Refrigerated (expired 2025-11-01)**, XYZ-3344 Jumbo Box, XYZ-7788 Jumbo Refrigerated, LMN-1122 / LMN-4455 Suzuki Van, TRL-2001 Trailer Box, TRL-2002 Trailer Flatbed, QRS-6601 / 6602 / 6603 (free for dispatch demos), and **two inactive**: OLD-0099, OLD-0088 (expired). → Active 12 · Inactive 2.
- **Truck type list (12 valid combinations):** Dababa, Jumbo and Suzuki Van each with Box / Open / Refrigerated; Trailer with Box / Flatbed / Refrigerated. A Refrigerated truck carries a temperature requirement.
- **Drivers (5):** Ahmed Khan (DL-88213, expires 2027-08-01), **Mostafa Nabil (DL-44120, licence expired 2026-02-14, deactivated 2 Sep 2026)**, Youssef Adel (DL-51309), Karim Hassan (DL-62841), Sameh Fathy (DL-73956). → Active 4 · Inactive 1.
- **Orders (≈ 27):** 5 **Pending** (3 On Demand, 2 Monthly) · 4 **Accepted** without a driver (these fill "Needs Dispatch") · 6 **Assigned** · 6 **In Progress** · 4 **Completed** · 2 **Cancelled**. Prices run from 250 to about 1,185 EGP (`250 + 85 × k`). Order ids look like `ORD-2026-000634`. Clients include Cairo Poultry Company, Juhayna Food Industries, Hero Egypt, Carrefour Egypt, Americana Group, B.Tech Electronics, Domty Cold Storage, Edita Factory. Routes use addresses such as "Obour Industrial Zone, Block 12", "10th of Ramadan Warehouse, Gate 3", "Al Ameriya Cold Storage, Alexandria" → "Metro Market, Nasr City", "B.Tech Warehouse, Maadi", "Regional DC, Sheikh Zayed". An order has 1–3 drop-offs.
- **Currency / format:** EGP with **one decimal and no thousands separator on prices** (`1100.0 EGP`); the Home revenue block uses whole numbers **with** thousands separators (`2,870`). Dates `Dec 1, 2026`, times `1:42 PM`. UI is English only; Arabic text must still render right-to-left in its own block.

### 8.3 Revenue figures on Home

- **Total revenue** = sum of the price of every **Completed** order.
- **This month** = Completed orders whose Completed timestamp is in the current calendar month.
- **Upcoming** = sum of the price of every Accepted, Assigned and In Progress order.
- (Also computed, not shown: trips done, average per trip.)

---

## 9. Screens, flows and every state

### 9.1 Mobile-only gate — `RS-844x390-landscape-phone-gate`

- Full-screen dark-navy page: a phone icon, **"Mobile Only Experience"**, "The Tawsil Contractor app is built for mobile. Please open this page on your phone to continue." Shown by the prototype when the window is wider than 767 px (which also blocks landscape phones — see 1.5 and D1).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-844x390-landscape-phone-gate.jpg" width="210" alt="RS-844x390-landscape-phone-gate"><br><sub><b>844x390-landscape-phone-gate</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-932x430-landscape-pro-max-gate.jpg" width="210" alt="RS-932x430-landscape-pro-max-gate"><br><sub><b>932x430-landscape-pro-max-gate</b></sub></td></tr></table>

### 9.2 Role chooser (Welcome) — `A02`  *(shared with the driver role)*

- **Purpose:** first screen on a fresh install. Choose who you are.
- **Layout:** quiet street-map backdrop (pale blocks, white roads, no pins or labels). Vertically centred content: title **"Welcome to Tawsil"** (display 30), caption "Tell us who you are, and we'll set you up.", then two white cards (radius 22, border `#E8E8E5`), each with a supplied illustration (64 px), a title, a one-line caption and a chevron.
  - Card 1: contractor illustration · **"I'm a Contractor"** · "Fleet, orders & dispatch".
  - Card 2: driver illustration · **"I'm a Driver"** · "Trips, files & proof".
- **Behaviour (one-app build):** tapping a card stores the role and moves to **that role's Intro walkthrough**; cards press-scale. There is no guest option. Nothing else on the screen.
- **Prototype only (do not reproduce):** the other role's card redirects to another build, or shows an amber note — see 0.2.4.
- **States:** single state. Return here from signup step 1 via Back, and after Log out.
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/A02-role-chooser.jpg" width="210" alt="A02-role-chooser"><br><sub><b>A02</b><br>role chooser</sub></td></tr></table>

### 9.3 Contractor intro walkthrough (3 steps) — `A03` `A04` `A05`

- **Purpose:** show once per device (per role) what the contractor role does. Appears after the role chooser, before signup.
- **Layout (every step):** top-left step dots (3 short bars, current one blue and elongated), top-right **Skip** (ghost, steps 1–2). Pale canvas with a faint grid. A **blue road** with a dashed white centre line curves across the screen; an **arrow** (steps 1–2) or a **map pin** (step 3) sits on it; the road and the text block **shift position each step**. A supplied illustration sits at one end of the text block; the primary button is pinned at the bottom (**Next** / **Get started**).
- **Copy:**
  1. **Orders come to you** — "New On Demand and Monthly orders land in the Orders tab, with the route and fare on every card."
  2. **Dispatch in two steps** — "Pick a truck, then a driver. Only the ones that are free are offered."
  3. **Run your fleet and income** — "Keep your trucks and drivers up to date, and watch your revenue on Home."
- **Behaviour:** Next moves the arrow along the road to the next stop (600–900 ms ease-out) and swaps the text; **Skip** and **Get started** finish the intro and continue to signup. On the last step the arrow **morphs into a map pin** with a bouncy spring. Light haptic on each stop reached, success haptic when the pin lands. Reduce Motion: instant. The intro is shown once per role per device and reset by Log out.
- **Responsive:** the road path is recomputed from the available size so it always crosses text-free regions.
- **States:** step 1 · step 2 · step 3 (final).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/A03-intro-1.jpg" width="210" alt="A03-intro-1"><br><sub><b>A03</b><br>intro 1</sub></td><td align="center" valign="top" width="25%"><img src="screens/A04-intro-2.jpg" width="210" alt="A04-intro-2"><br><sub><b>A04</b><br>intro 2</sub></td><td align="center" valign="top" width="25%"><img src="screens/A05-intro-3.jpg" width="210" alt="A05-intro-3"><br><sub><b>A05</b><br>intro 3</sub></td></tr></table>

### 9.4 Contractor signup (6 steps) — `SU-01`–`SU-19`

Shared chrome: Back at the top-left, step bars + "n / 6", a title, a caption, fields, and a full-width primary button pinned to the bottom (above the keyboard when open).

| Step | Title / caption | Field(s) | Primary button | Enabled when |
|---|---|---|---|---|
| 1 | **What's your number?** — "We'll text you a code to verify it's you." | Mobile number (phone keyboard, placeholder `+20 100 123 4567`, auto-focus) | **Send Code** | phone has ≥ 6 characters |
| 2 | **Enter the code** — "We sent a 6-digit code to {phone}." | 6-box code input; ghost **"Didn't get it? Send again"** | **Verify** | 6 digits entered |
| 3 | **Tell us about you** — "This is how drivers and the Tawsil team will know you." | First name (`Ahmed`) · Last name (`Khan`) · Email (`ahmed@khanlogistics.com`) | **Continue** | both names > 1 char and email valid |
| 4 | **Your company** — "The same details our team keeps for every contractor." | Company name (`Khan Heavy Haulage`) · National ID (numeric keyboard, placeholder "14 digits") | **Continue** | company > 1 char and national ID is exactly 14 digits |
| 5 | **Supporting documents** — "National ID and company papers - you can add these later too." | Three upload rows: *National ID*, *Tax registration*, *Company registration* (all PDF, all optional) | **Continue** | always |
| 6 | **Review & confirm** — "Make sure everything looks right before we set up your account." | Read-only rows: Name, Phone, Email, Company, National ID, National ID file, Tax registration, Company registration (file name or "Not added") | **Confirm & Get Started** | always |

- **Validation messages:** email — "That doesn't look like an email address." (shown while the field is non-empty and invalid) · national ID — "A national ID is 14 digits." (spaces are ignored when counting).
- **Step 2 behaviour:** Send again clears the code and any error. **Wrong code** → red error text under the boxes (copy in 8.2) + **error haptic**; editing the code clears the error. **Correct code** → **success haptic**, go to step 3.
- **Upload rows** (4.15): the wrong-type error appears under the row; uploaded rows can be removed.
- **Confirm & Get Started:** creates the contractor account (full name = first + last), **success haptic**, the app switches to the contractor tabs (Home).
- **Back:** step n → step n−1; step 1 → role chooser (forgets the role).
- **States per step:** empty (button disabled) · filled (enabled) · step 2 also partially filled / wrong code / correct code ready · step 3 email error · step 4 national-ID error · step 5 empty / wrong type / uploading / one uploaded / all uploaded.
- Screenshots (phone + code): <table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-01-phone-empty.jpg" width="210" alt="SU-01-phone-empty"><br><sub><b>SU-01</b><br>phone empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-02-phone-filled.jpg" width="210" alt="SU-02-phone-filled"><br><sub><b>SU-02</b><br>phone filled</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-03-otp-empty.jpg" width="210" alt="SU-03-otp-empty"><br><sub><b>SU-03</b><br>otp empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-04-otp-partial.jpg" width="210" alt="SU-04-otp-partial"><br><sub><b>SU-04</b><br>otp partial</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-05-otp-wrong-error.jpg" width="210" alt="SU-05-otp-wrong-error"><br><sub><b>SU-05</b><br>otp wrong error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-06-otp-correct-ready.jpg" width="210" alt="SU-06-otp-correct-ready"><br><sub><b>SU-06</b><br>otp correct ready</sub></td></tr></table>
- Screenshots (about you + company): <table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-07-details-empty.jpg" width="210" alt="SU-07-details-empty"><br><sub><b>SU-07</b><br>details empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-08-details-email-error.jpg" width="210" alt="SU-08-details-email-error"><br><sub><b>SU-08</b><br>details email error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-09-details-filled.jpg" width="210" alt="SU-09-details-filled"><br><sub><b>SU-09</b><br>details filled</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-10-company-empty.jpg" width="210" alt="SU-10-company-empty"><br><sub><b>SU-10</b><br>company empty</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-11-company-id-error.jpg" width="210" alt="SU-11-company-id-error"><br><sub><b>SU-11</b><br>company id error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-12-company-filled.jpg" width="210" alt="SU-12-company-filled"><br><sub><b>SU-12</b><br>company filled</sub></td></tr></table>
- Screenshots (documents + review + landing): <table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-13-docs-empty.jpg" width="210" alt="SU-13-docs-empty"><br><sub><b>SU-13</b><br>docs empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-14-docs-wrong-type-error.jpg" width="210" alt="SU-14-docs-wrong-type-error"><br><sub><b>SU-14</b><br>docs wrong type error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-15-docs-uploading.jpg" width="210" alt="SU-15-docs-uploading"><br><sub><b>SU-15</b><br>docs uploading</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-16-docs-one-uploaded.jpg" width="210" alt="SU-16-docs-one-uploaded"><br><sub><b>SU-16</b><br>docs one uploaded</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-17-docs-all-uploaded.jpg" width="210" alt="SU-17-docs-all-uploaded"><br><sub><b>SU-17</b><br>docs all uploaded</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-18-review.jpg" width="210" alt="SU-18-review"><br><sub><b>SU-18</b><br>review</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-19-after-signup-home.jpg" width="210" alt="SU-19-after-signup-home"><br><sub><b>SU-19</b><br>after signup home</sub></td></tr></table>

### 9.5 Home — `HM-01`–`HM-08`

- **Purpose:** the contractor's dashboard.
- **Layout (top to bottom):**
  1. **Hero** (full-bleed navy gradient): greeting **"Good morning / afternoon / evening"** (before 12:00 / before 17:00 / after) with subtitle "Welcome back, {first name}"; a translucent **gear button** (40 px) at the top-right opens Account.
  2. **Revenue wallet:** UPPERCASE caption "TOTAL REVENUE" with an **eye button** that hides/shows every amount (hidden amounts show dots; the choice is remembered on the device); big total **EGP 2,870** (display 40); two translucent pills: "{n} EGP this month" and "{n} EGP upcoming" (rules in 8.3).
  3. **Three stat tiles:** **On the road** (count of dispatched trips: Assigned + In Progress + Accepted with a driver) → Active Trips list · **Trucks** (active trucks) → Trucks tab · **Drivers** (active drivers) → Drivers tab.
  4. **Needs Dispatch · N** (amber dot): a horizontal carousel of trip cards for Accepted orders without a driver, with **View All** (when more than one) → the Needs Dispatch list. *Hidden entirely when N = 0.*
  5. **Active Trips · N** (blue pulsing dot): a carousel of dispatched trip cards, with **View All** (when more than one) → Active Trips list. *When N = 0 the empty state "No trips in progress — Dispatched orders will appear here once they're on their way."*
- **Behaviour:** tapping a card opens its details; the **Dispatch Now** pill on a Needs Dispatch card opens the order's dispatch sheet directly (without opening the details); the details screen's **Dispatch Now** bar opens the identical sheet (the screenshots reach the sheet from there).
- **States:** normal (`HM-01`, `HM-02`, `HM-03`) · **nothing to dispatch** — Needs Dispatch section disappears (`HM-05`, reached by really dispatching every Accepted order) · amounts hidden (specified, eye toggled) · no active trips (specified — empty state above).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-01-top.jpg" width="210" alt="HM-01-top"><br><sub><b>HM-01</b><br>top</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-02-needs-dispatch.jpg" width="210" alt="HM-02-needs-dispatch"><br><sub><b>HM-02</b><br>needs dispatch</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-03-bottom.jpg" width="210" alt="HM-03-bottom"><br><sub><b>HM-03</b><br>bottom</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-05-home-nothing-to-dispatch.jpg" width="210" alt="HM-05-home-nothing-to-dispatch"><br><sub><b>HM-05</b><br>home nothing to dispatch</sub></td></tr></table>

#### 9.5.1 Needs Dispatch list — `HM-04` `HM-07`
- Pushed screen titled **Needs Dispatch**, subtitle "{n} waiting for a driver", one trip card per Accepted order without a driver (each with the **Dispatch Now** pill).
- **Empty state:** **"Nothing to dispatch"** — "Accepted orders without a driver will appear here." (`HM-07`, reached by dispatching every order).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-04-needs-dispatch-list.jpg" width="210" alt="HM-04-needs-dispatch-list"><br><sub><b>HM-04</b><br>needs dispatch list</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-07-needs-dispatch-list-empty.jpg" width="210" alt="HM-07-needs-dispatch-list-empty"><br><sub><b>HM-07</b><br>needs dispatch list empty</sub></td></tr></table>

#### 9.5.2 Active Trips list — `HM-08`
- Pushed screen titled **Active Trips**, subtitle "{n} in progress", one card per dispatched trip (truck plate chip at the right of each card).
- **Empty state:** **"No active trips"** — "Dispatched orders will appear here once they're on their way." (specified).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-08-active-trips-list.jpg" width="210" alt="HM-08-active-trips-list"><br><sub><b>HM-08</b><br>active trips list</sub></td></tr></table>

### 9.6 Orders — `OR-01` `OR-02`

- **Purpose:** the inbox of **Pending** orders (orders sent to this contractor that nobody has accepted yet).
- **Layout:** large title **Orders**, subtitle "{n} open order(s)"; a segmented control **On Demand · Monthly** with count chips; a vertical list of trip cards.
- **Behaviour:** switching the segment filters the list (selection haptic). Tapping a card opens its details (read-only for Pending — see D5).
- **States:** On Demand (`OR-01`) · Monthly (`OR-02`) · **empty:** "No on demand orders" / "No monthly orders" — "New orders will appear here automatically." (specified).
- **Tab badge:** the Orders tab shows the Pending count (4.12).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/OR-01-pending-on-demand.jpg" width="210" alt="OR-01-pending-on-demand"><br><sub><b>OR-01</b><br>pending on demand</sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-02-pending-monthly.jpg" width="210" alt="OR-02-pending-monthly"><br><sub><b>OR-02</b><br>pending monthly</sub></td></tr></table>

### 9.7 Order details and the Dispatch sheet — `OD-01`–`OD-08`, `DS-01`–`DS-07`

#### 9.7.1 Order details (pushed screen; tab bar hidden)

- **Layout (top to bottom):**
  1. **Map banner** (≈ 36 % of the screen height, 230–320 px) with a round white **back button** floating at `top inset + 16`. A **sheet with a grabber** overlaps the bottom of the map and holds everything else.
  2. **Header row:** status badge + order id (caption) at the left; **price** (display 28, e.g. `1100.0 EGP`) and the pickup date/time at the right.
  3. **Status stepper:** Pending → Accepted → Assigned → In Progress → Completed (5 dots with labels; reached steps are blue with a check; the current step is ringed; a cancelled order ends in a red ✕ at the step it was cancelled).
  4. **ROUTE** (caption label) with tag chips (**On Demand** / **Monthly**, **POD required / not required**): pickup (navy dot, "PICKUP"), intermediate drop-offs (white ring), last drop-off (blue square). Arabic addresses render in their own right-to-left block.
  5. **DRIVER & VEHICLE:** with a dispatched order — driver name + phone with a **call button**, and the truck (type + plate); without — the muted rows **"No driver assigned yet"** and **"No vehicle assigned yet"**.
  6. **TRIP DETAILS:** two-column facts — Trip type · Truck type · (Temperature `°C` for refrigerated) · (Weight kg) · (Duration h) · (Distance km) — and a **Total** row (price).
  7. **CONTACTS:** *Client* (name, phone, call button) and *Contractor* (you).
  8. **Trip files & images** (expandable): three rows — *Truck's odometer before start*, *Truck's odometer at end*, *Additional images* — each showing a green **Available** or a grey **Not Available** (the driver captures these in the driver role).
  9. **Timeline** (expandable): dot-and-line list of status changes, newest last: status name + date-time (+ optional note).
- **Bottom action bar:** only for an **Accepted order without a driver**: a frosted bar (white 94 %, 20 px blur, top border `#F0F0EE`) pinned above the bottom inset with the primary button **Dispatch Now**.
- **States:** Pending, nothing assigned (`OD-01`, `OD-02`, `OD-03` with Trip files + Timeline expanded) · **Accepted, needs dispatch** with the bar (`OD-04`, `OD-05`) · **Assigned** (driver + truck shown, no bar) (`OD-06`) · **Cancelled** (`OD-07`) · **Completed** (`OD-08`) · not found: "Order not found." (specified).
- **Stage table (progress bar and caption on cards):** Pending 0 % "Awaiting acceptance" · Accepted 10 % "Awaiting driver" · Assigned 20 % "Driver Assigned" · In Progress 65 % "In Transit" · Completed 100 % "Delivered" · Cancelled 0 % "Cancelled".
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-01-pending-top.jpg" width="210" alt="OD-01-pending-top"><br><sub><b>OD-01</b><br>pending top</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-02-pending-bottom.jpg" width="210" alt="OD-02-pending-bottom"><br><sub><b>OD-02</b><br>pending bottom</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-03-pending-files-timeline-open.jpg" width="210" alt="OD-03-pending-files-timeline-open"><br><sub><b>OD-03</b><br>pending files timeline open</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-04-accepted-needs-dispatch.jpg" width="210" alt="OD-04-accepted-needs-dispatch"><br><sub><b>OD-04</b><br>accepted needs dispatch</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-05-accepted-bottom-dispatch-button.jpg" width="210" alt="OD-05-accepted-bottom-dispatch-button"><br><sub><b>OD-05</b><br>accepted bottom dispatch button</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-06-assigned.jpg" width="210" alt="OD-06-assigned"><br><sub><b>OD-06</b><br>assigned</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-07-cancelled.jpg" width="210" alt="OD-07-cancelled"><br><sub><b>OD-07</b><br>cancelled</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-08-completed.jpg" width="210" alt="OD-08-completed"><br><sub><b>OD-08</b><br>completed</sub></td></tr></table>

#### 9.7.2 Dispatch sheet — two steps

Bottom sheet (4.10), header: title **"Select Vehicle"** / **"Select Driver"** with caption "Dispatching #{order id} · Step 1 of 2" (or 2 of 2), a back chevron on step 2, a ✕ close at the right.

- **Step 1 — Select Vehicle:** a search field "Search by plate or truck type"; a horizontal, scroll-snapping carousel of **vehicle tiles** (220 px wide, radius 22): grey photo area (128 px) with the truck photo for its class, plate (display), type label; a selected tile gets a 2.5 px blue border, a blue check badge and a soft blue shadow. Only trucks that are **active and not on another unfinished order** are offered. No match → "No available trucks match your search." Primary button **Next: Choose Driver** (disabled until a truck is chosen).
- **Step 2 — Select Driver:** search field "Search by name or phone"; a list of **driver rows** (avatar initial, name, phone, radio at the right; selected = 2 px blue border + filled radio). Only drivers that are **active and not on another unfinished order** appear. No match → "No available drivers match your search." Primary button **Assign Driver & Truck** (disabled until a driver is chosen).
- **Assign:** fires a **success haptic**, puts the truck and driver on the order, moves it to **Assigned** (a Timeline entry is added), closes the sheet. The order leaves **Needs Dispatch** and shows under **Active Trips**; the truck and driver become unavailable to the next dispatch until the trip finishes. (`DS-07` is the order's details right after assigning.)
- **States:** step 1 (`DS-01`) · no match (`DS-02`) · tile selected (`DS-03`) · step 2 (`DS-04`) · no match (`DS-05`) · driver selected (`DS-06`) · after assign (`DS-07`) · **no free trucks left** — the vehicle step shows only "No available trucks match your search." with the Next button disabled (`DS-08`, built: it appears once all free trucks are on trips). **No free drivers** shows the same copy in the driver step (specified).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/DS-01-select-vehicle.jpg" width="210" alt="DS-01-select-vehicle"><br><sub><b>DS-01</b><br>select vehicle</sub></td><td align="center" valign="top" width="25%"><img src="screens/DS-02-vehicle-no-match.jpg" width="210" alt="DS-02-vehicle-no-match"><br><sub><b>DS-02</b><br>vehicle no match</sub></td><td align="center" valign="top" width="25%"><img src="screens/DS-03-vehicle-selected.jpg" width="210" alt="DS-03-vehicle-selected"><br><sub><b>DS-03</b><br>vehicle selected</sub></td><td align="center" valign="top" width="25%"><img src="screens/DS-04-select-driver.jpg" width="210" alt="DS-04-select-driver"><br><sub><b>DS-04</b><br>select driver</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/DS-05-driver-no-match.jpg" width="210" alt="DS-05-driver-no-match"><br><sub><b>DS-05</b><br>driver no match</sub></td><td align="center" valign="top" width="25%"><img src="screens/DS-06-driver-selected.jpg" width="210" alt="DS-06-driver-selected"><br><sub><b>DS-06</b><br>driver selected</sub></td><td align="center" valign="top" width="25%"><img src="screens/DS-07-after-dispatch.jpg" width="210" alt="DS-07-after-dispatch"><br><sub><b>DS-07</b><br>after dispatch</sub></td><td align="center" valign="top" width="25%"><img src="screens/DS-08-no-free-trucks.jpg" width="210" alt="DS-08-no-free-trucks"><br><sub><b>DS-08</b><br>no free trucks</sub></td></tr></table>

### 9.8 Trucks — `TR-01`–`TR-05`

- **List:** large title **Trucks**, subtitle "Manage your fleet", a **+** icon button at the top-right (→ Add Truck); a search field "Search by plate #"; segmented control **Active · Inactive** with counts; **truck cards**. Empty: **"No active trucks" / "No inactive trucks"** — "Trucks you add to your fleet will appear here." (or "No trucks match your search." when a search is active).
- **Truck card:** header with the plate (display), type and a **live-status pill** (see below), the truck photo (≈ 215 px wide, soft drop shadow), **Driver** row (driver name of the current trip, or muted "Not on a trip"), current-trip progress when on a trip, and a footer: licence-expiry date (red when expired + an **Expired** pill), trips done, km done. The card border turns red when the licence has expired. Whole card opens **Edit Truck**.
- **Live-status pill (trucks and drivers):** **Inactive** (red, when the record is inactive) · **On Route** (green, current trip In Progress) · **Assigned** (blue, current trip Assigned) · **Available** (dark green, no current trip).
- **Add / Edit Truck (pushed form):** header "Add Truck" / "Edit Truck". Edit shows the truck card (non-interactive) above the form. Fields: **Plate Number*** (placeholder `e.g. ABC-1234`) · **Truck Type*** (select of the 12 combinations, shown as "Dababa Box" etc.) · **License Expiry Date*** (date). Primary **Create Truck** / **Save Changes** (disabled until all three are filled; success haptic, returns to the list, the new truck appears at the top, Active) and a ghost **Cancel**. Unknown id → "Truck not found."
- **States:** active list (`TR-01`) · inactive list (`TR-02`) · add empty (`TR-03`) · add filled (`TR-04`) · edit (`TR-05`) · empty / search-empty (specified).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/TR-01-active-trucks.jpg" width="210" alt="TR-01-active-trucks"><br><sub><b>TR-01</b><br>active trucks</sub></td><td align="center" valign="top" width="25%"><img src="screens/TR-02-inactive-trucks.jpg" width="210" alt="TR-02-inactive-trucks"><br><sub><b>TR-02</b><br>inactive trucks</sub></td><td align="center" valign="top" width="25%"><img src="screens/TR-03-add-truck-empty.jpg" width="210" alt="TR-03-add-truck-empty"><br><sub><b>TR-03</b><br>add truck empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/TR-04-add-truck-filled.jpg" width="210" alt="TR-04-add-truck-filled"><br><sub><b>TR-04</b><br>add truck filled</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/TR-05-truck-edit.jpg" width="210" alt="TR-05-truck-edit"><br><sub><b>TR-05</b><br>truck edit</sub></td></tr></table>

### 9.9 Drivers — `DR-01`–`DR-05`

- **List:** title **Drivers**, subtitle "Manage your drivers", **+** (→ Add Driver); search "Search by name or email"; segmented control **Active · Inactive** with counts; **driver cards**. Empty: **"No active drivers" / "No inactive drivers"** — "Drivers you add will appear here." (or "No drivers match your search.").
- **Driver card:** name (display 15) + phone; a **live-status pill** at the right; the **licence card** (4.17); a row "Driving · {plate}" with the truck's type (or "Truck / Not on a trip"); current-trip progress; footer: trips done, hours driven, trips upcoming. An **expired** licence → red card border, red stamp on the licence, and for inactive drivers the line "Deactivated {date-time}". Whole card opens **Edit Driver**.
- **Add / Edit Driver (pushed form):** fields **Driver Name*** (`Full name`) · **Email*** (`name@example.com`) · **Phone Number*** (`+20 1xx xxx xxxx`) · **License Number*** (`e.g. DL-12345`) · **License Expiry Date*** (date). Primary **Create Driver** / **Save Changes** (success haptic), ghost **Cancel**. Unknown id → "Driver not found."
- **States:** active (`DR-01`) · inactive (`DR-02`, expired licence + deactivated line) · add empty (`DR-03`) · filled (`DR-04`) · edit (`DR-05`).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/DR-01-active-drivers.jpg" width="210" alt="DR-01-active-drivers"><br><sub><b>DR-01</b><br>active drivers</sub></td><td align="center" valign="top" width="25%"><img src="screens/DR-02-inactive-drivers.jpg" width="210" alt="DR-02-inactive-drivers"><br><sub><b>DR-02</b><br>inactive drivers</sub></td><td align="center" valign="top" width="25%"><img src="screens/DR-03-add-driver-empty.jpg" width="210" alt="DR-03-add-driver-empty"><br><sub><b>DR-03</b><br>add driver empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/DR-04-add-driver-filled.jpg" width="210" alt="DR-04-add-driver-filled"><br><sub><b>DR-04</b><br>add driver filled</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/DR-05-driver-edit.jpg" width="210" alt="DR-05-driver-edit"><br><sub><b>DR-05</b><br>driver edit</sub></td></tr></table>

### 9.10 History — `HI-01` `HI-02`

- **Layout:** large title **History**, subtitle "Completed and cancelled orders"; segmented control **Completed · Cancelled** with counts; trip cards (read-only; open order details). Empty: **"No completed orders" / "No cancelled orders"** — "Orders will show up here once they're finished." (specified).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/HI-01-completed.jpg" width="210" alt="HI-01-completed"><br><sub><b>HI-01</b><br>completed</sub></td><td align="center" valign="top" width="25%"><img src="screens/HI-02-cancelled.jpg" width="210" alt="HI-02-cancelled"><br><sub><b>HI-02</b><br>cancelled</sub></td></tr></table>

### 9.11 Account — `AC-01`–`AC-06`

- **Account (pushed from Home's gear):** header "Account", subtitle "Your profile and settings". Rows in a white panel: **Profile Settings** ("Your details and password") · **Language** (current language) · **Haptics** switch ("A small tap you can feel for taps, switches and results") · **Help & Support** ("Questions about your account" — no destination, see D8) · a red **Log out** row. Footer caption "Tawsil Contractor · v1.9" (in the one-app build: the app name and version).
- **Haptics switch:** on by default; turning it off silences every haptic; turning it on fires a selection haptic.
- **Log out:** opens the confirm sheet (**"Log out?"** — "You'll be taken back to the start of the app.", Destructive **Log Out**, Secondary **Cancel**); confirming fires a warning haptic, wipes the account, role, intro flag and the hide-amounts choice and returns to the role chooser (0.2.1).
- **Profile Settings:** header card (initial avatar, name, "Contractor" tag, phone) and a **Details** list of copyable rows — Full Name · Company · National ID · Phone · Username (empty) — each with a copy button. Buttons **Change Password** and ghost **Refresh Info** (placeholders, no behaviour — D8).
- **Language:** two radio rows — **English** (United States) and **العربية** (Arabic) — and a **Save** button. Saving stores the choice (success haptic) and returns; **the interface text is not translated in the prototype** (D9).
- **States:** account (`AC-01`) · haptics off (`AC-02`) · log-out confirm (`AC-03`) · profile (`AC-04`) · language English selected (`AC-05`) · Arabic selected (`AC-06`).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/AC-01-account.jpg" width="210" alt="AC-01-account"><br><sub><b>AC-01</b><br>account</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-02-haptics-off.jpg" width="210" alt="AC-02-haptics-off"><br><sub><b>AC-02</b><br>haptics off</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-03-logout-confirm.jpg" width="210" alt="AC-03-logout-confirm"><br><sub><b>AC-03</b><br>logout confirm</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-04-profile.jpg" width="210" alt="AC-04-profile"><br><sub><b>AC-04</b><br>profile</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/AC-05-language-english.jpg" width="210" alt="AC-05-language-english"><br><sub><b>AC-05</b><br>language english</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-06-language-arabic-selected.jpg" width="210" alt="AC-06-language-arabic-selected"><br><sub><b>AC-06</b><br>language arabic selected</sub></td></tr></table>

---

## 10. Cross-cutting states

| State | Status | Specification |
|---|---|---|
| **Empty lists** | Built for Active Trips (Home) and all lists (copy in section 9) | Use the empty state component (4.14) with the copy in each screen's section. Needs Dispatch on Home disappears instead of showing an empty state. |
| **Loading** | Proposed | Lists and details show 3 skeleton trip cards (same size, `#F0F0EE` shimmer 1.2 s) while data loads; buttons that send show a spinner and are disabled. The prototype never loads. |
| **Error (server)** | Proposed | Inline red banner at the top of the list with "Couldn't load — Retry"; forms keep their input and show the error under the primary button; the Dispatch sheet stays open with the selection intact and the message "Couldn't dispatch — try again" and an **error** haptic. |
| **Offline** | Proposed | A slim amber bar under the status area: "You're offline — showing what we last loaded". Disable Dispatch, Save and Log in actions with a clear message. |
| **Dispatch conflict** | Proposed | If another dispatcher takes the truck or driver first, refresh the sheet's lists and show "That truck/driver was just assigned" (error haptic). |
| **Map unavailable** | Built (fallback) | Pale static street picture (3.5); everything else works. |
| **Permissions** | Proposed | Phone calls use the system dialler; no other permission is requested in this role. |
| **Expired licences** | Built | Red card border, red "Expired" pill / stamp on trucks and drivers (`TR-01`, `DR-02`). Proposed: also exclude expired trucks/drivers from dispatch, or warn before assigning (D10). |
| **Reduce Motion / Haptics off** | Built | Section 6.5 and 7.3. |
| **Large text, RTL** | Specified | Section 1.3 and 1.7; Arabic address blocks right-to-left. |

---

## 11. Build phases

Build in this order. Each phase ends with a demo on **three real phones of different sizes** (a small phone, a Pro Max, a foldable if available) and a screenshot comparison against the IDs listed. **Phases 0–2 and the Account / Language screens are shared with the driver role — build them once** (see the driver document's phases).

### Phase 0 — Foundations (shared)
Deliver: fonts bundled; colour/shape/spacing tokens (section 3); single-column container and safe-area helpers (section 1); dynamic viewport height; on-device storage wrapper with failure tolerance; the haptics module (section 7) and Haptics setting; motion tokens and the Reduce-Motion switch (section 6); the "Mobile Only" gate keyed to **device type** (1.5).
Done when: a blank screen renders correctly at 320, 390, 440, 344 (fold cover) and 673 (fold open) widths; haptics fire from a test page on Android and iPhone; the gate shows only on a real desktop.

### Phase 1 — Component library (shared)
Deliver: everything in section 4 in a gallery screen.
Done when: every variant and every state (pressed, disabled, focused, error) is reachable and honours Reduce Motion.

### Phase 2 — Shell, role chooser and navigation (shared)
Deliver: the start-up decision (0.2.1), the **role chooser A02** with both roles enabled, the role-scoped navigation root, the transition kinds (5.3), scroll restore, the five-tab bar for the contractor role.
Done when: a fresh install shows `A02`; picking Contractor reaches the contractor intro; tab switches are instant; push/pop match 6.3.

### Phase 3 — Contractor onboarding
Deliver: intro (9.3) with once-per-role logic and reset on Log out; the six-step signup (9.4) with uploads.
Done when: `A03`–`A05`, `SU-01`–`SU-19` match, Back from step 1 returns to the chooser, Log out resets the intro.

### Phase 4 — Home
Deliver: hero with greeting, wallet (hide/show, revenue rules 8.3), three stat tiles, Needs Dispatch and Active Trips carousels, the two list screens, empty states.
Done when: `HM-01`–`HM-08` match and the revenue numbers follow 8.3.

### Phase 5 — Orders, details and dispatch
Deliver: Orders tab with badge; order details in every status (9.7.1); the dispatch sheet and its availability rules; History.
Done when: `OR-01`–`OR-02`, `OD-01`–`OD-08`, `DS-01`–`DS-07`, `HI-01`–`HI-02` match and a full dispatch moves an order from Needs Dispatch to Active Trips.

### Phase 6 — Fleet
Deliver: Trucks and Drivers lists, cards, search, forms, licence card, expiry styling.
Done when: `TR-01`–`TR-05`, `DR-01`–`DR-05` match.

### Phase 7 — Account (shared structure)
Deliver: Account, Profile Settings, Language, Haptics switch, Log out with full reset.
Done when: `AC-01`–`AC-06` match.

### Phase 8 — States, polish and QA
Deliver: every row of section 10 (Proposed items), full motion and haptic pass, accessibility pass, responsive QA (section 12).
Done when: section 12 is fully ticked on real devices.

---

## 12. QA checklist

**Devices (real, not only emulators):**
- [ ] Small phone (≤ 360 wide) · [ ] Standard phone · [ ] Pro Max / Ultra · [ ] Foldable cover · [ ] Foldable unfolded · [ ] A phone with a notch / Dynamic Island · [ ] A phone with gesture navigation · [ ] A phone with a home button.
- [ ] Portrait on all of them; landscape behaves per 1.5; the app never shows the desktop gate on a phone or foldable.
- [ ] Largest system text size: no clipped buttons, no overlapping labels.
- [ ] On-screen keyboard open: the focused field and the primary button stay visible on every input screen (signup steps, truck form, driver form, dispatch sheet search).
- [ ] Notch / cutout / hinge never covers a control.

**One app, two roles:**
- [ ] Fresh install → role chooser (`A02`). Picking each card continues **inside the same app** — no redirect, no "isn't linked yet" note.
- [ ] Each role gets its own intro (once), its own 6-step signup, its own tab set.
- [ ] Back from signup step 1 returns to the chooser and the other role can be picked.
- [ ] Log out returns to the chooser, intro shows again for the next person, nothing from the previous role remains.
- [ ] A signed-in contractor can never reach a driver screen and vice versa.
- [ ] Relaunching the app opens straight into the saved role's Home.

**Behaviour:**
- [ ] Every screen in section 9 reachable and matching its screenshot; every state in section 10 reachable.
- [ ] Every destructive action confirms first.
- [ ] Dispatch: only free trucks and drivers are offered; after "Assign Driver & Truck" the order leaves **Needs Dispatch** and appears under **Active Trips** as Assigned.
- [ ] The Orders tab badge shows the number of Pending orders and hides while that tab is open.
- [ ] Revenue figures on Home equal the sums in 8.3; the hide-amounts toggle hides all three figures.

**Motion:**
- [ ] Tab switch instant · push / pop · sheets · pills · switches match section 6.
- [ ] Reduce Motion on: everything fades in 160 ms, nothing slides or scales, no haptics.

**Haptics (record device + OS):**
- [ ] Android Chrome: each of the five kinds feels different (tick, tap, two quick taps, two firmer taps, three taps).
- [ ] iPhone iOS 17.4+ Safari and home-screen app: selection / light = 1 tap; success / warning / error = 2 taps. If silent: check System Haptics is on, the call is synchronous inside the touch handler, and the hidden control is rendered (not display:none).
- [ ] Older iOS and desktop: silent, no error.
- [ ] Haptics off → silent everywhere; Reduce Motion on → silent.

**Accessibility:**
- [ ] Every control has a name; icon buttons have labels; the hidden haptics control is invisible to screen readers and keyboard focus.
- [ ] Contrast ≥ 4.5:1 for all text on its background; muted text `#626A76` on white passes.
- [ ] Tab-bar items announce their pending count (for example "Orders, 3 pending").
- [ ] Focus order follows reading order; the sheet grabber is not a trap.

---


## 13. Decisions needed (summary)

1. **D1 — Phone vs desktop detection:** use device type, not width (1.5). Landscape: lock to portrait (recommended) or support it.
2. **D2 — Switching roles on one phone:** the prototype's only way is Log out (which resets everything). Recommended: keep it. Alternative: allow signing in to the other role without wiping the first.
3. **D3 — The contractor ⇄ driver link is only text in the prototype** (the driver types a contractor's name). The unified app needs a real relationship: drivers belong to a contractor; dispatching an order to a driver must deliver it to that driver (see the driver document's "new order" popup).
4. **D4 — Store name and icon** for the single app are not defined.
5. **D5 — Pending orders cannot be accepted.** The Orders tab lists Pending orders ("Awaiting acceptance") but no accept (or decline) action exists; Accepted orders appear in Needs Dispatch only through sample data. Recommended: add **Accept Order** / **Decline** buttons to Pending order details (same look as the Dispatch bar) that move the order to Accepted (it then appears in Needs Dispatch) or hand it back.
6. **D6 — Re-dispatch / change of driver or truck** after assigning is not designed.
7. **D7 — Deactivate / reactivate a truck or driver** exists in the data model (Inactive tabs, "Deactivated {date}") but no button triggers it. Recommended: a destructive "Deactivate" on the edit forms with a confirm sheet.
8. **D8 — Placeholders:** Help & Support, Change Password, Refresh Info and the empty Username have no behaviour.
9. **D9 — Language:** Arabic can be selected and saved but nothing is translated. Plan a full Arabic (right-to-left) translation.
10. **D10 — Expired licences in dispatch:** expired trucks and drivers are currently still offered when free. Recommended: exclude or warn.
11. **D11 — Real maps and data:** sample data and a static map fallback only. Replace gradually; keep the visuals identical.
12. **D12 — Revenue period:** "this month" uses the device's calendar month; confirm the business rule (and time zone).

---

## 14. Screenshot index (all 92 files)

All files are in `screens/` next to this document.

| ID | File | Where used |
|---|---|---|
| `A02` | `screens/A02-role-chooser.jpg` | section 9 |
| `A03` | `screens/A03-intro-1.jpg` | section 9 |
| `A04` | `screens/A04-intro-2.jpg` | section 9 |
| `A05` | `screens/A05-intro-3.jpg` | section 9 |
| `AC-01` | `screens/AC-01-account.jpg` | section 9 |
| `AC-02` | `screens/AC-02-haptics-off.jpg` | section 9 |
| `AC-03` | `screens/AC-03-logout-confirm.jpg` | section 9 |
| `AC-04` | `screens/AC-04-profile.jpg` | section 9 |
| `AC-05` | `screens/AC-05-language-english.jpg` | section 9 |
| `AC-06` | `screens/AC-06-language-arabic-selected.jpg` | section 9 |
| `DR-01` | `screens/DR-01-active-drivers.jpg` | section 9 |
| `DR-02` | `screens/DR-02-inactive-drivers.jpg` | section 9 |
| `DR-03` | `screens/DR-03-add-driver-empty.jpg` | section 9 |
| `DR-04` | `screens/DR-04-add-driver-filled.jpg` | section 9 |
| `DR-05` | `screens/DR-05-driver-edit.jpg` | section 9 |
| `DS-01` | `screens/DS-01-select-vehicle.jpg` | section 9 |
| `DS-02` | `screens/DS-02-vehicle-no-match.jpg` | section 9 |
| `DS-03` | `screens/DS-03-vehicle-selected.jpg` | section 9 |
| `DS-04` | `screens/DS-04-select-driver.jpg` | section 9 |
| `DS-05` | `screens/DS-05-driver-no-match.jpg` | section 9 |
| `DS-06` | `screens/DS-06-driver-selected.jpg` | section 9 |
| `DS-07` | `screens/DS-07-after-dispatch.jpg` | section 9 |
| `DS-08` | `screens/DS-08-no-free-trucks.jpg` | section 9 |
| `HI-01` | `screens/HI-01-completed.jpg` | section 9 |
| `HI-02` | `screens/HI-02-cancelled.jpg` | section 9 |
| `HM-01` | `screens/HM-01-top.jpg` | section 9 |
| `HM-02` | `screens/HM-02-needs-dispatch.jpg` | section 9 |
| `HM-03` | `screens/HM-03-bottom.jpg` | section 9 |
| `HM-04` | `screens/HM-04-needs-dispatch-list.jpg` | section 9 |
| `HM-05` | `screens/HM-05-home-nothing-to-dispatch.jpg` | section 9 |
| `HM-07` | `screens/HM-07-needs-dispatch-list-empty.jpg` | section 9 |
| `HM-08` | `screens/HM-08-active-trips-list.jpg` | section 9 |
| `OD-01` | `screens/OD-01-pending-top.jpg` | section 9 |
| `OD-02` | `screens/OD-02-pending-bottom.jpg` | section 9 |
| `OD-03` | `screens/OD-03-pending-files-timeline-open.jpg` | section 9 |
| `OD-04` | `screens/OD-04-accepted-needs-dispatch.jpg` | section 9 |
| `OD-05` | `screens/OD-05-accepted-bottom-dispatch-button.jpg` | section 9 |
| `OD-06` | `screens/OD-06-assigned.jpg` | section 9 |
| `OD-07` | `screens/OD-07-cancelled.jpg` | section 9 |
| `OD-08` | `screens/OD-08-completed.jpg` | section 9 |
| `OR-01` | `screens/OR-01-pending-on-demand.jpg` | section 9 |
| `OR-02` | `screens/OR-02-pending-monthly.jpg` | section 9 |
| `RS-320x568-small-phone-1-home` | `screens/RS-320x568-small-phone-1-home.jpg` | section 1.6 |
| `RS-320x568-small-phone-2-trucks` | `screens/RS-320x568-small-phone-2-trucks.jpg` | section 1.6 |
| `RS-320x568-small-phone-3-order` | `screens/RS-320x568-small-phone-3-order.jpg` | section 1.6 |
| `RS-344x882-fold-cover-1-home` | `screens/RS-344x882-fold-cover-1-home.jpg` | section 1.6 |
| `RS-344x882-fold-cover-2-trucks` | `screens/RS-344x882-fold-cover-2-trucks.jpg` | section 1.6 |
| `RS-344x882-fold-cover-3-order` | `screens/RS-344x882-fold-cover-3-order.jpg` | section 1.6 |
| `RS-360x640-compact-android-1-home` | `screens/RS-360x640-compact-android-1-home.jpg` | section 1.6 |
| `RS-360x640-compact-android-2-trucks` | `screens/RS-360x640-compact-android-2-trucks.jpg` | section 1.6 |
| `RS-360x640-compact-android-3-order` | `screens/RS-360x640-compact-android-3-order.jpg` | section 1.6 |
| `RS-375x667-iphone-se-1-home` | `screens/RS-375x667-iphone-se-1-home.jpg` | section 1.6 |
| `RS-375x667-iphone-se-2-trucks` | `screens/RS-375x667-iphone-se-2-trucks.jpg` | section 1.6 |
| `RS-375x667-iphone-se-3-order` | `screens/RS-375x667-iphone-se-3-order.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-1-home` | `screens/RS-390x844-iphone-standard-1-home.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-2-trucks` | `screens/RS-390x844-iphone-standard-2-trucks.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-3-order` | `screens/RS-390x844-iphone-standard-3-order.jpg` | section 1.6 |
| `RS-412x915-large-android-1-home` | `screens/RS-412x915-large-android-1-home.jpg` | section 1.6 |
| `RS-412x915-large-android-2-trucks` | `screens/RS-412x915-large-android-2-trucks.jpg` | section 1.6 |
| `RS-412x915-large-android-3-order` | `screens/RS-412x915-large-android-3-order.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-1-home` | `screens/RS-430x932-iphone-pro-max-1-home.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-2-trucks` | `screens/RS-430x932-iphone-pro-max-2-trucks.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-3-order` | `screens/RS-430x932-iphone-pro-max-3-order.jpg` | section 1.6 |
| `RS-673x841-fold-open-1-home` | `screens/RS-673x841-fold-open-1-home.jpg` | section 1.6 |
| `RS-673x841-fold-open-2-trucks` | `screens/RS-673x841-fold-open-2-trucks.jpg` | section 1.6 |
| `RS-673x841-fold-open-3-order` | `screens/RS-673x841-fold-open-3-order.jpg` | section 1.6 |
| `RS-844x390-landscape-phone-gate` | `screens/RS-844x390-landscape-phone-gate.jpg` | section 1.6 |
| `RS-932x430-landscape-pro-max-gate` | `screens/RS-932x430-landscape-pro-max-gate.jpg` | section 1.6 |
| `SU-01` | `screens/SU-01-phone-empty.jpg` | section 9 |
| `SU-02` | `screens/SU-02-phone-filled.jpg` | section 9 |
| `SU-03` | `screens/SU-03-otp-empty.jpg` | section 9 |
| `SU-04` | `screens/SU-04-otp-partial.jpg` | section 9 |
| `SU-05` | `screens/SU-05-otp-wrong-error.jpg` | section 9 |
| `SU-06` | `screens/SU-06-otp-correct-ready.jpg` | section 9 |
| `SU-07` | `screens/SU-07-details-empty.jpg` | section 9 |
| `SU-08` | `screens/SU-08-details-email-error.jpg` | section 9 |
| `SU-09` | `screens/SU-09-details-filled.jpg` | section 9 |
| `SU-10` | `screens/SU-10-company-empty.jpg` | section 9 |
| `SU-11` | `screens/SU-11-company-id-error.jpg` | section 9 |
| `SU-12` | `screens/SU-12-company-filled.jpg` | section 9 |
| `SU-13` | `screens/SU-13-docs-empty.jpg` | section 9 |
| `SU-14` | `screens/SU-14-docs-wrong-type-error.jpg` | section 9 |
| `SU-15` | `screens/SU-15-docs-uploading.jpg` | section 9 |
| `SU-16` | `screens/SU-16-docs-one-uploaded.jpg` | section 9 |
| `SU-17` | `screens/SU-17-docs-all-uploaded.jpg` | section 9 |
| `SU-18` | `screens/SU-18-review.jpg` | section 9 |
| `SU-19` | `screens/SU-19-after-signup-home.jpg` | section 9 |
| `TR-01` | `screens/TR-01-active-trucks.jpg` | section 9 |
| `TR-02` | `screens/TR-02-inactive-trucks.jpg` | section 9 |
| `TR-03` | `screens/TR-03-add-truck-empty.jpg` | section 9 |
| `TR-04` | `screens/TR-04-add-truck-filled.jpg` | section 9 |
| `TR-05` | `screens/TR-05-truck-edit.jpg` | section 9 |
