# Tawsil Driver — Complete Build Specification (one app, two roles)

**Audience:** an AI coding agent (for example Claude Code) working for a different person, in any language or framework, who has never seen the original code.
**Purpose:** rebuild the **driver experience** of the Tawsil partner app exactly as designed: every screen, every state, every flow, every motion and haptic.
**Important:** the driver experience is **one role inside a single store app that the contractor role shares** — read **section 0.2** before anything else. The contractor experience has its own document (`CONTRACTOR_APP_SPEC.md`, in the sibling folder `docs/contractor-spec/`).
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
3. For each screen, section 9 gives the purpose, layout, behaviour, **every state**, validation, copy and screenshots. Screenshots are in `screens/` next to this file and are referenced by ID (for example `OF-01`).
4. Section 10 lists **cross-cutting states** (loading, empty, error, offline, permission) and marks which exist in the prototype and which are specified here for you to build.
5. Section 12 is the QA checklist. Run it on real devices.

### 0.4 About the screenshots

- Every screenshot was taken from a working prototype running in a phone-shaped viewport (**440 × 956 logical pixels at 2× density**, with a simulated 62 px top safe area and 34 px bottom safe area). Section 1.6 has the same screens at other sizes.
- Screenshots are **the visual source of truth**. Where this text and a screenshot disagree on spacing, colour or proportion, the screenshot wins; where they disagree on *behaviour*, the text wins.
- **Every state shown was reached by really using the prototype** (typing into fields, tapping Accept / Decline / Later, capturing files) — none is a mock-up. States the prototype cannot reach (no network, server error, permission refused…) have no screenshot and are specified in section 10 as **Proposed**.
- The prototype uses **sample data and no server**. Every name, plate and code in this document is sample data (section 8). Your build can keep the sample data or connect real services; the behaviour described here must not change.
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

Drivers drive the trips a contractor gives them. They are on the road, often in a cab or a yard, one hand free, glancing at the phone, with gloves or in bright sun. Expect: one-handed use, bright sun, poor networks, notched / punch-hole screens, gesture-navigation bars, on-screen keyboards, large font settings, and foldables used both closed and open.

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

Home, a list tab and an order's details were captured at each class (Home, the Orders tab, an order's details, and the new-order popup). Match their *behaviour* (content reflows, nothing clips); small differences in spacing are expected.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-1-home.jpg" width="210" alt="RS-320x568-small-phone-1-home"><br><sub><b>320x568-small-phone-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-2-orders.jpg" width="210" alt="RS-320x568-small-phone-2-orders"><br><sub><b>320x568-small-phone-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-3-order.jpg" width="210" alt="RS-320x568-small-phone-3-order"><br><sub><b>320x568-small-phone-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-320x568-small-phone-4-new-order-popup.jpg" width="210" alt="RS-320x568-small-phone-4-new-order-popup"><br><sub><b>320x568-small-phone-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-1-home.jpg" width="210" alt="RS-360x640-compact-android-1-home"><br><sub><b>360x640-compact-android-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-2-orders.jpg" width="210" alt="RS-360x640-compact-android-2-orders"><br><sub><b>360x640-compact-android-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-3-order.jpg" width="210" alt="RS-360x640-compact-android-3-order"><br><sub><b>360x640-compact-android-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-360x640-compact-android-4-new-order-popup.jpg" width="210" alt="RS-360x640-compact-android-4-new-order-popup"><br><sub><b>360x640-compact-android-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-1-home.jpg" width="210" alt="RS-375x667-iphone-se-1-home"><br><sub><b>375x667-iphone-se-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-2-orders.jpg" width="210" alt="RS-375x667-iphone-se-2-orders"><br><sub><b>375x667-iphone-se-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-3-order.jpg" width="210" alt="RS-375x667-iphone-se-3-order"><br><sub><b>375x667-iphone-se-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-375x667-iphone-se-4-new-order-popup.jpg" width="210" alt="RS-375x667-iphone-se-4-new-order-popup"><br><sub><b>375x667-iphone-se-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-1-home.jpg" width="210" alt="RS-390x844-iphone-standard-1-home"><br><sub><b>390x844-iphone-standard-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-2-orders.jpg" width="210" alt="RS-390x844-iphone-standard-2-orders"><br><sub><b>390x844-iphone-standard-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-3-order.jpg" width="210" alt="RS-390x844-iphone-standard-3-order"><br><sub><b>390x844-iphone-standard-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-390x844-iphone-standard-4-new-order-popup.jpg" width="210" alt="RS-390x844-iphone-standard-4-new-order-popup"><br><sub><b>390x844-iphone-standard-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-1-home.jpg" width="210" alt="RS-412x915-large-android-1-home"><br><sub><b>412x915-large-android-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-2-orders.jpg" width="210" alt="RS-412x915-large-android-2-orders"><br><sub><b>412x915-large-android-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-3-order.jpg" width="210" alt="RS-412x915-large-android-3-order"><br><sub><b>412x915-large-android-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-412x915-large-android-4-new-order-popup.jpg" width="210" alt="RS-412x915-large-android-4-new-order-popup"><br><sub><b>412x915-large-android-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-1-home.jpg" width="210" alt="RS-430x932-iphone-pro-max-1-home"><br><sub><b>430x932-iphone-pro-max-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-2-orders.jpg" width="210" alt="RS-430x932-iphone-pro-max-2-orders"><br><sub><b>430x932-iphone-pro-max-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-3-order.jpg" width="210" alt="RS-430x932-iphone-pro-max-3-order"><br><sub><b>430x932-iphone-pro-max-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-430x932-iphone-pro-max-4-new-order-popup.jpg" width="210" alt="RS-430x932-iphone-pro-max-4-new-order-popup"><br><sub><b>430x932-iphone-pro-max-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-1-home.jpg" width="210" alt="RS-344x882-fold-cover-1-home"><br><sub><b>344x882-fold-cover-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-2-orders.jpg" width="210" alt="RS-344x882-fold-cover-2-orders"><br><sub><b>344x882-fold-cover-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-3-order.jpg" width="210" alt="RS-344x882-fold-cover-3-order"><br><sub><b>344x882-fold-cover-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-344x882-fold-cover-4-new-order-popup.jpg" width="210" alt="RS-344x882-fold-cover-4-new-order-popup"><br><sub><b>344x882-fold-cover-4-new-order-popup</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-1-home.jpg" width="210" alt="RS-673x841-fold-open-1-home"><br><sub><b>673x841-fold-open-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-2-orders.jpg" width="210" alt="RS-673x841-fold-open-2-orders"><br><sub><b>673x841-fold-open-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-3-order.jpg" width="210" alt="RS-673x841-fold-open-3-order"><br><sub><b>673x841-fold-open-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-673x841-fold-open-4-new-order-popup.jpg" width="210" alt="RS-673x841-fold-open-4-new-order-popup"><br><sub><b>673x841-fold-open-4-new-order-popup</b></sub></td></tr></table>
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

### 2.1 Who uses the driver role

A **driver** works for a contractor. The contractor **dispatches** an order to the driver (picking one of their trucks for it). The driver sees the order as a **new order**, **accepts or declines** it, then works the trip: reads the route and load, calls the client, and records proof — odometer photos before and after, plus extra photos — straight from the order.

### 2.2 What a driver can and cannot do

| Can | Cannot (not in this app) |
|---|---|
| Get a **new-order popup** and **Accept**, **Decline** or decide **Later** | See any **price** or money anywhere (by design — no price field exists in the driver role) |
| Open an order: map, stops, load, truck, client phone, timeline | Choose or change the truck, or create orders |
| **Call** the client from the order; copy / text their own contact fields on Profile | Start or finish a trip with a button (no such action exists in the prototype — see D6) |
| **Capture** the odometer before, odometer after and additional images | See finished orders (no History in the prototype — see D7) |
| Change language, toggle Haptics, log out | Edit their profile (view only; Change Password and Refresh Info are placeholders) |

### 2.3 The three tabs

| Tab | Icon | Purpose |
|---|---|---|
| **Home** | house | Greeting, two stat tiles (Pending / Active), the first three Pending and Active orders |
| **Orders** | box | Pending and Active orders (segmented). **Badge** = number of Pending orders |
| **Account** | person | Profile Settings, Language, Haptics, Help & Support, Log out |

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
- **Illustrations and photos:** supplied assets (role illustrations on Welcome, three intro illustrations per role, the three stat tiles on Home, the box / route / camera illustrations in the intro). **Do not redraw them** — use the supplied files.

### 3.5 Map treatment

- Order maps draw: a white 9 px route line with a blue 5 px line on top; **pickup** = round navy dot with white ring; **last drop-off** = rounded-square blue block; **intermediate drop-offs** = small white ring.
- **The prototype's screenshots show a pale street picture instead of a live map** (the live map needs a Google Maps key that is not in the prototype). This is the intended **fallback**: if the map service is unavailable, the static street picture is shown and everything else keeps working (section 10). Your build should use a real map with the same route styling and keep the fallback.


---

## 4. Component library

Build these once; every screen uses them (and the **contractor role uses the same ones** — see 0.2.2). Names are descriptive only.

### 4.1 Buttons

| Variant | Look | When |
|---|---|---|
| **Primary** | Blue `#1253FA` fill, white display-face label (15 px), height ≈ 52–56, radius 16, full width. Disabled: `#D8D9D4` fill, white label, not tappable. | The one main action (Continue, Accept Order, Respond to this order, Save) |
| **Destructive** | Red `#DC2626` fill, white label | Confirm of Decline Order and Log Out |
| **Secondary** | White / canvas fill with border, navy label | **Decline**, Cancel in confirm sheets |
| **Ghost** | No fill, small body-face label (13 px, 600), muted or blue | "Later", "Send again", "Skip", "Refresh Info", "View full details" |
| **Icon button** | 40–44 px rounded-square white tile, navy icon | Back, call, copy, message |

Press feedback on every tappable surface: scale to ≈ 0.97 (cards 0.99) with a short spring (section 6). Disabled buttons do not animate.

### 4.2 Text field

Label above in caption style (UPPERCASE, 10 px, tracked), field below: white fill, 1.5 px border `#E8E8E5`, radius 16, height ≈ 52, 15 px text. **Focus:** border and soft ring turn blue. **Error:** helper text below in danger red (12 px caption face); border turns red. Placeholder text is muted. Fields use the right keyboard (phone, email, text) and auto-focus the first field of a step. **Date** fields use the platform date picker and reject past dates (the earliest selectable is today).

### 4.3 One-time-code input

Six separate square boxes (≈ 44 × 52, radius 12). Empty = white with light border; filled = white with blue border and bold digit; the active box has a thicker blue border. Typing advances; backspace goes back; pasting six digits fills all. Each box is labelled "Digit n of 6".

### 4.4 Segmented control (pill tabs)

Track `#E8E8E5`, radius 16, 4 px padding; equal-width options; **one white pill slides to the selected option** (spring). Selected label bold navy; others medium muted. **Count chip** (20 × 20, radius 8) after each label. Fires a selection haptic when the selection changes.

### 4.5 Switch (iOS style)

51 × 31 pill; off-track `#D8D9D4`, on-track `#1253FA`; white knob that springs across. The row has an icon tile, a title and a one-line caption. Fires a selection haptic when turned on.

### 4.6 Trip card

The card used on Home and Orders. White, radius 20, no shadow, whole card tappable. **No price and no driver row** (the driver is the viewer).

1. **Header:** order id chip (`#F0F0EE`, display face) · status badge (4.7).
2. **Route:** pickup (navy dot) → optional "+N more stops" → last drop-off (blue square), addresses truncated to one line.
3. **Progress bar** (8 px, gradient navy → blue) with a caption (stage table in 9.5).
4. **Meta line 1:** calendar icon + date · clock icon + time. **Meta line 2:** UPPERCASE tag chips (trip type, truck type, truck plate).
5. **Action button (full width, primary):** **"View & Respond"** when the order is still awaiting an answer · **"View Order"** when it is Pending but already accepted · **"Continue Trip"** for an active order.

### 4.7 Status badge

Pill (caption face 10 px UPPERCASE, icon + label): **Assigned** blue (`#1253FA` on `#EAF0FE`) · **In Progress** green (`#22C55E` on `#DCFCE7`) · **Completed** dark green (`#16803C` on `#E7F6EC`) · **Cancelled** red (`#DC2626` on `#FDECEC`). (Only Assigned and In Progress occur in the prototype's data — see D7.)

### 4.8 Hero with stat tiles

Full-bleed navy gradient header with a faint map texture. Contains the greeting and **two white stat tiles** (radius 22), each with a supplied illustration (56 px), a number (display face) and a label (**Pending**, **Active**) and a chevron; tiles press-scale and navigate to the Orders tab on the matching segment.

### 4.9 Bottom sheet (modal)

Slides up from the bottom, top corners 28 px, grabber (40 × 6, `#D8D9D4`), content padded 20 px, bottom padding = bottom inset + 16 (min 28). Scrim = `rgba(4,0,51,0.5)` + 6 px blur; tapping the scrim dismisses (the popup treats this as **Later**). Max height 92 % of the screen; the body scrolls, the action buttons stay pinned. Enter: rise with spring (420 ms). Exit: drop faster (240 ms). Reduce Motion: fade only (160 ms). The **new-order popup** (9.4) sits **above everything**, including other sheets.

### 4.10 Confirm sheet (destructive confirmation)

Bottom sheet, centred text: **title** (display 17 px), **body** (caption 12.5 px, muted), a **Destructive** button (confirm label) and a **Secondary** "Cancel" button. Confirming fires a *warning* haptic. Used for **Decline this order?** (`OF-03`) and **Log out?** (`AC-03`).

### 4.11 Floating tab bar

A capsule floating 12 px above the bottom inset: translucent white (≈ 75 %) with a 24 px background blur and a thin white border; **three** items (44 × 44 each). **A single navy pill slides between slots** (380 ms, ease-out, no overshoot); the selected tab shows icon + label, others icon only; the selected icon is the filled variant (outline when inactive). The **Orders** icon carries a small **amber count badge** (Pending orders; "9+" above nine; hidden while Orders is the active tab; announced as "Orders, N pending"). Selecting a different tab fires a selection haptic; tab switching itself is instant. The bar is visible on the three tab roots and **hidden on every pushed screen** (order details, Profile Settings, Language).

### 4.12 Step indicator (signup)

Row of 6 short bars (completed and current ones blue) with "n / 6" at the right; a Back control at the top-left.

### 4.13 Empty state

Centred 64 px rounded-square `#F0F0EE` tile with a light-grey inbox icon, title (body 15 px, 600, navy), one caption line (12 px, muted).

### 4.14 Upload row (signup documents)

A white row (radius 16): document icon, label, hint. States: **empty** (hint e.g. "PDF - a copy of your driving license") · **wrong type** (only **PDF** accepted; red text "Please select a PDF file.") · **uploading** (blue icon, "Uploading…", ≈ 2 s simulated) · **uploaded** (blue border, "name.pdf · 55 KB", a small ✕ Remove). Documents are optional.

### 4.15 Expandable section

Row with a blue icon tile, title and chevron; tapping toggles the content (chevron rotates, height eases). Used for **Trip files & images** and **Timeline** on order details.

### 4.16 File row (trip files)

Label at the left; at the right either a blue pill button **Capture** (camera icon) or a green check + **Available**. Tapping Capture records the file (in a real build: opens the camera, then uploads) and the row flips to Available; **success haptic**.

### 4.17 Action field (profile)

Label (UPPERCASE caption) + value, with a **copy** icon button (becomes a green check for a moment after copying); the **Phone** row also has a **message** icon button that opens the system text-message composer for that number. Fields with no value show neither.

---

## 5. App map and navigation

### 5.1 Start-up decision

See **0.2.1** — it is the same for every launch and is shared with the contractor role.

### 5.2 The driver structure

```
DRIVER TABS (one view, instant switching):   Home · Orders · Account
   Home ──Pending / Active tile or View All──► Orders tab on that segment
   Home / Orders ──card──► Order details (pushes in from the right)
   (any screen) ── a new order arrives ──► NEW-ORDER POPUP (sheet above everything)
        popup ──Accept──► order accepted ──► next popup (if any)
        popup ──Decline──► Decline confirm ──► order leaves the driver ──► next popup
        popup ──Later / scrim──► order stays Pending ──► next popup
        popup ──View full details──► Order details
   Order details ──"Respond to this order"──► the same popup for that order
   Account ──► Profile Settings · Language (pushed) · Log out (sheet)
```

### 5.3 Transition kinds

| From → to | Kind |
|---|---|
| Tab ↔ tab | **None** (instant) |
| Tab root → details / Profile / Language | **Push** (from the right) |
| Any of those → back | **Pop** (to the right) |
| New-order popup, Decline confirm, Log-out confirm | **Sheet rise / drop** |
| Welcome → Intro → Signup → app | Replacement (no push) |

### 5.4 Back behaviour

- Details, Profile, Language: back arrow at the top-left (on order details a round white button floating over the map). Order details uses "go back", so it returns to wherever it was opened from. The platform back gesture / button does the same.
- New-order popup: Back / scrim = **Later**.
- Signup: Back goes to the previous step; on step 1 returns to the role chooser and forgets the role (0.2.1).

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
- **Sheets** (New-order popup, Decline confirm, Log-out confirm): rise 420 ms spring / drop 240 ms ease-in; the scrim fades 260 / 240 ms; tapping the scrim dismisses like the sheet's cancel action.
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
| Hide-amounts toggle | Values swap to dots instantly. |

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
| `selection` | Tab bar: switching to a different tab · Segmented controls (Pending / Active, language choice) · the Haptics switch when turned **on** |
| `light` | Intro walkthrough: each stop reached |
| `success` | Correct one-time code · finishing signup (Confirm & Get Started) · **Accept Order** · **Capture** of a trip file · saving the language · intro: the pin landing on the last step |
| `warning` | Confirming **Decline Order** · confirming **Log Out** |
| `error` | A wrong one-time code |

No haptic: scrolling, opening or dismissing the new-order popup (including "Later"), expanding Trip files / Timeline, calling a client, ordinary Back / Next / Continue buttons, typing.


---

## 8. Data, storage and mock values

### 8.1 What is remembered on the device

| Item | Detail |
|---|---|
| Account | Role = driver, plus: full name, email, phone, licence number, licence expiry, "licence valid" flag, contractor name. **Removing it = Log out.** |
| Role chosen / Intro seen | Cleared by Log out (0.2.1). The intro is tracked **per role**. |
| Haptics setting | On / off, default on. |
| "Later" list (session only) | The ids of orders the driver chose to decide on later; remembered for the **current app session only** so the popup does not return for them until the next launch (or until the driver opens them from their card). |
| Everything else (orders, language) | Sample data in the prototype, held in memory for the session; **not stored**. Accept / decline / capture changes are lost on relaunch. |

Storage may be unavailable (private mode / cleared data): the app must still work for the session; it just will not survive a restart.

### 8.2 Sample data (keep for demos; replace with services when available)

- **One-time code:** always `123456`. A wrong code shows `That code didn't match - try 123456 (this is a demo, no SMS is actually sent).`
- **Signed-in driver in the screenshots:** Karim Fathy · karim@example.com · +20 102 445 8891 · licence DL-51239, expires Nov 20, 2029 (valid) · contractor Ahmed Khan.
- **Orders (7):** **4 Assigned** (waiting for the driver's answer — these are the "new orders"; assigned 26 h, 14 h, 6 h and 1 h ago) and **3 In Progress** (started 1 h, 3 h and 5 h before). Ids look like `ORD-2026-000685`. No order carries a price.
- **Order content:** trip type On Demand or Monthly; truck type + plate (e.g. Suzuki Van Box · LMN-1122, Trailer Flatbed · TRL-2001, Jumbo Refrigerated · XYZ-3344); optional temperature (°C, refrigerated), weight (kg), duration (h), distance (km); 1–3 drop-offs; POD (proof of delivery) required or not; client name and phone (Cairo Poultry Company +20 2 2690 1234, Juhayna Food Industries +20 2 3846 5566, Hero Egypt, Carrefour Egypt, Americana Group, B.Tech Electronics…); a status timeline. Addresses such as "Obour Industrial Zone, Block 12", "10th of Ramadan Warehouse, Gate 3", "Sadat City Distribution Center" → "Metro Market, Nasr City", "B.Tech Warehouse, Maadi", "Regional DC, Sheikh Zayed", "Carrefour City Stars Hub".
- **"Assigned … ago" label:** `just now` under 1 hour, otherwise `{n}h ago`.
- **Dates / format:** `Dec 1, 2026`, times `6:07 PM`. UI is English only; Arabic text must still render right-to-left in its own block.

---

## 9. Screens, flows and every state

### 9.1 Mobile-only gate — `RS-844x390-landscape-phone-gate`

- Full-screen dark-navy page: a phone icon, **"Mobile Only Experience"**, "The Tawsil Driver app is built for mobile. Please open this page on your phone to continue." Shown by the prototype when the window is wider than 767 px (which also blocks landscape phones — see 1.5 and D1).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-844x390-landscape-phone-gate.jpg" width="210" alt="RS-844x390-landscape-phone-gate"><br><sub><b>844x390-landscape-phone-gate</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-932x430-landscape-pro-max-gate.jpg" width="210" alt="RS-932x430-landscape-pro-max-gate"><br><sub><b>932x430-landscape-pro-max-gate</b></sub></td></tr></table>

### 9.2 Role chooser (Welcome) — `A02`  *(shared with the contractor role)*

- **Purpose:** first screen on a fresh install. Choose who you are.
- **Layout:** quiet street-map backdrop (pale blocks, white roads, no pins or labels). Vertically centred content: title **"Welcome to Tawsil"** (display 30), caption "Tell us who you are, and we'll set you up.", then two white cards (radius 22, border `#E8E8E5`), each with a supplied illustration (64 px), a title, a one-line caption and a chevron.
  - Card 1: contractor illustration · **"I'm a Contractor"** · "Fleet, orders & dispatch".
  - Card 2: driver illustration · **"I'm a Driver"** · "Trips, files & proof".
- **Behaviour (one-app build):** tapping a card stores the role and moves to **that role's Intro walkthrough**; cards press-scale. There is no guest option. Nothing else on the screen.
- **Prototype only (do not reproduce):** the other role's card redirects to another build, or shows an amber note — see 0.2.4.
- **States:** single state. Return here from signup step 1 via Back, and after Log out.
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/A02-role-chooser.jpg" width="210" alt="A02-role-chooser"><br><sub><b>A02</b><br>role chooser</sub></td></tr></table>

### 9.3 Driver intro walkthrough (3 steps) — `A03` `A04` `A05`

- **Purpose:** show once per device (per role) what the driver role does. Appears after the role chooser, before signup.
- **Layout (every step):** top-left step dots (3 short bars, current one blue and elongated), top-right **Skip** (ghost, steps 1–2). Pale canvas with a faint grid. A **blue road** with a dashed white centre line curves across the screen; an **arrow** (steps 1–2) or a **map pin** (step 3) sits on it; the road and the text block **shift position each step**. A supplied illustration sits at one end of the text block; the primary button is pinned at the bottom (**Next** / **Get started**).
- **Copy:**
  1. **Your trips, assigned** — "Orders from your contractor wait under Pending, with the route and pickup time on each card."
  2. **Know the job** — "Open an order for the map, the stops, the load details and your client's phone number."
  3. **Prove it** — "Capture the odometer before and after, and add photos, right from the order."
- **Behaviour:** Next moves the arrow along the road to the next stop (600–900 ms ease-out) and swaps the text; **Skip** and **Get started** finish the intro and continue to signup. On the last step the arrow **morphs into a map pin** with a bouncy spring. Light haptic on each stop reached, success haptic when the pin lands. Reduce Motion: instant. Shown once per role per device and reset by Log out.
- **Responsive:** the road path is recomputed from the available size so it always crosses text-free regions.
- **States:** step 1 · step 2 · step 3 (final).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/A03-intro-1.jpg" width="210" alt="A03-intro-1"><br><sub><b>A03</b><br>intro 1</sub></td><td align="center" valign="top" width="25%"><img src="screens/A04-intro-2.jpg" width="210" alt="A04-intro-2"><br><sub><b>A04</b><br>intro 2</sub></td><td align="center" valign="top" width="25%"><img src="screens/A05-intro-3.jpg" width="210" alt="A05-intro-3"><br><sub><b>A05</b><br>intro 3</sub></td></tr></table>

### 9.4 Driver signup (6 steps) — `SU-01`–`SU-19`

Shared chrome: Back at the top-left, step bars + "n / 6", a title, a caption, fields, and a full-width primary button pinned to the bottom (above the keyboard when open).

| Step | Title / caption | Field(s) | Primary button | Enabled when |
|---|---|---|---|---|
| 1 | **What's your number?** — "We'll text you a code to verify it's you." | Mobile number (phone keyboard, placeholder `+20 102 445 8891`, auto-focus) | **Send Code** | phone has ≥ 6 characters |
| 2 | **Enter the code** — "We sent a 6-digit code to {phone}." | 6-box code input; ghost **"Didn't get it? Send again"** | **Verify** | 6 digits entered |
| 3 | **Tell us about you** — "Your contractor and clients will see these details." | Full name (`Karim Fathy`) · Email (`karim@example.com`) · **Contractor you drive for** (`Contractor's name`) | **Continue** | name > 1 char, email valid, contractor name > 1 char |
| 4 | **Your driving license** — "The same details our team keeps for every driver." | License number (`DL-000000`) · License expiry (date, earliest = today) | **Continue** | licence number > 3 chars, expiry chosen and **not in the past** |
| 5 | **Supporting documents** — "Your license and national ID - you can add these later too." | Two upload rows: *Driving license*, *National ID* (PDF, optional) | **Continue** | always |
| 6 | **Review & confirm** — "Make sure everything looks right before we set up your account." | Read-only rows: Name, Phone, Email, Contractor, License number, License expiry, License file, National ID file (file name or "Not added") | **Confirm & Get Started** | always |

- **Validation messages:** email — "That doesn't look like an email address." · licence expiry — "That license has expired." (shown for a past date; the Continue button stays disabled).
- **Step 2 behaviour:** Send again clears the code and any error. **Wrong code** → red error under the boxes (copy in 8.2) + **error haptic**; editing clears the error. **Correct code** → **success haptic**, go to step 3.
- **Upload rows** (4.14): the wrong-type error appears under the row; uploaded rows can be removed.
- **Confirm & Get Started:** creates the driver account (licence marked valid), **success haptic**, the app switches to the driver tabs. **A new order may pop up a moment later** (`SU-19`: Home first, then the popup after ≈ 0.7 s).
- **Back:** step n → step n−1; step 1 → role chooser (forgets the role).
- **States per step:** empty (button disabled) · filled (enabled) · step 2 also partial / wrong / correct · step 3 email error · step 4 expired-licence error · step 5 empty / wrong type / uploading / one uploaded / all uploaded.
- Screenshots (phone + code): <table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-01-phone-empty.jpg" width="210" alt="SU-01-phone-empty"><br><sub><b>SU-01</b><br>phone empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-02-phone-filled.jpg" width="210" alt="SU-02-phone-filled"><br><sub><b>SU-02</b><br>phone filled</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-03-otp-empty.jpg" width="210" alt="SU-03-otp-empty"><br><sub><b>SU-03</b><br>otp empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-04-otp-partial.jpg" width="210" alt="SU-04-otp-partial"><br><sub><b>SU-04</b><br>otp partial</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-05-otp-wrong-error.jpg" width="210" alt="SU-05-otp-wrong-error"><br><sub><b>SU-05</b><br>otp wrong error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-06-otp-correct-ready.jpg" width="210" alt="SU-06-otp-correct-ready"><br><sub><b>SU-06</b><br>otp correct ready</sub></td></tr></table>
- Screenshots (about you + licence): <table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-07-details-empty.jpg" width="210" alt="SU-07-details-empty"><br><sub><b>SU-07</b><br>details empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-08-details-email-error.jpg" width="210" alt="SU-08-details-email-error"><br><sub><b>SU-08</b><br>details email error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-09-details-filled.jpg" width="210" alt="SU-09-details-filled"><br><sub><b>SU-09</b><br>details filled</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-10-license-empty.jpg" width="210" alt="SU-10-license-empty"><br><sub><b>SU-10</b><br>license empty</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-11-license-expired-error.jpg" width="210" alt="SU-11-license-expired-error"><br><sub><b>SU-11</b><br>license expired error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-12-license-filled.jpg" width="210" alt="SU-12-license-filled"><br><sub><b>SU-12</b><br>license filled</sub></td></tr></table>
- Screenshots (documents + review + landing): <table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-13-docs-empty.jpg" width="210" alt="SU-13-docs-empty"><br><sub><b>SU-13</b><br>docs empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-14-docs-wrong-type-error.jpg" width="210" alt="SU-14-docs-wrong-type-error"><br><sub><b>SU-14</b><br>docs wrong type error</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-15-docs-uploading.jpg" width="210" alt="SU-15-docs-uploading"><br><sub><b>SU-15</b><br>docs uploading</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-16-docs-one-uploaded.jpg" width="210" alt="SU-16-docs-one-uploaded"><br><sub><b>SU-16</b><br>docs one uploaded</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/SU-17-docs-all-uploaded.jpg" width="210" alt="SU-17-docs-all-uploaded"><br><sub><b>SU-17</b><br>docs all uploaded</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-18-review.jpg" width="210" alt="SU-18-review"><br><sub><b>SU-18</b><br>review</sub></td><td align="center" valign="top" width="25%"><img src="screens/SU-19-after-signup-first-popup.jpg" width="210" alt="SU-19-after-signup-first-popup"><br><sub><b>SU-19</b><br>after signup first popup</sub></td></tr></table>

### 9.5 Home — `HM-01`–`HM-04`

- **Purpose:** what needs the driver now.
- **Layout (top to bottom):**
  1. **Hero** (full-bleed navy gradient): greeting **"Good morning / afternoon / evening"** (before 12:00 / before 17:00 / after) with subtitle "Welcome back, {first name}".
  2. **Two stat tiles:** **Pending** (count of Assigned orders, answered or not) and **Active** (count of In Progress orders); each opens the Orders tab on that segment.
  3. **Pending Orders** section: title + count chip, **View All** (only when more than 3) → Orders tab, then up to **3** trip cards ordered **oldest-waiting first**. *Empty:* "No pending orders — Newly assigned orders will appear here."
  4. **Active Orders** section: same pattern, up to 3 cards ordered by **earliest pickup first**. *Empty:* "No active orders — Trips you've started will appear here."
- **Behaviour:** tapping a card opens its details — except the **View & Respond** button on an unanswered order, which opens the new-order popup for that order (`OF-06`). Cards of an order the driver already accepted say **View Order**.
- **States:** top (`HM-01`, `HM-03`) · scrolled to the bottom (`HM-02`) · Pending + Active sections (`HM-04`, scrolled) · no pending / no active (specified, empty states above) · popup open over Home (9.6).
- **Trip-card stage table (progress bar and caption):** Assigned 20 % "Order Assigned" · In Progress 65 % "In Transit" · Completed 100 % "Delivered" · Cancelled 0 % "Cancelled".
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-01-after-answers.jpg" width="210" alt="HM-01-after-answers"><br><sub><b>HM-01</b><br>after answers</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-02-bottom.jpg" width="210" alt="HM-02-bottom"><br><sub><b>HM-02</b><br>bottom</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-03-home-popups-later.jpg" width="210" alt="HM-03-home-popups-later"><br><sub><b>HM-03</b><br>home popups later</sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-04-pending-and-active.jpg" width="210" alt="HM-04-pending-and-active"><br><sub><b>HM-04</b><br>pending and active</sub></td></tr></table>

### 9.6 New-order popup — `OF-01`–`OF-06`

- **Purpose:** when a contractor dispatches an order to this driver, the driver is asked to **accept or decline** it right away.
- **When it appears:** an order that is **Assigned and not yet answered** pops up **by itself**, **≈ 0.7 s** after the app is ready or after the previous popup was dealt with — **one at a time, oldest first**. It appears over whatever screen is showing (Home, Orders, details). It does **not** re-appear this session for orders the driver postponed with **Later**.
- **Layout (bottom sheet, white, radius 28, max 92 % of the screen height, body scrolls):**
  1. Top row: blue pulsing dot + UPPERCASE blue caption **"New order"** (or **"New order · 2 of 4"** when several wait), and a ghost **Later** at the right.
  2. **`#ORD-2026-000685`** (display 22) and the caption **"Assigned 26h ago by {contractor name}"** (or "just now").
  3. **Route panel** (canvas `#F5F5F3`, radius 18): pickup (navy dot) and drop-off (blue dot, with "· +N more stops" when there are several) with their addresses.
  4. **Facts grid (2 × 2):** *Pickup time* (calendar + date, clock + time) · *Truck* (type · plate) · *Trip* (type, plus weight / hours / km when known, e.g. "On Demand · 650 kg · 3 h · 16 km") · *Client*.
  5. A blue info note **"Proof of delivery is required for this order."** (only when POD is required).
  6. Link **View full details ›**.
  7. Pinned buttons: primary **Accept Order**, secondary **Decline**.
- **Actions:**
  - **Accept Order** — success haptic; the order is marked accepted (it stays in Pending, its card now says **View Order** and the "Respond to this order" bar on its details disappears); the popup closes and the next unanswered order pops up after ≈ 0.7 s.
  - **Decline** — opens the **Decline confirm** sheet (`OF-03`): title **"Decline this order?"**, body **"It goes back to {contractor name} to be given to someone else. You won't be able to get it back."**, Destructive **Decline Order**, Secondary **Cancel**. *Cancel* returns to the popup. *Decline Order* (warning haptic) removes the order from the driver's lists (Home and Orders counts drop), closes the popup and the next one pops up.
  - **Later** (or tapping the scrim, or the platform back): closes the popup; the order stays in Pending (card still says **View & Respond**) and does not pop up again this session.
  - **View full details ›** — treated as Later, then opens the order's details.
  - If the order is answered elsewhere while the popup is open (e.g. from details), the popup closes by itself.
- **Re-opening:** the **View & Respond** button on any unanswered card, and the **Respond to this order** bar on its details, open the popup for that order again (removing it from the "Later" list).
- **States:** first popup (`OF-01`) · scrolled to the buttons (`OF-02`) · decline confirm (`OF-03`) · next popup after a decline (`OF-04`) · next popup after an accept (`OF-05`) · re-opened from a card (`OF-06`). After the last answer or "Later" no popup remains.
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/OF-01-new-order-popup.jpg" width="210" alt="OF-01-new-order-popup"><br><sub><b>OF-01</b><br>new order popup</sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-02-popup-scrolled.jpg" width="210" alt="OF-02-popup-scrolled"><br><sub><b>OF-02</b><br>popup scrolled</sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-03-decline-confirm.jpg" width="210" alt="OF-03-decline-confirm"><br><sub><b>OF-03</b><br>decline confirm</sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-04-after-decline-next-popup.jpg" width="210" alt="OF-04-after-decline-next-popup"><br><sub><b>OF-04</b><br>after decline next popup</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OF-05-after-accept-next-popup.jpg" width="210" alt="OF-05-after-accept-next-popup"><br><sub><b>OF-05</b><br>after accept next popup</sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-06-reopened-from-card.jpg" width="210" alt="OF-06-reopened-from-card"><br><sub><b>OF-06</b><br>reopened from card</sub></td></tr></table>

### 9.7 Orders — `OR-01` `OR-02`

- **Layout:** large title **Orders**, subtitle "{n} open order(s)" (Pending + Active); a segmented control **Pending · Active** with counts; a vertical list of trip cards (all of them, not limited to three). Opens on the segment chosen on Home (default Pending).
- **States:** Pending (`OR-01`) · Active (`OR-02`) · **empty:** "No pending orders — Newly assigned orders will appear here." / "No active orders — Trips you've started will appear here." (specified).
- **Tab badge:** the Orders tab shows the Pending count (4.11).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/OR-01-pending-tab.jpg" width="210" alt="OR-01-pending-tab"><br><sub><b>OR-01</b><br>pending tab</sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-02-active-tab.jpg" width="210" alt="OR-02-active-tab"><br><sub><b>OR-02</b><br>active tab</sub></td></tr></table>

### 9.8 Order details — `OD-01`–`OD-09`

- **Layout (pushed screen; tab bar hidden):**
  1. **Map banner** (≈ 36 % of screen height, 230–320 px) with a round white **back button** floating at `top inset + 16`. A **sheet with a grabber** overlaps the map and holds everything else.
  2. **Header row:** status badge + order id; the pickup date/time at the right. **No price.**
  3. **Status stepper** with three steps: **Assigned → In Progress → Completed** (reached steps blue with a check, current ringed).
  4. **ROUTE** with tag chips (**On Demand / Monthly**, **POD required / not required**): pickup, intermediate drop-offs, last drop-off. Arabic addresses render right-to-left in their own block.
  5. **TRIP DETAILS:** Trip type · Truck type · **Truck plate** · (Temperature) · (Weight) · (Duration) · (Distance).
  6. **CONTACTS:** *Client* (name, phone, **call button**) and *Contractor* (name only).
  7. **Trip files & images** (expandable): *Truck's odometer before start*, *Truck's odometer at end*, *Additional images* — each a **File row** (4.16): **Capture** or **Available**.
  8. **Timeline** (expandable): status name + date-time (+ optional note), newest last.
- **Respond bar:** for an order that is Assigned and **not yet answered**, a bottom bar (white fade, pinned above the bottom inset) with the primary button **Respond to this order** → opens the new-order popup (`OD-07`). Once accepted the bar disappears (`OD-08`).
- **Capture:** tapping **Capture** records the file (in a real build: opens the camera and uploads), the row becomes green **Available**, success haptic. Files can be captured in any order and on any status.
- **States:** assigned, awaiting answer — top (`OD-01`) and bottom with the bar (`OD-02`) · tapping the bar opens the popup (`OD-07`) · assigned and accepted, bar gone (`OD-08`) · in progress — top (`OD-04`) · files all empty (`OD-03`) · odometer-before captured (`OD-05`) · odometer-end also captured (`OD-06`) · timeline open (`OD-09`) · not found "Order not found." (specified). *Completed* and *Cancelled* views are not in the prototype (D7).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-01-assigned-awaiting-top.jpg" width="210" alt="OD-01-assigned-awaiting-top"><br><sub><b>OD-01</b><br>assigned awaiting top</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-02-assigned-awaiting-bottom.jpg" width="210" alt="OD-02-assigned-awaiting-bottom"><br><sub><b>OD-02</b><br>assigned awaiting bottom</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-07-respond-bar-opens-popup.jpg" width="210" alt="OD-07-respond-bar-opens-popup"><br><sub><b>OD-07</b><br>respond bar opens popup</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-08-assigned-accepted.jpg" width="210" alt="OD-08-assigned-accepted"><br><sub><b>OD-08</b><br>assigned accepted</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-04-in-progress-top.jpg" width="210" alt="OD-04-in-progress-top"><br><sub><b>OD-04</b><br>in progress top</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-03-files-all-empty.jpg" width="210" alt="OD-03-files-all-empty"><br><sub><b>OD-03</b><br>files all empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-05-files-start-captured.jpg" width="210" alt="OD-05-files-start-captured"><br><sub><b>OD-05</b><br>files start captured</sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-06-files-end-captured.jpg" width="210" alt="OD-06-files-end-captured"><br><sub><b>OD-06</b><br>files end captured</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-09-timeline-open.jpg" width="210" alt="OD-09-timeline-open"><br><sub><b>OD-09</b><br>timeline open</sub></td></tr></table>

### 9.9 Account — `AC-01`–`AC-06`

- **Account (a tab root; the tab bar stays):** title **Account**, subtitle "Your profile and settings". Rows in a white panel: **Profile Settings** ("Your details and password") · **Language** (current language) · **Haptics** switch ("A small tap you can feel for taps, switches and results") · **Help & Support** ("Questions about your account" — no destination, D8) · a red **Log out** row. Footer caption "Tawsil Driver · v1.9" (in the one-app build: the app name and version).
- **Haptics switch:** on by default; off silences every haptic; turning it on fires a selection haptic.
- **Log out:** confirm sheet (**"Log out?"** — "You'll be taken back to the start of the app.", Destructive **Log Out**, Secondary **Cancel**); confirming fires a warning haptic, wipes the account, role, intro flag and the session "Later" list, and returns to the role chooser (0.2.1).
- **Profile Settings (pushed):** header card (initials avatar, name, "Driver", a green **Valid** pill when the licence is valid, email, phone); **Details** — Driver Name (copy) · Phone (copy + message); **License** — License Number · License Expiry Date (copy); **Contractor** — Contractor Name (copy; reference only); buttons **Change Password** and ghost **Refresh Info** (placeholders, D8).
- **Language (pushed):** two radio rows — **English** (United States) and **العربية** (Arabic) — and **Save** (success haptic, returns); **the interface text is not translated** (D9).
- **States:** account (`AC-01`) · haptics off (`AC-02`) · log-out confirm (`AC-03`) · profile (`AC-04`) · language English (`AC-05`) · Arabic selected (`AC-06`).
- Screenshots: <table><tr><td align="center" valign="top" width="25%"><img src="screens/AC-01-account.jpg" width="210" alt="AC-01-account"><br><sub><b>AC-01</b><br>account</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-02-haptics-off.jpg" width="210" alt="AC-02-haptics-off"><br><sub><b>AC-02</b><br>haptics off</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-03-logout-confirm.jpg" width="210" alt="AC-03-logout-confirm"><br><sub><b>AC-03</b><br>logout confirm</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-04-profile.jpg" width="210" alt="AC-04-profile"><br><sub><b>AC-04</b><br>profile</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/AC-05-language-english.jpg" width="210" alt="AC-05-language-english"><br><sub><b>AC-05</b><br>language english</sub></td><td align="center" valign="top" width="25%"><img src="screens/AC-06-language-arabic-selected.jpg" width="210" alt="AC-06-language-arabic-selected"><br><sub><b>AC-06</b><br>language arabic selected</sub></td></tr></table>

---

## 10. Cross-cutting states

| State | Status | Specification |
|---|---|---|
| **Empty lists** | Built (copy in section 9) | Use the empty state component (4.13). |
| **Loading** | Proposed | Lists and details show 3 skeleton trip cards (`#F0F0EE` shimmer 1.2 s); Accept / Decline / Capture show a spinner and are disabled while saving. The prototype never loads. |
| **Error (server)** | Proposed | Accept / Decline failure keeps the popup open with a red line "Couldn't send your answer — try again" and an **error** haptic. Capture failure keeps the row on **Capture** with "Couldn't upload — try again". |
| **Offline** | Proposed | A slim amber bar under the status area: "You're offline — showing what we last loaded". Accept, Decline and Capture queue or are disabled with a clear message. |
| **Order withdrawn** | Proposed | If a contractor takes an order back while the popup is open, close it with a toast-style note "This order was withdrawn". |
| **Push notification for a new order** | Proposed | When the app is closed, a notification "New order #… from {contractor}" opens the app straight into the popup. |
| **Camera permission** | Proposed | Capture asks for the camera; if refused, show "Camera access is off — turn it on in Settings" with a link. |
| **Map unavailable** | Built (fallback) | Pale static street picture (3.5); everything else works. |
| **Reduce Motion / Haptics off** | Built | Section 6.5 and 7.3. |
| **Large text, RTL** | Specified | Section 1.3 and 1.7; Arabic address blocks right-to-left. |

---

## 11. Build phases

Build in this order. Each phase ends with a demo on **three real phones of different sizes** (a small phone, a Pro Max, a foldable if available) and a screenshot comparison against the IDs listed. **Phases 0–2 and the Account / Language screens are shared with the contractor role — build them once** (see the contractor document's phases).

### Phase 0 — Foundations (shared)
Deliver: fonts bundled; colour/shape/spacing tokens (section 3); single-column container and safe-area helpers (section 1); dynamic viewport height; on-device storage wrapper with failure tolerance; the haptics module (section 7) and Haptics setting; motion tokens and the Reduce-Motion switch (section 6); the "Mobile Only" gate keyed to **device type** (1.5).
Done when: a blank screen renders correctly at 320, 390, 440, 344 (fold cover) and 673 (fold open) widths; haptics fire from a test page on Android and iPhone; the gate shows only on a real desktop.

### Phase 1 — Component library (shared)
Deliver: everything in section 4 in a gallery screen.
Done when: every variant and every state (pressed, disabled, focused, error) is reachable and honours Reduce Motion.

### Phase 2 — Shell, role chooser and navigation (shared)
Deliver: the start-up decision (0.2.1), the **role chooser A02** with both roles enabled, the role-scoped navigation root, the transition kinds (5.3), scroll restore, the three-tab bar for the driver role.
Done when: a fresh install shows `A02`; picking Driver reaches the driver intro; tab switches are instant; push/pop match 6.3.

### Phase 3 — Driver onboarding
Deliver: intro (9.3) with once-per-role logic and reset on Log out; the six-step signup (9.4) including the licence-expiry rule and uploads.
Done when: `A03`–`A05`, `SU-01`–`SU-19` match, Back from step 1 returns to the chooser, Log out resets the intro.

### Phase 4 — Orders and Home
Deliver: trip card and stage table, Home (hero, stat tiles, sections, empty states), Orders tab with badge and segments.
Done when: `HM-01`–`HM-04`, `OR-01`–`OR-02` match; ordering rules in 9.5 hold.

### Phase 5 — The new-order popup
Deliver: the popup, the queue (one at a time, oldest first, ≈ 0.7 s pause), Accept / Decline confirm / Later / View full details, the session "Later" list, re-open from cards and from the details bar.
Done when: `OF-01`–`OF-06` match and every path in 9.6 behaves as written.

### Phase 6 — Order details and trip files
Deliver: 9.8 in every state: map banner, stepper, route, details, contacts with call, expandable Trip files with Capture, Timeline, respond bar.
Done when: `OD-01`–`OD-09` match.

### Phase 7 — Account (shared structure)
Deliver: Account, Profile Settings with copy / message fields, Language, Haptics switch, Log out with full reset.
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
- [ ] On-screen keyboard open: the focused field and the primary button stay visible on every input screen (signup steps).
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
- [ ] A newly assigned order pops up by itself one at a time, oldest first; Later keeps it in Pending without popping again this session; Accept and Decline each bring the next one up after a short pause.
- [ ] Decline always asks first; after confirming, the order disappears from Pending and Home counts drop.
- [ ] The Orders tab badge shows the number of Pending orders and hides while that tab is open.
- [ ] Capturing a file turns its "Capture" button into a green "Available" tick.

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
2. **D2 — Switching roles on one phone:** the prototype's only way is Log out (which resets everything). Recommended: keep it.
3. **D3 — The contractor ⇄ driver link is only text in the prototype** (the driver types a contractor's name; nothing a contractor dispatches ever reaches a driver). The unified app needs a real relationship, and the popup must be fed by real dispatches.
4. **D4 — Store name and icon** for the single app are not defined.
5. **D5 — Decline has no effect on the contractor side** in the prototype (the order just disappears from the driver's list). Define what happens to a declined order (back to the contractor's Needs Dispatch, with a reason?).
6. **D6 — Starting and finishing a trip.** There is no "Start trip" / "Complete trip" action: In Progress orders exist only in sample data, so the status stepper never advances. Recommended: **Start Trip** (requires the odometer-before photo) and **Complete Trip** (requires the odometer-end photo, and POD when required) on order details, each with a success haptic.
7. **D7 — History / finished trips** (Completed, Cancelled) have no screen and no sample data; status badges for them exist. Decide whether drivers get a History.
8. **D8 — Placeholders:** Help & Support, Change Password, Refresh Info have no behaviour.
9. **D9 — Language:** Arabic can be selected and saved but nothing is translated. Plan a full Arabic (right-to-left) translation.
10. **D10 — The popup's "Later" list** is held for the current session only: after a relaunch every unanswered order pops up again. Confirm that is intended.
11. **D11 — Real maps and data:** sample data and a static map fallback only. Replace gradually; keep the visuals identical.
12. **D12 — Licence "Valid" pill** is worked out once, at signup (expiry on or after today), and never re-checked. Decide whether it should follow the expiry date live (and what the app does when a licence expires).

---

## 14. Screenshot index (all 84 files)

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
| `HM-01` | `screens/HM-01-after-answers.jpg` | section 9 |
| `HM-02` | `screens/HM-02-bottom.jpg` | section 9 |
| `HM-03` | `screens/HM-03-home-popups-later.jpg` | section 9 |
| `HM-04` | `screens/HM-04-pending-and-active.jpg` | section 9 |
| `OD-01` | `screens/OD-01-assigned-awaiting-top.jpg` | section 9 |
| `OD-02` | `screens/OD-02-assigned-awaiting-bottom.jpg` | section 9 |
| `OD-03` | `screens/OD-03-files-all-empty.jpg` | section 9 |
| `OD-04` | `screens/OD-04-in-progress-top.jpg` | section 9 |
| `OD-05` | `screens/OD-05-files-start-captured.jpg` | section 9 |
| `OD-06` | `screens/OD-06-files-end-captured.jpg` | section 9 |
| `OD-07` | `screens/OD-07-respond-bar-opens-popup.jpg` | section 9 |
| `OD-08` | `screens/OD-08-assigned-accepted.jpg` | section 9 |
| `OD-09` | `screens/OD-09-timeline-open.jpg` | section 9 |
| `OF-01` | `screens/OF-01-new-order-popup.jpg` | section 9 |
| `OF-02` | `screens/OF-02-popup-scrolled.jpg` | section 9 |
| `OF-03` | `screens/OF-03-decline-confirm.jpg` | section 9 |
| `OF-04` | `screens/OF-04-after-decline-next-popup.jpg` | section 9 |
| `OF-05` | `screens/OF-05-after-accept-next-popup.jpg` | section 9 |
| `OF-06` | `screens/OF-06-reopened-from-card.jpg` | section 9 |
| `OR-01` | `screens/OR-01-pending-tab.jpg` | section 9 |
| `OR-02` | `screens/OR-02-active-tab.jpg` | section 9 |
| `RS-320x568-small-phone-1-home` | `screens/RS-320x568-small-phone-1-home.jpg` | section 1.6 |
| `RS-320x568-small-phone-2-orders` | `screens/RS-320x568-small-phone-2-orders.jpg` | section 1.6 |
| `RS-320x568-small-phone-3-order` | `screens/RS-320x568-small-phone-3-order.jpg` | section 1.6 |
| `RS-320x568-small-phone-4-new-order-popup` | `screens/RS-320x568-small-phone-4-new-order-popup.jpg` | section 1.6 |
| `RS-344x882-fold-cover-1-home` | `screens/RS-344x882-fold-cover-1-home.jpg` | section 1.6 |
| `RS-344x882-fold-cover-2-orders` | `screens/RS-344x882-fold-cover-2-orders.jpg` | section 1.6 |
| `RS-344x882-fold-cover-3-order` | `screens/RS-344x882-fold-cover-3-order.jpg` | section 1.6 |
| `RS-344x882-fold-cover-4-new-order-popup` | `screens/RS-344x882-fold-cover-4-new-order-popup.jpg` | section 1.6 |
| `RS-360x640-compact-android-1-home` | `screens/RS-360x640-compact-android-1-home.jpg` | section 1.6 |
| `RS-360x640-compact-android-2-orders` | `screens/RS-360x640-compact-android-2-orders.jpg` | section 1.6 |
| `RS-360x640-compact-android-3-order` | `screens/RS-360x640-compact-android-3-order.jpg` | section 1.6 |
| `RS-360x640-compact-android-4-new-order-popup` | `screens/RS-360x640-compact-android-4-new-order-popup.jpg` | section 1.6 |
| `RS-375x667-iphone-se-1-home` | `screens/RS-375x667-iphone-se-1-home.jpg` | section 1.6 |
| `RS-375x667-iphone-se-2-orders` | `screens/RS-375x667-iphone-se-2-orders.jpg` | section 1.6 |
| `RS-375x667-iphone-se-3-order` | `screens/RS-375x667-iphone-se-3-order.jpg` | section 1.6 |
| `RS-375x667-iphone-se-4-new-order-popup` | `screens/RS-375x667-iphone-se-4-new-order-popup.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-1-home` | `screens/RS-390x844-iphone-standard-1-home.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-2-orders` | `screens/RS-390x844-iphone-standard-2-orders.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-3-order` | `screens/RS-390x844-iphone-standard-3-order.jpg` | section 1.6 |
| `RS-390x844-iphone-standard-4-new-order-popup` | `screens/RS-390x844-iphone-standard-4-new-order-popup.jpg` | section 1.6 |
| `RS-412x915-large-android-1-home` | `screens/RS-412x915-large-android-1-home.jpg` | section 1.6 |
| `RS-412x915-large-android-2-orders` | `screens/RS-412x915-large-android-2-orders.jpg` | section 1.6 |
| `RS-412x915-large-android-3-order` | `screens/RS-412x915-large-android-3-order.jpg` | section 1.6 |
| `RS-412x915-large-android-4-new-order-popup` | `screens/RS-412x915-large-android-4-new-order-popup.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-1-home` | `screens/RS-430x932-iphone-pro-max-1-home.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-2-orders` | `screens/RS-430x932-iphone-pro-max-2-orders.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-3-order` | `screens/RS-430x932-iphone-pro-max-3-order.jpg` | section 1.6 |
| `RS-430x932-iphone-pro-max-4-new-order-popup` | `screens/RS-430x932-iphone-pro-max-4-new-order-popup.jpg` | section 1.6 |
| `RS-673x841-fold-open-1-home` | `screens/RS-673x841-fold-open-1-home.jpg` | section 1.6 |
| `RS-673x841-fold-open-2-orders` | `screens/RS-673x841-fold-open-2-orders.jpg` | section 1.6 |
| `RS-673x841-fold-open-3-order` | `screens/RS-673x841-fold-open-3-order.jpg` | section 1.6 |
| `RS-673x841-fold-open-4-new-order-popup` | `screens/RS-673x841-fold-open-4-new-order-popup.jpg` | section 1.6 |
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
| `SU-10` | `screens/SU-10-license-empty.jpg` | section 9 |
| `SU-11` | `screens/SU-11-license-expired-error.jpg` | section 9 |
| `SU-12` | `screens/SU-12-license-filled.jpg` | section 9 |
| `SU-13` | `screens/SU-13-docs-empty.jpg` | section 9 |
| `SU-14` | `screens/SU-14-docs-wrong-type-error.jpg` | section 9 |
| `SU-15` | `screens/SU-15-docs-uploading.jpg` | section 9 |
| `SU-16` | `screens/SU-16-docs-one-uploaded.jpg` | section 9 |
| `SU-17` | `screens/SU-17-docs-all-uploaded.jpg` | section 9 |
| `SU-18` | `screens/SU-18-review.jpg` | section 9 |
| `SU-19` | `screens/SU-19-after-signup-first-popup.jpg` | section 9 |
