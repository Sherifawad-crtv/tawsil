# Tawsil Client App — Complete Build Specification

**Audience:** an AI coding agent (for example Claude Code) working for a different person, in any language or framework, who has never seen the original code.
**Purpose:** rebuild the **Tawsil client mobile app** exactly as designed: every screen, every state, every flow, every motion and haptic.
**This document is deliberately stack-neutral.** It describes what the user sees and what happens. It names no framework, library, language or file. Choose the stack yourself.

---

## 0. READ THIS FIRST — what you are building

### 0.1 This is a mobile-only app

> **Tawsil Client is a phone app. It is not a website, not a desktop app, not a tablet app.**
> It must work and look right on **every phone size that exists**: small phones, standard phones, large phones, "Pro Max" / "Ultra" / "Plus" sized phones, and **foldables** (cover screen *and* unfolded inner screen).
> There is no desktop layout. There is no tablet layout. Do not design one.

Everything below is written for a single portrait column that stretches to fit the phone it is on. Section 1 turns that sentence into precise, testable rules. **Read section 1 before writing any layout code.**

### 0.2 How to use this document

1. Read sections 0–8 once, fully. They are the foundations (platform rules, tokens, components, navigation, motion, haptics, data).
2. Build in the order of the **phases in section 11**. Each phase lists what to build, which screenshots to match and when it is "done".
3. For each screen, section 9 gives the purpose, layout, behaviour, **every state**, validation, copy and screenshots. Screenshots are in `screens/` next to this file and are referenced by ID (for example `K08`).
4. Section 10 lists **cross-cutting states** (loading, empty, error, offline, permission) and marks which exist in the prototype and which are specified here for you to build.
5. Section 12 is the QA checklist. Run it on real devices.

### 0.3 About the screenshots

- Every screenshot was taken from a working prototype running in a phone-shaped viewport (**440 × 956 logical pixels at 2× density**, with a simulated 62 px top safe area and 34 px bottom safe area). Section 1.6 has the same screens at other sizes.
- Screenshots are **the visual source of truth**. Where this text and a screenshot disagree on spacing, colour or proportion, the screenshot wins; where they disagree on *behaviour*, the text wins.
- Three screenshots are **mock-ups of states the prototype never shows** because its data is fixed (no active trip, no recent trips, empty Activity list). They are produced by removing the data from a real screenshot's layout and are marked **[specified state — mock-up]** wherever they appear.
- The prototype uses **sample data and no server**. Every price, driver, trip and code in this document is sample data (section 8). Your build can keep the sample data or connect real services; the behaviour described here must not change.

### 0.4 Status words used in this document

| Word | Meaning |
|---|---|
| **Built** | Exists in the prototype and has a screenshot. Reproduce exactly. |
| **Specified** | The prototype does not show it, but the design intent is clear. This document defines it. Build it. |
| **Proposed** | A reasonable state the prototype lacks entirely (offline, server error…). Defined in section 10 so the app is robust. Build it, in the same visual language. |
| **Decision needed** | The prototype is ambiguous or inconsistent. A recommendation is given; confirm with the product owner if you can. |

---

## 1. Platform rules — mobile only, every phone, every fold

### 1.1 Who the users are on what devices

Drivers book trucks from their phone while on the move. Expect: one-handed use, bright sun, poor networks, notched/punch-hole screens, display cutouts, gesture-navigation bars, on-screen keyboards, large font settings, and foldables used both closed and open.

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

**Do not hard-code any one size.** Every measurement in this document that is in pixels is a *design value at the baseline*; layouts must flex from 320 up to about 768 wide.

### 1.3 Safe areas and system UI

- Respect **all four safe-area insets** (top for the notch / Dynamic Island / status bar, bottom for the home indicator or gesture bar, left/right for landscape cutouts and fold hinges).
- Map and background art run **edge to edge** under the status bar and home indicator. Controls and text never sit inside an inset.
- Fixed controls (the tab bar, primary buttons pinned to the bottom, floating back buttons) are positioned **relative to the insets**: bottom controls sit at `bottom inset + a small margin`, with a minimum margin so they never touch the screen edge on phones that report a zero inset.
- Back buttons that float over a map sit at `top inset + 16 px` from the top and `16 px` from the left.
- Use the **dynamic viewport height** (the height that excludes or includes browser/system bars as they appear and disappear), never a fixed screen height, so sheets and full-screen layers do not jump or get hidden behind browser chrome.
- Support the system **text-size / font-scale** setting up to at least 130 % without clipping primary buttons or overlapping labels (long labels wrap; icons keep their size).

### 1.4 The single-column rule (this is what makes foldables work)

- The whole app is **one column**.
- Content width = **min(viewport width, 512 px)**, centred horizontally, with **16 px** side padding inside that column.
- Full-bleed layers (maps, backdrops, the home screen's map, sheet backgrounds) still span the **entire** screen width. Only the content *inside* them is limited to 512 px.
- On a wide screen (an unfolded foldable, up to ≈ 768 px), the content column stays 512 px wide and centred; the map fills the sides. See screenshot `R-673x841-fold-open-*` in section 1.6.
- Bottom sheets and modal sheets are also limited to 512 px and centred, while their dimmed backdrop spans the full width.
- Never use multi-column layouts, side navigation, or hover-only controls.

### 1.5 Orientation

- **Primary: portrait.** All screenshots are portrait.
- **Known problem in the prototype (Decision needed):** the prototype decides "is this a phone?" using **width alone** (anything wider than 767 px is treated as a desktop and shown a full-screen "Mobile Only Experience" message — screenshot `A01`). That wrongly blocks **phones held in landscape** (844 × 390, 932 × 430 — see `R-844x390-landscape-phone-gate`, `R-932x430-landscape-pro-max-gate`) and wide unfolded foldables.
- **Required behaviour for your build:** decide "phone vs desktop" by **device type** (touch as the primary input / coarse pointer / the platform's own signal), **not by width**. Then pick one of:
  - **(Recommended)** lock the app to portrait on phones; or
  - allow landscape and keep the single 512 px column, centred, with maps full-bleed, and make every bottom sheet leave at least 48 px of map visible above it.
- Only show the "Mobile Only Experience" screen on a genuine desktop/laptop (precise pointer, no touch). Copy: *"Mobile Only Experience — Tawsil is built for mobile. Please open this page on your phone to continue."* (screenshot `A01`).

### 1.6 Responsive reference screenshots

Home (sheet resting), Booking step 1, and Order details were captured at each class. Match their *behaviour* (content reflows, nothing clips); small differences in spacing are expected.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-320x568-small-phone-1-home.jpg" width="210" alt="R-320x568-small-phone-1-home"><br><sub><b>R-320x568-small-phone-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-320x568-small-phone-2-booking.jpg" width="210" alt="R-320x568-small-phone-2-booking"><br><sub><b>R-320x568-small-phone-2-booking</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-320x568-small-phone-3-order.jpg" width="210" alt="R-320x568-small-phone-3-order"><br><sub><b>R-320x568-small-phone-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-360x640-compact-android-1-home.jpg" width="210" alt="R-360x640-compact-android-1-home"><br><sub><b>R-360x640-compact-android-1-home</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-360x640-compact-android-2-booking.jpg" width="210" alt="R-360x640-compact-android-2-booking"><br><sub><b>R-360x640-compact-android-2-booking</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-360x640-compact-android-3-order.jpg" width="210" alt="R-360x640-compact-android-3-order"><br><sub><b>R-360x640-compact-android-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-375x667-iphone-se-1-home.jpg" width="210" alt="R-375x667-iphone-se-1-home"><br><sub><b>R-375x667-iphone-se-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-375x667-iphone-se-2-booking.jpg" width="210" alt="R-375x667-iphone-se-2-booking"><br><sub><b>R-375x667-iphone-se-2-booking</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-375x667-iphone-se-3-order.jpg" width="210" alt="R-375x667-iphone-se-3-order"><br><sub><b>R-375x667-iphone-se-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-390x844-iphone-standard-1-home.jpg" width="210" alt="R-390x844-iphone-standard-1-home"><br><sub><b>R-390x844-iphone-standard-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-390x844-iphone-standard-2-booking.jpg" width="210" alt="R-390x844-iphone-standard-2-booking"><br><sub><b>R-390x844-iphone-standard-2-booking</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-390x844-iphone-standard-3-order.jpg" width="210" alt="R-390x844-iphone-standard-3-order"><br><sub><b>R-390x844-iphone-standard-3-order</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-412x915-large-android-1-home.jpg" width="210" alt="R-412x915-large-android-1-home"><br><sub><b>R-412x915-large-android-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-412x915-large-android-2-booking.jpg" width="210" alt="R-412x915-large-android-2-booking"><br><sub><b>R-412x915-large-android-2-booking</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-412x915-large-android-3-order.jpg" width="210" alt="R-412x915-large-android-3-order"><br><sub><b>R-412x915-large-android-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-430x932-iphone-pro-max-1-home.jpg" width="210" alt="R-430x932-iphone-pro-max-1-home"><br><sub><b>R-430x932-iphone-pro-max-1-home</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-430x932-iphone-pro-max-2-booking.jpg" width="210" alt="R-430x932-iphone-pro-max-2-booking"><br><sub><b>R-430x932-iphone-pro-max-2-booking</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-430x932-iphone-pro-max-3-order.jpg" width="210" alt="R-430x932-iphone-pro-max-3-order"><br><sub><b>R-430x932-iphone-pro-max-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-344x882-fold-cover-1-home.jpg" width="210" alt="R-344x882-fold-cover-1-home"><br><sub><b>R-344x882-fold-cover-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-344x882-fold-cover-2-booking.jpg" width="210" alt="R-344x882-fold-cover-2-booking"><br><sub><b>R-344x882-fold-cover-2-booking</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-344x882-fold-cover-3-order.jpg" width="210" alt="R-344x882-fold-cover-3-order"><br><sub><b>R-344x882-fold-cover-3-order</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-673x841-fold-open-1-home.jpg" width="210" alt="R-673x841-fold-open-1-home"><br><sub><b>R-673x841-fold-open-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-673x841-fold-open-2-booking.jpg" width="210" alt="R-673x841-fold-open-2-booking"><br><sub><b>R-673x841-fold-open-2-booking</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-673x841-fold-open-3-order.jpg" width="210" alt="R-673x841-fold-open-3-order"><br><sub><b>R-673x841-fold-open-3-order</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/R-844x390-landscape-phone-gate.jpg" width="210" alt="R-844x390-landscape-phone-gate"><br><sub><b>R-844x390-landscape-phone-gate</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/R-932x430-landscape-pro-max-gate.jpg" width="210" alt="R-932x430-landscape-pro-max-gate"><br><sub><b>R-932x430-landscape-pro-max-gate</b></sub></td></tr></table>

### 1.7 Responsive rules per component family

| Element | Rule |
|---|---|
| Page title | Large title (28 px baseline) may wrap to two lines on 320 px; never truncate. |
| Greeting on Home | "Good evening, Ahmed" wraps to two lines on narrow screens (see `R-320x568-small-phone-1-home`); the layout below shifts down, nothing overlaps. |
| Primary buttons | Always full column width, minimum height 52 px, label centred; wrap to two lines rather than clip. |
| Chips / segmented controls | Equal-width segments; labels may reduce to 12 px on 320 px but never wrap mid-word. |
| Horizontal carousels (vehicle tiles, month chips, quick-select chips) | Tile width fixed (164 px for vehicles); the next tile **peeks** by ~24 px to signal scrolling; scroll-snap to tile starts. |
| Cards in lists | Full column width; internal two-column rows (label left, value right) wrap the label under the value below 340 px. |
| Truncation | Single-line truncation with an ellipsis is allowed only for secondary text (addresses in lists, trip routes in Recent Trips). Names, prices, statuses never truncate. |
| Tap targets | ≥ 44 × 44 px (icon buttons are 40–44 px squares with a larger hit area). |
| Keyboard | When the on-screen keyboard opens, the focused field and its primary button stay visible: sheets containing inputs lift by the keyboard height; the page scrolls the field into view. |
| Maps | Full-bleed. Any overlay (sheet, back button) leaves the map's focal area visible: when framing a route, add padding equal to the overlay height so pins are never hidden under a sheet. |

---

## 2. Product summary

**Tawsil** is a truck-booking marketplace for the region. A client books a vehicle for a delivery; nearby drivers send price offers; the client picks one; the trip is tracked until delivery.

### 2.1 Who uses the client app

| Account | How they arrive | What differs |
|---|---|---|
| **Individual** | Signs up with a phone number, a 6-digit code and a name. | 3-step booking (no cargo weight or truck configuration). Greeted by first name. Asked once for an email address right before their first booking. |
| **Business** | Signs up with business name, phone, contact person, email, tax number, registration number, optional PDF certificates. | 4-step booking (adds Vehicle configuration and Cargo weight). Greeted without a name. Profile shows "Business account · contact". |
| **Guest** | Taps "Continue as Guest" on the first screen. | Full app access. Must create an account at the moment they confirm a booking ("One last step"). Profile tab offers "Create Account" / "Exit guest mode". |

### 2.2 The core promise (used throughout the copy)

- Book a truck in minutes (on-demand now, scheduled later, or rental by the day / month).
- Choose the offer you like (set a fare, drivers bid, you pick).
- Follow every trip (map, status, receipts in Activity).

### 2.3 The four tabs

**Home · Activity · Insights · Profile.** Plus two full-screen flows opened from them: **Booking** (rises as a sheet) and **Order details** (pushes in).

---

## 3. Design language

### 3.1 Brand and mood

Calm, light, confident. Off-white canvas, navy text, one vivid blue for action and progress. Heavy display type for headings and numbers, a monospaced face for small captions (it gives the "logistics paperwork" feel). Rounded everything. Generous but not wasteful space. **Consistent bright styling across every screen — no dark mode screens** (the only dark surfaces are the "Mobile Only" gate, the selected tab pill, price cards and primary-dark buttons).

### 3.2 Colour

| Token | Value | Use |
|---|---|---|
| Canvas | `#F5F5F3` | Page background, sheet background |
| Card | `#FFFFFF` | Cards, inputs, list rows |
| Navy (ink) | `#040033` | Main text, dark buttons, selected tab pill, first-stop dot |
| Blue (action) | `#1253FA` | Primary buttons, links, selected states, progress, last-stop marker |
| Blue tint | `rgba(18,83,250,0.08)` | Icon tiles, soft badges, info notes |
| Border | `#E8E8E5` | Card outlines, dividers, input outlines |
| Divider soft | `#F0F0EE` | Row dividers inside cards, neutral tiles |
| Muted text | `#626A76` | Captions, secondary text (min contrast 4.5:1 on white) |
| Muted text (alt) | `#6B7280` | Inactive labels |
| Disabled fill | `#D8D9D4` | Disabled primary button, empty OTP borders, switch off-track |
| Success | `#059669` (text) on `rgba(5,150,105,0.08)` | "Completed" badges |
| Danger | `#DC2626` | Destructive buttons, errors, overload |
| Danger tint | `rgba(220,38,38,0.1)` | Error icon tiles |
| Warning amber | `#B45309` | Unread badges, drifting temperature |
| Map land / water | `#F5F5F3` / `#DCE6F2` | Map styling (quiet: no business or transit icons, no place names on the home map) |
| Scrim | `rgba(4,0,51,0.4–0.55)` + 6–8 px background blur | Behind sheets and modals |

Status colours: In transit = blue on blue tint; Completed = green on green tint; Cancelled = grey on grey tint.

### 3.3 Typography

Three families (all free, all should be bundled with the app):

| Role | Family | Weights | Use |
|---|---|---|---|
| Display | **Archivo Black** | 400 | Page titles (28 px), card titles (13–19 px), prices, numbers, button labels |
| Body | **Archivo** | 500 / 600 / 700 | Row titles (13–15 px), tab labels, links, names |
| Caption | **Courier Prime** | 400 | Subtitles (12–13 px), helper text, UPPERCASE section labels (10–11 px, letter-spacing 0.06–0.08 em), values in lists |

Scale (baseline): Large title 28 / 1.15 · Screen title 30 on Welcome · Section title 19 · Card title 13–16 · Body 13–15 · Caption 10–13 · Button 14–15 (display face).

### 3.4 Shape, spacing, elevation

- **Radii:** buttons and inputs 16 px; list cards 18–22 px; large panels 26 px; sheets 24–28 px (top corners only); chips and pills fully round; icon tiles 12–16 px.
- **Spacing rhythm:** 4 · 8 · 12 · 16 · 24. Page side padding 16 px. Space between stacked cards 12–16 px. Section gaps 24 px.
- **Elevation:** almost flat. Cards sit on the canvas with no shadow. Floating things (tab bar, floating back button, toasts, the Home sheet) have a soft shadow `0 6–8 px 22–32 px rgba(4,0,51,0.10–0.14)`.
- **Icons:** a rounded outline icon set (Material Symbols Rounded style). Outline when inactive, filled/bold when selected. Icon sizes 12–26 px; 22 px in the tab bar.
- **Illustrations:** isometric 3D vehicle renders (Pickup, Trailer, Van, Jumbo), onboarding illustrations (truck, gavel, route), account-type illustrations (building, person). These are supplied assets; **do not redraw them**.

### 3.5 Map treatment

- The **home map** and **booking map** are quiet street maps: pale land, light-blue water, no business or transit icons; the home map also has **no labels** and **no markers**.
- Trip maps (Order details, Trip details, Bidding) draw: a white 9 px route line with a blue 5 px line on top; **start** = round navy dot with white ring; **end** = rounded-square blue block; intermediate stops = small white ring; **vehicle** = blue dot with a soft translucent circle. Numbered pins (1, 2…) on Order details.
- If the map service is unavailable, a **static street-map picture** (pale blocks and roads) is shown instead and everything else keeps working (section 10).

---

## 4. Component library

Build these once; every screen uses them. Names are descriptive only.

### 4.1 Buttons

| Variant | Look | When |
|---|---|---|
| **Primary** | Blue `#1253FA` fill, white display-face label (15 px), height ≈ 52–56, radius 16, full width. Disabled: `#D8D9D4` fill, white label, not tappable. | The one main action per screen/step |
| **Primary dark** | Navy fill, white label | Secondary-emphasis actions on cards (Reorder), "Accept" on non-cheapest offers |
| **Destructive** | Red `#DC2626` fill, white label | Confirm of removals / cancellations |
| **Secondary** | `#F5F5F3` or white fill with border, navy label | Cancel / Keep |
| **Ghost** | No fill, small body-face label (13 px, 600), muted or blue | "Skip", "Send again", "Continue as Guest", "Exit guest mode" |
| **Icon button** | 40–44 px rounded-square white tile, navy icon | Back, close, call, message, overflow |

Press feedback on every tappable surface: scale to ≈ 0.97 (cards 0.99) with a short spring (section 6). Disabled buttons do not animate.

### 4.2 Text field

Label above in caption style (UPPERCASE, 10 px, tracked), field below: white fill, 1.5 px border `#E8E8E5`, radius 16, height ≈ 52, 15 px text. **Focus:** border and soft ring turn blue. **Error:** helper text below in danger red (12 px caption face); border turns red. Placeholder text is muted. Fields use the right keyboard (phone, email, numeric, text) and auto-focus the first field of a step.

### 4.3 One-time-code input

Six separate square boxes (≈ 44 × 52, radius 12). Empty = white with light border; filled = white with blue border and bold digit; the active box has a thicker blue border. Typing advances; backspace goes back; pasting six digits fills all. Boxes are individually labelled for accessibility ("Digit 1 of 6").

### 4.4 Segmented control (pill tabs)

Track `#E8E8E5` (or `#F0F0EE`) radius 16 with 4 px padding; equal-width options; **one white pill slides to the selected option** (spring, section 6) instead of jumping. Selected label bold navy; others medium muted. Optional **count chip** (20 × 20, radius 8) at the right of the label. Fires a selection haptic when the selection changes.

### 4.5 Switch (iOS style)

51 × 31 pill; off-track `#D8D9D4`, on-track `#1253FA`; 27 px white knob with a soft shadow that springs across. The row it lives in has an icon tile (36 px), a title, and a one-line caption. Fires a selection haptic.

### 4.6 Cards and list rows

White card, radius 18–22, padding 16–20, no shadow. List rows inside cards are separated by 1 px `#F0F0EE` lines. Tappable cards press-scale slightly and show a chevron at the right.

### 4.7 Badges and chips

Pill, caption face 10 px UPPERCASE, tracked 0.05 em, padding 4 × 10. Variants: status (blue / green / grey), id chip (`#F0F0EE` fill, navy display face), "RECOMMENDED" (blue tint), "BEST" (blue fill, white), "FINAL AT DELIVERY" (red text on navy).

### 4.8 Map-hint tile

Small 44 × 44 rounded square showing a **hint of streets** (pale blocks, white roads, rotated differently per row) tinted blue (completed) or grey (cancelled), with a white 24 px disc in the middle holding a blue check or grey cross. Used in Recent Trips.

### 4.9 Bottom sheet (modal)

Slides up from the bottom, top corners 24–28 px, canvas background, 40 × 5 grabber at the top (`#D8D9D4`), content padded 20 px, bottom padding = bottom inset + 16 (minimum 32). Backdrop = scrim with blur; tapping the backdrop dismisses (same as Cancel). Enter: rise with spring (420 ms). Exit: drop faster (240 ms). Under Reduce Motion: fade only (160 ms).

### 4.10 Confirm sheet (destructive confirmation)

Bottom sheet, centred text: **title** (display 17 px), **body** (caption 12.5 px, muted, up to 3 lines), then a **Destructive** button (the confirm label) and a **Secondary** "Cancel" button (or a custom cancel label, e.g. "Keep Bidding"). Confirming fires a *warning* haptic. Used for: Sign out, Exit guest mode, Cancel bidding. (Screens `P04`, `P09`, `K20`.)

### 4.11 Toast

Dark navy pill centred above the bottom inset (+24 px), blue check icon + white 12.5 px text, rises 12 px while fading in, stays ≈ 2.4 s, fades out. One at a time. (Seen in `O08`, `O14`.)

### 4.12 Floating tab bar

A capsule floating 12 px above the bottom inset: translucent white (75 %) with a 24 px background blur and a thin white border; four items. **A single navy pill slides between slots** to the selected tab (380 ms, soft deceleration, no overshoot); the selected tab shows icon + label, others icon only (44 × 44). A page-colour gradient (120 px) fades content under the bar. Icons: Home, Receipt (Activity), Bar-chart (Insights), Person (Profile); selected = filled variant. The bar is **hidden on Booking and Order details**. Selecting a different tab fires a selection haptic. Tab switching itself is instant (no slide of the page).

### 4.13 Step indicator (signup)

Row of 3–4 short bars (the completed and current ones blue), with "n / N" at the right; a Back control at the top-left.

### 4.14 Empty state

Centred 64 px rounded-square `#F0F0EE` tile with a light-grey inbox icon, title (body 15 px, 600, navy), one caption line (12 px, muted). (Seen in `T04` and `H06`.)

### 4.15 Sliding progress / gauge

Horizontal progress: 8 px track `#F0F0EE`, fill gradient navy → blue, rounded, width animates 1 s ease. Circular gauge/ring (completion rate, cargo weight): animates its stroke from empty to value.

---

## 5. App map and navigation

### 5.1 Start-up decision (runs every launch)

```
Is this a desktop (not a phone)?  → show the "Mobile Only" screen (A01) and stop.
Is there a signed-in account, or is the guest flag set?  → go to the app (Home).
Otherwise → onboarding:
    Welcome (A02)
      ├─ I'm a Business ──────┐
      ├─ I'm an Individual ───┤  (first launch only: Intro walkthrough A03–A05 first)
      └─ Continue as Guest ───┘
    then: Business signup (C01–C10) | Individual signup (B01–B08) | straight into the app (guest)
```

- The **Intro walkthrough** (3 steps) shows **once per device**. It is skipped on later launches. **Signing out, exiting guest mode or removing the account resets it**, so the next person to use the device sees it again. Order is always **Welcome → Intro → signup/guest**; the intro never replaces the Welcome screen.
- The signup flows write the account; the moment an account exists the app switches to Home — there is no "done" screen.

### 5.2 Main structure

```
Tabs (one view, instant switching):  Home · Activity · Insights · Profile
   Home ──Where to? / Later / Rental / vehicle tile──► Booking  (rises as a sheet, covers tabs)
   Home ──Active trip card───────────────────────────► Order details (pushes in from the right)
   Activity ──trip card──────────────────────────────► Trip details (full-screen layer, with Receipt sheet)
   Profile ──Sign Out / Exit guest / Add email / Create Account──► sheets and overlays
Booking:  Step 1 → Step 2 → (Step 3 business) → Review → Bidding → Confirmation → Done → Home
```

### 5.3 Transition kinds (each has a motion spec in section 6)

| From → to | Kind |
|---|---|
| Tab ↔ tab | **None** (instant) |
| Home → Booking | **Modal rise** |
| Booking → Home (back / done) | **Modal drop** |
| Home → Order details | **Push** (from the right) |
| Order details → Home | **Pop** (to the right) |
| Any sheet opening / closing | **Sheet rise / drop** |

### 5.4 Back behaviour

- Booking: Back goes to the previous step; on step 1 it closes the booking (returning to Home). Nothing is saved when leaving.
- Bidding: Back in *setup* closes bidding; Back while *searching* opens the "Cancel bidding?" confirm.
- Order details / Trip details: back arrow at top-left.
- Signup: Back goes to the previous step; on step 1 returns to Welcome.
- The platform back gesture/button must map to the same behaviours.

---

## 6. Motion specification

Follows Apple's Human Interface Guidelines for motion: **purposeful, brief, precise; follows the gesture; optional; never on things people do constantly.**

### 6.1 Principles

1. Motion explains where something came from and where it goes (slid in from the right → leaves to the right; rose from the bottom → drops to the bottom).
2. Keep it short: 160–420 ms.
3. **Tab switches are instant.** (People do them all day.)
4. Motion can always be cancelled: a gesture-driven movement stops when the finger stops.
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
| Switch knob | 420 ms spring |
| Home sheet settle | 380 ms ease-out |

**Curves:** *Ease-out* = cubic-bezier(0.32, 0.72, 0, 1) (fast start, long soft landing — the iOS push/sheet curve). *Ease-in* = cubic-bezier(0.4, 0, 1, 1)-like (accelerates away). **Spring** = a damped spring with a **0.5 s period** and **damping ratio 0.72** (a small overshoot of ≈ 3 %); a bouncier variant uses **0.55** (used for the final map-pin morph in the intro).

### 6.3 Navigation transitions

- **Push (Home → Order details):** the new screen slides in from the right edge (100 % → 0) over 380 ms with ease-out, casting a soft left-edge shadow; the screen underneath shifts left by **28 %** and darkens slightly (shade 0 → ~0.12). Order details starts scrolled to the top.
- **Pop:** reverse. The leaving screen slides out to the right; the revealed screen is dimmed and comes to full brightness. The previous scroll position of the revealed screen is restored.
- **Modal rise (Home → Booking):** the booking screen rises from the bottom (100 % → 0 vertical) over 420 ms with the spring; the home screen stays put underneath.
- **Modal drop:** drops down over 240 ms ease-in while the home screen is revealed.
- **Sheets:** rise 420 ms spring / drop 240 ms ease-in; the scrim fades 260 / 240 ms.
- **Overlay layers that cover the whole screen** (confirmation, fullscreen map, signup-from-guest) fade/slide in with 400–600 ms ease-out and stagger their contents by 100 ms steps (translate-Y 10–12 px + fade).

### 6.4 Component motion

| Component | Motion |
|---|---|
| Tab bar pill | Slides between slots, 380 ms, ease-out, no overshoot; the label of the selected tab fades/expands (max-width + opacity) in the same 380 ms. |
| Segmented control pill | Slides to the selected option with a spring (380 ms). |
| Switch | Knob springs 20 px; track colour cross-fades 250 ms. |
| Press | Scale to 0.97 (cards 0.99) on touch-down, spring back on release. |
| Home sheet | Follows the finger 1:1 while dragging; on release settles to the nearest rest position (or by flick velocity) in 380 ms ease-out. See 9.6. |
| Booking sheet | Same drag-to-snap behaviour with three heights (see 9.7); 500 ms ease-out between snaps. |
| Progress bars | Width animates 1 s ease. |
| Insights ring and bars | Ring draws in; stat numbers **count up** from 0; bars grow after a 500 ms delay. |
| Confirmation overlay | Backdrop fades 600 ms; spinner ring rotates continuously (0.9 s linear) until confirmed; checklist items pulse the current dot (1.2 s); on confirm, spinner stops and the check icon swaps in. |
| Offer cards (bidding) | A newly arrived offer pulses once (700 ms highlight) when it appears. |
| Walkthrough (intro) | A blue road "draws" from stop to stop, an arrow rides it with a soft bounce, and on the last step the arrow morphs into a **map pin** with a bouncy spring (damping 0.55). Text blocks alternate top / bottom between steps. |
| Pull to refresh | The content follows the finger (resistance 0.55, max 80 px). Passing 50 px "arms" it (label changes to "Release to refresh"); releasing runs a ≈ 0.9 s refresh with a spinner, then a toast. |

### 6.5 Reduce Motion mapping (complete)

| Normal | With Reduce Motion |
|---|---|
| Push in / modal rise / sheet rise | Fade in 160 ms |
| Push-under shift / pop out / sheet drop | Fade out 160 ms |
| Dim shade and edge shadow | None |
| Press scale | Instant (1 ms) |
| Springs (pill, knob, snap) | Direct set, no overshoot |
| Count-ups, ring draws, stagger | Final values immediately |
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

- **Android (Chrome and Chromium browsers, installed web app):** the platform vibration API with the patterns above.
- **iPhone (Safari and home-screen web app, iOS 17.4+):** there is no vibration API. The trick: create **one** hidden checkbox-style switch control inside a hidden label, kept **rendered** (tiny 1 × 1 px, opacity 0, pointer-events none, positioned off-screen — **never display:none**, it must be hidden from screen readers and keyboard focus). To fire a tap, activate the **label** programmatically; Safari answers the toggle with a system tap. For success/warning/error activate it again after ≈ 90 ms. **It must run synchronously inside the user's own touch/click handler** (or within a couple of seconds after one); a haptic from a timer or a late network response may do nothing.
- This iPhone method is **unofficial** (it relies on how Safari 17.4's switch control behaves) and **has not been verified on a real iPhone by the team** — verify (section 12). On older iOS and on desktop: silent, no error.
- If you build a **native** app instead of a web app, use the platform's haptic APIs: selection feedback / light impact / notification success / notification warning / notification error (iOS); clock tick / virtual key / confirm / long-press / reject (Android).

### 7.3 Rules

- Fire **in the same instant** as the visible change, **in the event handler** (not during rendering), **one haptic per event**.
- **Never** for scrolling, ordinary taps on buttons and list rows, typing, or anything repeating many times a second.
- A **Haptics switch** lives in Profile → Settings (on by default, stored on the device). When off, nothing fires anywhere.
- **Off automatically when Reduce Motion is on.**
- Keep a test hook that lets tests replace what a haptic does, and test: fires when on; silent when off; silent under Reduce Motion.

### 7.4 Where the client app fires them

| Kind | Events |
|---|---|
| `selection` | Tab bar: switching to a different tab · Activity tabs (Active / Completed / Cancelled) · Booking category tabs (On-Demand / Rental) · Switches in Profile (Push Notifications, Location Services, Default POD, Haptics) · Auto-accept switch in Bidding · Pull-to-refresh reaching its trigger point (once per pull) |
| `light` | Confirming a booking on the last step (opening bidding / the register gate) · Confirming a chosen schedule · Updating the offer in the counter-offer sheet · Walkthrough: each stop reached |
| `success` | Correct one-time code · Finishing signup (Get Started / Confirm & Get Started) · Accepting a driver's offer · A pull-to-refresh finishing · Walkthrough: the pin landing on the last step |
| `warning` | Confirming a destructive sheet: Sign out · Exit guest mode · Cancel bidding · Confirming "Cancel Order" |
| `error` | A wrong one-time code |

No haptic: scrolling, sheet drag/snap, opening sheets, ordinary buttons (Continue, Back, Next), typing, map gestures, the Home sheet.

---

## 8. Data, storage and mock values

### 8.1 What is remembered on the device

| Item | Detail |
|---|---|
| Account (individual or business) | Created at signup. Individual: phone, name, optional email, created-at. Business: business name, phone, contact name, email, tax number, registration number, optional certificate file names, created-at. **Removing it = Sign out.** |
| Guest flag | Set by "Continue as Guest"; cleared when an account is created or when exiting guest mode. |
| Intro seen | Set when the walkthrough is completed or skipped. **Cleared whenever the account or guest session is removed.** |
| Haptics setting | On/off, default on. |
| Everything else (trips, offers, orders, insights) | Sample data in the prototype; not stored. |

Storage may be unavailable (private mode / cleared data): the app must still work for the session; it just won't survive a restart.

### 8.2 Sample data (keep for demos; replace with services when available)

- **One-time code:** always `123456`. A wrong code shows the error `That code didn't match - try 123456 (this is a demo, no SMS is actually sent).`
- **Vehicles:** Pickup, Trailer, Van, Jumbo (isometric renders). Capacities: Pickup 1,000 kg · Van 2,000 kg · Trailer 5,000 kg · Jumbo 10,000 kg.
- **Quick-select cargo chips by capacity:** ≤ 1,000 kg → 250 kg · 500 kg · 1 ton; ≤ 2,000 kg → 500 kg · 1 ton · 2 tons; larger → bigger steps.
- **Pricing (review step):** base fare Pickup 280 · Van 380 · Trailer 620 · Jumbo 850 (EGP). Configuration multiplier: Frozen ×1.4, Chilled ×1.2, Open/Closed ×1. Weight surcharge: > 500 kg +60, > 1,000 kg +120. Multi-stop fee: +45 per drop-off after the first. **VAT 5 %** on the subtotal. Total = subtotal + VAT. Currency label **EGP**.
- **Saved locations:** Main Warehouse (Al Quoz Industrial Area 3, Dubai) · Dubai Marina Office (Marina Plaza, Tower A, Floor 12) · Jebel Ali Free Zone (Jebel Ali FZ, Gate 5, South) · Home Base (Downtown Dubai, Burj Residences).
- **Search results (pickup):** Al Quoz Industrial Area 1 · Dubai Investment Park · DAFZA – Free Zone · Business Bay. Search filters by typed text; no match → "No results found".
- **Drop-off ETA estimate:** `22 + 18 × (number of drop-offs)` minutes; up to **8** drop-offs.
- **Seven trips** in Activity: **1 Active** (FLT-4821, Trailer, in transit), **4 Completed**, **2 Cancelled**. A separate sample order **ORD-2026-000085** (driver Karim El-Sayed, refrigerated, temperature −17.4 °C, route Alexandria → Cairo) feeds Order details.
- **Insights sample numbers:** 47 total trips · 38 completed · 3 pending · 6 cancelled · completion rate 81 % · last six months Oct 5, Nov 8, Dec 6, Jan 9, Feb 7, Mar 12 · average delivery 42 min · total distance 1,847 km · total spent EGP 14,280.
- **Bidding:** recommended fare **EGP 310**, step ±10, range **200–500**. Five seed offers arrive one every **1.8 s**: Rashid A. 320, Mahmoud K. 295, Samir D. 340, Tariq H. 280, Yusuf O. 365.
- **Rental:** Daily = pick **one** day + estimated km (presets 50 · 100 · 150 · 200 · 300, or type any number). Monthly = pick a month (current + next months) then **at least 10 working days** (`MIN 10`).
- **Schedule picker:** calendar with past days disabled; times **06:00 to 22:30 every 30 minutes**.
- **Currency / locale:** EGP, English UI. Addresses can contain **Arabic (right-to-left)** text and must render in the correct direction in their own block (see `O01`–`O04`).

---

## 9. Screens, flows and every state

Each screen has: **purpose · layout · behaviour · states · validation/copy · screenshots**. State tables list every state the screen can be in. IDs in backticks match files in `screens/`.

Conventions: "primary action" = the blue button; "sheet" = bottom sheet (4.9).

### 9.1 Mobile-only gate — `A01`

- **When:** the device is a desktop/laptop (see 1.5).
- **Layout:** full-screen navy `#040033`; centred 64 px circle (blue tint) with a phone icon; title "Mobile Only Experience" (display 22 px, white); caption "Tawsil is built for mobile. Please open this page on your phone to continue." (caption 13 px, `#9CA3AF`, max 320 px wide).
- **No actions.**

<table><tr><td align="center" valign="top" width="25%"><img src="screens/A01-mobile-only-gate.jpg" width="210" alt="A01-mobile-only-gate"><br><sub><b>A01</b><br>mobile only gate</sub></td></tr></table>

### 9.2 Welcome (account type) — `A02`

- **Purpose:** first screen of onboarding. Choose who is shipping.
- **Layout:** quiet street-map backdrop fills the screen (pale blocks, white roads, **no pins or labels**). Vertically centred content: title **"Welcome to Tawsil"** (display 30), caption "Tell us who's shipping, and we'll set you up.", two white cards (radius 22, border `#E8E8E5`), then a ghost "Continue as Guest".
  - Card 1: business illustration · **"I'm a Business"** · "Tax details & invoicing" · chevron.
  - Card 2: person illustration · **"I'm an Individual"** · "Just your phone number" · chevron.
- **Behaviour:** tapping a card or the ghost link goes to the Intro walkthrough on first launch, otherwise straight to that signup / the app. Cards press-scale.
- **States:** single state. (Return here from signup step 1 via Back.)

<table><tr><td align="center" valign="top" width="25%"><img src="screens/A02-welcome.jpg" width="210" alt="A02-welcome"><br><sub><b>A02</b><br>welcome</sub></td></tr></table>

### 9.3 Intro walkthrough (3 steps) — `A03` `A04` `A05`

- **Purpose:** show once per device what the app does. Appears after Welcome, before signup/guest.
- **Layout (every step):** top-left step dots (3 short bars, current one blue and elongated), top-right **Skip** (ghost). Full-screen pale canvas with a faint grid. A **blue road** curves across the screen with a dashed white centre line; an **arrow** (steps 1–2) or a **map pin** (step 3) sits on it. The road is a straight-ish path with soft bends and **shifts position each step** (step 1 text at the bottom, step 2 text at the top, step 3 text at the bottom) so it feels like travelling from place to place. Each step has a small illustration, a title (display 20), a caption (up to 3 lines), and a blue primary button (**Next**, then **Get started** on the last step).
- **Copy:**
  1. **Book a truck in minutes** — "Set your pickup and drop-offs, pick the truck that fits your load, and book on demand or as a rental."
  2. **Choose the offer you like** — "Set your fare and nearby drivers send offers. You pick the one that suits you."
  3. **Follow every trip** — "Track your truck on the map, then find past trips and their receipts in Activity."
- **Behaviour:** Next moves the arrow along the road to the next stop (soft-bend path, 600–900 ms ease-out) and swaps the text block; **Skip** (steps 1–2) and **Get started** both finish the intro. On the last step the arrow **morphs into a location pin** with a bouncy spring ("we arrived"). Light haptic on each stop reached, success haptic when the pin lands. Under Reduce Motion: instant.
- **Responsive:** the road path is recomputed from the available width/height so it always crosses text-free regions; text blocks never overlap the road or the button.
- **States:** step 1 · step 2 · step 3 (final).

<table><tr><td align="center" valign="top" width="25%"><img src="screens/A03-intro-1-book.jpg" width="210" alt="A03-intro-1-book"><br><sub><b>A03</b><br>intro 1 book</sub></td><td align="center" valign="top" width="25%"><img src="screens/A04-intro-2-offers.jpg" width="210" alt="A04-intro-2-offers"><br><sub><b>A04</b><br>intro 2 offers</sub></td><td align="center" valign="top" width="25%"><img src="screens/A05-intro-3-follow.jpg" width="210" alt="A05-intro-3-follow"><br><sub><b>A05</b><br>intro 3 follow</sub></td></tr></table>

### 9.4 Individual signup (3 steps) — `B01`–`B08`

Shared chrome: Back at the top-left, step bars + "n / 3", a title, a caption, fields, and a full-width primary button pinned to the bottom (above the keyboard when open).

| Step | Title / caption | Field(s) | Primary button | Enabled when |
|---|---|---|---|---|
| 1 | **What's your number?** — "We'll text you a code to verify it's you." | Mobile number (phone keyboard, placeholder `+20 100 123 4567`, auto-focus) | **Send Code** | phone has ≥ 6 characters |
| 2 | **Enter the code** — "We sent a 6-digit code to {phone}." | 6-box code input; ghost **"Didn't get it? Send again"** | **Verify** | 6 digits entered |
| 3 | **What should we call you?** — "Just your name - that's everything we need to start." | Full name (placeholder `Ahmed Khan`, auto-focus) | **Get Started** | name has ≥ 2 characters |

- **Step 2 behaviour:** Send again clears the code and any error (and re-sends). **Wrong code** → error text in red under the boxes (copy in 8.2) + **error haptic**; editing the code clears the error. **Correct code** → **success haptic**, go to step 3.
- **Step 3 behaviour:** Get Started creates the individual account, **success haptic**, and the app switches to Home. No email is asked here (it is requested later, 9.15).
- **States per step:** empty (button disabled) · filled (button enabled) · (step 2 only) partially filled · wrong-code error · correct-code ready.
- **Back:** step 2 → step 1, step 3 → step 2, step 1 → Welcome.
- **Used again** as the **"One last step"** guest register gate (9.7.9) with a different title/caption.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/B01-ind-phone-empty.jpg" width="210" alt="B01-ind-phone-empty"><br><sub><b>B01</b><br>ind phone empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/B02-ind-phone-filled.jpg" width="210" alt="B02-ind-phone-filled"><br><sub><b>B02</b><br>ind phone filled</sub></td><td align="center" valign="top" width="25%"><img src="screens/B03-ind-otp-empty.jpg" width="210" alt="B03-ind-otp-empty"><br><sub><b>B03</b><br>ind otp empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/B04-ind-otp-partial.jpg" width="210" alt="B04-ind-otp-partial"><br><sub><b>B04</b><br>ind otp partial</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/B05-ind-otp-wrong-error.jpg" width="210" alt="B05-ind-otp-wrong-error"><br><sub><b>B05</b><br>ind otp wrong error</sub></td><td align="center" valign="top" width="25%"><img src="screens/B06-ind-otp-correct-ready.jpg" width="210" alt="B06-ind-otp-correct-ready"><br><sub><b>B06</b><br>ind otp correct ready</sub></td><td align="center" valign="top" width="25%"><img src="screens/B07-ind-name-empty.jpg" width="210" alt="B07-ind-name-empty"><br><sub><b>B07</b><br>ind name empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/B08-ind-name-filled.jpg" width="210" alt="B08-ind-name-filled"><br><sub><b>B08</b><br>ind name filled</sub></td></tr></table>

### 9.5 Business signup (4 steps) — `C01`–`C10`

| Step | Title / caption | Fields | Button | Enabled when |
|---|---|---|---|---|
| 1 | **Tell us about your business** — "This is how you'll appear to drivers and contractors." | Business name (`Khan Logistics LLC`) · Business phone (`+20 100 123 4567`) · Contact person (`Ahmed Khan`) | **Continue** | name > 1 char, phone ≥ 6, contact > 1 char |
| 2 | **Contact & tax details** — "The same information our sales team collects for every business client." | Business email (`ops@khanlogistics.com`) · Tax number (`TAX-000000`) · Registration number (`REG-000000`) | **Continue** | email > 3 chars, tax number and registration number non-empty |
| 3 | **Supporting documents** — "Tax and registration certificates - you can add these later too." | Two upload rows: *Tax number certificate*, *Registration certificate* | **Continue** | always (documents are optional) |
| 4 | **Review & confirm** — "Make sure everything looks right before we set up your account." | Read-only rows: Business name, Phone, Contact person, Email, Tax number, Registration number, Tax certificate (file name or "Not added"), Registration certificate (file name or "Not added") | **Confirm & Get Started** | always |

- **Upload row states:** *empty* (document icon, hint "PDF - upload your tax registration document") · *wrong type* (only **PDF** is accepted; red text under the row **"Please select a PDF file."**) · *uploading* (blue icon, text "Uploading…", ≈ 2 s simulated) · *uploaded* (blue-bordered row, file name · size such as "tax-certificate.pdf · 55 KB", a small ✕ **Remove** button that returns it to empty). Nothing is actually uploaded anywhere in the prototype — only the file name is kept.
- **Confirm & Get Started** creates the business account, **success haptic**, app switches to Home.
- **Back** behaves as in 9.4.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/C01-biz-step1-empty.jpg" width="210" alt="C01-biz-step1-empty"><br><sub><b>C01</b><br>biz step1 empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/C02-biz-step1-filled.jpg" width="210" alt="C02-biz-step1-filled"><br><sub><b>C02</b><br>biz step1 filled</sub></td><td align="center" valign="top" width="25%"><img src="screens/C03-biz-step2-empty.jpg" width="210" alt="C03-biz-step2-empty"><br><sub><b>C03</b><br>biz step2 empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/C04-biz-step2-filled.jpg" width="210" alt="C04-biz-step2-filled"><br><sub><b>C04</b><br>biz step2 filled</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/C05-biz-docs-empty.jpg" width="210" alt="C05-biz-docs-empty"><br><sub><b>C05</b><br>biz docs empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/C06-biz-docs-wrong-type-error.jpg" width="210" alt="C06-biz-docs-wrong-type-error"><br><sub><b>C06</b><br>biz docs wrong type error</sub></td><td align="center" valign="top" width="25%"><img src="screens/C07-biz-docs-uploading.jpg" width="210" alt="C07-biz-docs-uploading"><br><sub><b>C07</b><br>biz docs uploading</sub></td><td align="center" valign="top" width="25%"><img src="screens/C08-biz-docs-one-uploaded.jpg" width="210" alt="C08-biz-docs-one-uploaded"><br><sub><b>C08</b><br>biz docs one uploaded</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/C09-biz-docs-both-uploaded.jpg" width="210" alt="C09-biz-docs-both-uploaded"><br><sub><b>C09</b><br>biz docs both uploaded</sub></td><td align="center" valign="top" width="25%"><img src="screens/C10-biz-review.jpg" width="210" alt="C10-biz-review"><br><sub><b>C10</b><br>biz review</sub></td></tr></table>

### 9.6 Home — `H01`–`H09`

**Purpose:** the launch pad. A map with a sheet over it; one tap to start a booking, one tap to see the active trip.

**Layout (overall):** the screen is a **full-bleed quiet map** (no markers, no labels) with a **bottom sheet** over it holding the home content. The home content is a normal column: greeting → booking card → active trip (if any) → Quick Select Vehicle panel → Recent Trips. The floating tab bar sits above the sheet.

**The sheet:**
- Background canvas `#F5F5F3`, top corners 28 px, soft shadow upward, grabber 40 × 5 `#D8D9D4` centred at the top (also a button: tapping it toggles the sheet; it announces "Raise the sheet" / "Lower the sheet").
- **Resting position (collapsed):** the sheet shows the lower **64 %** of the screen, so about the top third is map. Content inside does **not** scroll in this position — a swipe up pulls the sheet up.
- **Open position:** the sheet's top edge sits **10 px below the top safe area**; content now scrolls inside the sheet.
- **Drag:** follows the finger 1:1, clamped between the two positions. On release it settles to the nearest position, or by **flick velocity** (> 0.35 px/ms picks the direction of the flick), in 380 ms ease-out. A swipe that starts on already-scrolled content scrolls the content (the sheet does not move). A downward drag that starts with the content at the very top lowers the sheet. Dragging down from open returns to resting and resets the content scroll to the top.
- The map above is pannable, nothing else on it.
- Under Reduce Motion the settle is instant.

**Home content, top to bottom:**
1. **Greeting** — "Good morning / afternoon / evening" (before 12:00 / before 17:00 / otherwise). **Individuals** see "Good evening, Ahmed" (first name only); **business and guest** see just "Good evening". Subtitle "What would you like to ship today?" (caption).
2. **Booking card:** a two-tab strip — **On-Demand** (selected: navy label, 3 px navy underline) and **Rental** (muted; tapping it opens Booking in rental mode) — each with a small illustrated icon. Below it a white pill search bar: search icon + **"Where to?"** (tap → Booking), and a pill **"Later"** with a calendar icon at the right (tap → Booking with the schedule sheet already open).
3. **Active Trip** *(only when an active trip exists)* — a tiny blue pulsing dot + UPPERCASE blue caption "ACTIVE TRIP", then a white card (radius 22): order id chip (`FLT-4821`), vehicle chip (`TRAILER`), ETA with clock (`24 min`); route (navy dot "Main Warehouse / Pickup" → blue dot "Dubai Silicon Oasis / Drop-off"); progress bar "In Transit … 62%"; driver row (initials avatar `MR`, "Mohammed R.", caption "Driver assigned") with a round **call** button at the right. Tapping the card → Order details (push). Tapping the call button calls the driver and does **not** open the card.
4. **Quick Select Vehicle panel:** one white panel (radius 26, padding 16) with the title **"Quick Select Vehicle"** (display 19) and a horizontally scrolling row of **vehicle tiles** (164 px wide; snap scroll; the next tile peeks). Each tile = a `#F5F5F3` rounded square (132 px high) with the isometric vehicle image large and anchored to the bottom (slightly cropped), and the **vehicle name** (Archivo 15 px, 600) below the tile. Tiles: **Pickup, Trailer, Van, Jumbo**. Tapping a tile → Booking with that vehicle pre-selected.
5. **Recent Trips:** UPPERCASE caption "RECENT TRIPS" with a blue **View All** link at the right (→ Activity). Three white rows (radius 18): a **map-hint tile** (4.8) with a blue ✓ (completed) or grey ✕ (cancelled), route text "From → To" (one line, truncated), "Apr 3, 2026 • Pickup" caption, price at the right (display 13) and a status badge below it (COMPLETED blue-tint / CANCELLED grey-tint).

**States of Home:**

| State | What changes | Screenshot |
|---|---|---|
| Resting, individual with a name | Greeting with first name; sheet low; map above | `H01` |
| Open, top of content | Sheet pulled up, content at top | `H02` |
| Open, scrolled to vehicles | Quick Select Vehicle visible | `H03` |
| Open, scrolled to the end | Recent Trips visible | `H04` |
| **No active trip** — **[specified state — mock-up]** | The "ACTIVE TRIP" caption and card are absent; the booking card is followed directly by Quick Select Vehicle. Nothing replaces it. | `H05` |
| **No recent trips** — **[specified state — mock-up]** | Recent Trips shows the empty state (4.14): tile, **"No trips yet"**, caption "Your finished trips will show up here."; the "View All" link is hidden. | `H06` |
| Guest | Greeting without a name | `H07` |
| Business | Greeting without a name | `H08` |
| First booking attempt as an individual with no email | A "Add your email" sheet opens over Home before Booking (see 9.15) | `H09` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/H01-home-resting-individual.jpg" width="210" alt="H01-home-resting-individual"><br><sub><b>H01</b><br>home resting individual</sub></td><td align="center" valign="top" width="25%"><img src="screens/H02-home-open-top.jpg" width="210" alt="H02-home-open-top"><br><sub><b>H02</b><br>home open top</sub></td><td align="center" valign="top" width="25%"><img src="screens/H03-home-open-vehicles.jpg" width="210" alt="H03-home-open-vehicles"><br><sub><b>H03</b><br>home open vehicles</sub></td><td align="center" valign="top" width="25%"><img src="screens/H04-home-open-recent-trips.jpg" width="210" alt="H04-home-open-recent-trips"><br><sub><b>H04</b><br>home open recent trips</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/H05-home-no-active-trip.jpg" width="210" alt="H05-home-no-active-trip"><br><sub><b>H05</b><br>home no active trip</sub></td><td align="center" valign="top" width="25%"><img src="screens/H06-home-no-recent-trips.jpg" width="210" alt="H06-home-no-recent-trips"><br><sub><b>H06</b><br>home no recent trips</sub></td><td align="center" valign="top" width="25%"><img src="screens/H07-home-resting-guest.jpg" width="210" alt="H07-home-resting-guest"><br><sub><b>H07</b><br>home resting guest</sub></td><td align="center" valign="top" width="25%"><img src="screens/H08-home-resting-business.jpg" width="210" alt="H08-home-resting-business"><br><sub><b>H08</b><br>home resting business</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/H09-add-email-modal.jpg" width="210" alt="H09-add-email-modal"><br><sub><b>H09</b><br>add email modal</sub></td></tr></table>

### 9.7 Booking flow

**Purpose:** collect the details of one delivery and send it to drivers.

**Shell (all steps):** a full-bleed **booking map** (quiet street map; floating white round **back** button top-left; a floating round white **locate** button at the right edge above the sheet) and a **draggable sheet** that holds the step. The sheet has **three snap heights: 36 %, 55 % and 92 % of the screen height**. It opens at **55 %** (or **92 %** for rental). Dragging the grabber moves it between snaps (500 ms ease-out); advancing to step 2+ raises it to at least 55 %. Inside the sheet: (steps 2+) a **Back** link and the step bars "n / N", the **title and caption** of the step, the step content (scrolls), and a **pinned footer** with one full-width primary button: **Continue** (every step except the last) / **Confirm Booking** (last step). The button is always enabled in the prototype (see Decision needed below).

**Steps:**

| Account | Steps |
|---|---|
| Individual (3) | 1 Pickup & Drop-off · 2 Choose a Ride · 3 Review Booking |
| Business (4) | 1 Pickup & Drop-off · 2 Vehicle & Config · 3 Cargo Weight · 4 Review Booking |

**Ways in (from Home):** *Where to?* → on-demand, sheet 55 % · *Later* → on-demand with the **schedule sheet open** (`K29`) · *Rental tab* → rental mode, sheet 92 % (`K26`) · *a vehicle tile* → on-demand with that vehicle selected on step 2. If the account is an individual with no email, the email sheet comes first (9.15).

#### 9.7.1 Step 1 — Pickup & Drop-off (title "Pickup & Drop-off", caption "Set your pickup and delivery locations.")

Two stacked sections, then the footer:

**Pickup locations**
- Section label with a target icon: "PICKUP LOCATIONS".
- **Search field** "Search pickup location…" with a magnifier and, once text is typed, a ✕ clear button. Typing shows a result list under it; **no match** shows a white row "No results found". Choosing a result **adds** it as a pickup (numbered chip 1, name, address, ✕ remove) under the label "ADDED (n)". Multiple pickups can be added and **re-ordered by dragging**.
- **Use current location** card: target icon tile, title, caption "Auto-detect your position".
- **Saved Locations** row (bookmark icon, chevron that rotates when expanded) — expands to the four saved places (icon tile, name, address, chevron); tapping one adds it as a pickup and collapses the list.

**Drop-off stops**
- Divider with label "DROP-OFF STOPS".
- Summary card (blue tint): pin icon tile, **"0 Drop-offs / 1 Drop-off / n Drop-offs"**, caption "Drag to reorder priority • N stops remaining", and an ETA pill **"~22 min"** (= 22 + 18 per drop-off).
- **Add Stop** dashed button with "(N left)". Each added stop is a card: number badge, role tags ("WAREHOUSE A", "FIRST" / "TECH HUB", "FINAL"), the address line, an expandable **"Add drop-off notes…"** field when the stop is the active one, a ✕ remove button; stops can be **dragged to re-order**. Maximum **8** stops; at 8 the Add button is replaced by a muted notice **"Maximum 8 stops reached"**.

| State | Screenshot |
|---|---|
| Empty (no pickup, 0 drop-offs) | `K01` |
| Searching with no match | `K02` |
| Search results | `K03` |
| Pickup added | `K04` |
| Saved Locations expanded | `K05` |
| First drop-off added (card active) | `K06` |
| Two drop-offs, sheet at full height | `K07` |
| Business step 1 | `K30` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K01-booking-step1-empty.jpg" width="210" alt="K01-booking-step1-empty"><br><sub><b>K01</b><br>booking step1 empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/K02-pickup-no-results.jpg" width="210" alt="K02-pickup-no-results"><br><sub><b>K02</b><br>pickup no results</sub></td><td align="center" valign="top" width="25%"><img src="screens/K03-pickup-search-results.jpg" width="210" alt="K03-pickup-search-results"><br><sub><b>K03</b><br>pickup search results</sub></td><td align="center" valign="top" width="25%"><img src="screens/K04-pickup-selected.jpg" width="210" alt="K04-pickup-selected"><br><sub><b>K04</b><br>pickup selected</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/K05-pickup-saved-locations.jpg" width="210" alt="K05-pickup-saved-locations"><br><sub><b>K05</b><br>pickup saved locations</sub></td><td align="center" valign="top" width="25%"><img src="screens/K06-dropoff-add-stop-open.jpg" width="210" alt="K06-dropoff-add-stop-open"><br><sub><b>K06</b><br>dropoff add stop open</sub></td><td align="center" valign="top" width="25%"><img src="screens/K07-dropoff-two-stops-full-sheet.jpg" width="210" alt="K07-dropoff-two-stops-full-sheet"><br><sub><b>K07</b><br>dropoff two stops full sheet</sub></td><td align="center" valign="top" width="25%"><img src="screens/K30-biz-step1.jpg" width="210" alt="K30-biz-step1"><br><sub><b>K30</b><br>biz step1</sub></td></tr></table>

#### 9.7.2 Step 2 (individual) — Choose a Ride (caption "Pick the vehicle that fits your delivery.")

- **When:** a two-option card **Now** ("Instant dispatch", selected, with a clock icon) / **Schedule** (blue link at its right). Choosing Schedule opens the schedule sheet (9.7.5). After a date/time is chosen the card reads **Later · Mon, Nov 30 at 09:00** with a **Change** link and **Now** link to go back.
- **VEHICLE:** a horizontal row of vehicle cards (194 × 154, white, radius 22): vehicle image left, name right; **selected** = blue 2.5 px border + blue check badge top-right + soft blue glow. Pickup is selected by default (or the tile chosen on Home).
- **DELIVERY:** **Proof of Delivery** switch card ("RECOMMENDED" tag, "Require photo confirmation at drop-off.") — on by default. The switch fires a selection haptic.

| State | Screenshot |
|---|---|
| Default (Pickup selected, Now) | `K08` |
| Van selected | `K09` |
| Schedule sheet open | `K10` |
| Schedule chosen (summary) | `K11` |
| Rental — Daily | `K26` `K27` |
| Rental — Monthly | `K28` |
| Opened from Home "Later" | `K29` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K08-step2-choose-a-ride.jpg" width="210" alt="K08-step2-choose-a-ride"><br><sub><b>K08</b><br>step2 choose a ride</sub></td><td align="center" valign="top" width="25%"><img src="screens/K09-step2-vehicle-selected.jpg" width="210" alt="K09-step2-vehicle-selected"><br><sub><b>K09</b><br>step2 vehicle selected</sub></td><td align="center" valign="top" width="25%"><img src="screens/K10-schedule-modal.jpg" width="210" alt="K10-schedule-modal"><br><sub><b>K10</b><br>schedule modal</sub></td><td align="center" valign="top" width="25%"><img src="screens/K11-schedule-chosen-summary.jpg" width="210" alt="K11-schedule-chosen-summary"><br><sub><b>K11</b><br>schedule chosen summary</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/K26-rental-daily.jpg" width="210" alt="K26-rental-daily"><br><sub><b>K26</b><br>rental daily</sub></td><td align="center" valign="top" width="25%"><img src="screens/K27-rental-daily-full-sheet.jpg" width="210" alt="K27-rental-daily-full-sheet"><br><sub><b>K27</b><br>rental daily full sheet</sub></td><td align="center" valign="top" width="25%"><img src="screens/K28-rental-monthly.jpg" width="210" alt="K28-rental-monthly"><br><sub><b>K28</b><br>rental monthly</sub></td><td align="center" valign="top" width="25%"><img src="screens/K29-home-later-opens-schedule.jpg" width="210" alt="K29-home-later-opens-schedule"><br><sub><b>K29</b><br>home later opens schedule</sub></td></tr></table>

#### 9.7.3 Step 2 (business) — Vehicle & Config (caption "Select your truck type and cargo configuration.")

Same **When** card and **VEHICLE** row, plus **CONFIGURATION**: a 2 × 2 grid of selectable cards — **Frozen** (snowflake, "Below -18°C") · **Chilled** (thermometer, "0°C to 5°C") · **Open** (box, "Flatbed cargo") · **Closed** (sealed box, "Sealed box", default). Selected = blue border + check badge. Frozen/Chilled raise the price (×1.4 / ×1.2).

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K31-biz-step2-vehicle-config.jpg" width="210" alt="K31-biz-step2-vehicle-config"><br><sub><b>K31</b><br>biz step2 vehicle config</sub></td><td align="center" valign="top" width="25%"><img src="screens/K32-biz-step2-config-frozen.jpg" width="210" alt="K32-biz-step2-config-frozen"><br><sub><b>K32</b><br>biz step2 config frozen</sub></td></tr></table>

#### 9.7.4 Step 3 (business) — Cargo Weight (caption "Enter your cargo weight and delivery proof.")

- **Gauge:** circular ring with a weighing icon; fills as weight grows relative to the vehicle's capacity; caption "Max capacity: 1 ton" (varies by vehicle).
- **Unit toggle:** "Kilograms | Tons" pill pair.
- **Cargo weight** big numeric field (display face, 40 px) with the unit at the right and a small converted value below ("≈ 0.85 ton").
- **Quick select** chips by capacity (250 kg · 500 kg · 1 ton for a Pickup).
- Info note (blue tint): "Weight must match your cargo documents. Overloading may incur additional fees."
- **DELIVERY:** the Proof of Delivery switch (as in 9.7.2).
- **Overload state:** when the value exceeds capacity, the ring turns **red**, the capacity caption turns red, and an error line appears under the number: **"Exceeds 1 ton capacity!"**. In the prototype Continue stays enabled (**Decision needed:** recommended to disable Continue and keep the error until the weight is ≤ capacity).

| State | Screenshot |
|---|---|
| Empty | `K33` |
| 850 kg entered | `K34` |
| Overloaded (99 999 kg) | `K35` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K33-biz-step3-weight-empty.jpg" width="210" alt="K33-biz-step3-weight-empty"><br><sub><b>K33</b><br>biz step3 weight empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/K34-biz-step3-weight-850.jpg" width="210" alt="K34-biz-step3-weight-850"><br><sub><b>K34</b><br>biz step3 weight 850</sub></td><td align="center" valign="top" width="25%"><img src="screens/K35-biz-step3-weight-overloaded-error.jpg" width="210" alt="K35-biz-step3-weight-overloaded-error"><br><sub><b>K35</b><br>biz step3 weight overloaded error</sub></td></tr></table>

#### 9.7.5 Schedule sheet — `K10`

Title **"Schedule Pickup"** with ✕. A month calendar (prev / next arrows; **past days disabled and greyed**; today marked with a dot; the selected day is a solid blue circle). **PICKUP TIME** chips: every 30 minutes from **06:00 to 22:30**, horizontally scrollable; the selected chip is blue. Primary button **Confirm Schedule** (light haptic). Closing or confirming plays the sheet drop (260 ms).

#### 9.7.6 Rental (Daily / Monthly) — `K26`–`K28`

- Selected from Home's Rental tab, or the Rental category tab in Booking (the segmented control **On-Demand | Rental** with a sliding pill).
- Sub-tabs **Daily | Monthly** (two cards with icons; selected has a blue border).
- **Daily:** month calendar to pick **one** rental day; caption row "Select a rental day — Tap a date on the calendar above" until one is chosen; **Estimated km for the day**: preset chips 50 · 100 · 150 · 200 · 300 km, or type a number.
- **Monthly:** horizontal month chips ("Nov 2026", "Dec 2026"…); calendar of working days; a card "**n days selected** — Select at least 10 working days to qualify for monthly rental pricing." that is **red-tinted below 10** days (with a progress strip) and turns blue/“eligible” at 10 or more; "ALL WORK DAYS" shortcut link.

#### 9.7.7 Review Booking (last step) — individual `K12`–`K14`, business `K36`

Sections, each a white card with a caption label:
1. **VEHICLE** — image, name (e.g. "Van") and a class tag ("MID-RANGE", "LIGHT LOAD").
2. *(Business only)* **CONFIGURATION** and **WEIGHT** side by side.
3. **ROUTE** — "PICKUP" then "DROP-OFF #1 … #n" with addresses.
4. **SCHEDULE** — "ASAP · ~15 min dispatch" or the chosen date/time.
5. **PROOF OF DELIVERY** — "Photo POD · Enabled — photo required at drop-off" (or Off).
6. **PRICE ESTIMATE** — a navy card with the red tag "FINAL AT DELIVERY": Base fare, Config surcharge (if any), Weight surcharge (if any), Multi-stop, **Subtotal**, **VAT (5%)**, big **Total** (display).
7. **YOUR OFFER / BID YOUR PRICE** — a "RECOMMENDED — Based on similar trips" line with the total, a large offer number with **− / +** round buttons (± 10 EGP per press) and a direct numeric field, and quick chips **−50 −20 Match +20 +50** ("Match" = back to the recommended total, selected by default). Below the offer: "Δ vs recommended" caption in blue when different ("↗ +10 EGP · faster match" / "↘ −… · slower match").
8. Trust row: **Secure · Cancel anytime · Pay on delivery**, and the line "Drivers will counter-bid live. Higher offers attract faster pickups."

Primary **Confirm Booking** (light haptic) → for a signed-in account opens **Bidding setup**; for a **guest** opens the **register gate**.

| State | Screenshot |
|---|---|
| Review top (individual) | `K12` |
| Price + bid price | `K13` |
| Bid raised | `K14` |
| Business review | `K36` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K12-step3-review.jpg" width="210" alt="K12-step3-review"><br><sub><b>K12</b><br>step3 review</sub></td><td align="center" valign="top" width="25%"><img src="screens/K13-step3-review-bid-price.jpg" width="210" alt="K13-step3-review-bid-price"><br><sub><b>K13</b><br>step3 review bid price</sub></td><td align="center" valign="top" width="25%"><img src="screens/K14-step3-bid-raised.jpg" width="210" alt="K14-step3-bid-raised"><br><sub><b>K14</b><br>step3 bid raised</sub></td><td align="center" valign="top" width="25%"><img src="screens/K36-biz-step4-review.jpg" width="210" alt="K36-biz-step4-review"><br><sub><b>K36</b><br>biz step4 review</sub></td></tr></table>

#### 9.7.8 Decision needed — gating the Continue button

In the prototype, Continue / Confirm is always enabled and the booking can be sent with no pickup or drop-off. **Recommended:** require ≥ 1 pickup and ≥ 1 drop-off on step 1, a selected vehicle on step 2, and a weight within capacity on the business weight step; show a small inline hint ("Add a pickup to continue") instead of silently disabling.

#### 9.7.9 Guest register gate — `K25`

When a **guest** confirms a booking, a full-screen layer covers the booking and shows the **individual signup (9.4)** with a different step 1: title **"One last step"**, caption **"Create your account to confirm this booking and see your matched drivers' prices."** Back closes the layer (guest stays in the booking). Completing signup closes the layer and goes **straight to Bidding setup**.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K25-guest-register-gate.jpg" width="210" alt="K25-guest-register-gate"><br><sub><b>K25</b><br>guest register gate</sub></td></tr></table>

### 9.8 Bidding (live price offers) — `K15`–`K21`

**Purpose:** set your fare, then watch drivers send offers.

**Shell:** full-screen route map (start dot → end block, padding so the route clears the sheet) with a floating white **Back** button; a **bottom sheet** (canvas, top corners 24 px).

**Phase 1 — Setup** (`K15`–`K17`)
- Vehicle summary card: image, name ("Van"), caption "Nearest driver · 8 min away".
- **Your fare:** a big number "EGP 456" with round **−** and **+** (± **10**, range **200–500**; − disabled at 200, + disabled at 500) and a caption line: **"Recommended fare"** when equal to the recommendation (310 by default; or the review step's offer), otherwise **"Recommended: EGP 310"** in blue.
- **Auto-accept** card: bolt icon tile, title "Auto-accept offer of EGP {fare}", caption "Books the first driver at or under your fare." with a **switch** (off by default; selection haptic).
- Primary **Find drivers**.

**Phase 2 — Searching** (`K18`, `K19`)
- The sheet grows to **68 % of the screen height** (350 ms).
- Header card: "YOUR OFFER" · **EGP 436** with the delta vs recommended · a **LIVE 00:01** timer pill (counts up every second) · **Adjust** button · caption "n drivers responding · Avg EGP 3xx".
- **Offers Coming In** (with an "n ACTIVE" tag). Offers appear **one every 1.8 s** (5 in total), **sorted by price ascending**; a new card pulses once. Each card: initials square, driver name, blue verified tick (if verified), rating "★ 4.92", trips "1,284 trips", years "6y", vehicle "10-Ton Closed", ETA "8 min", big price at the top-right, **"BEST"** badge on the cheapest, and a wide **ACCEPT · EGP 320** button (the cheapest has a blue button, others navy). A shimmering **"SEARCHING…"** placeholder row follows while more offers are expected.
- **Accept** → success haptic → Confirmation (9.9).
- **Auto-accept** (if on): as soon as an offer is **at or under the fare**, wait 700 ms and accept it automatically (this is timer-driven; no haptic).
- **Cancel Bidding** (red link at the bottom) and the sheet **Back** button both open the confirm sheet (`K20`): title **"Cancel bidding?"**, body **"Drivers' offers so far will be discarded and you'll go back to your booking."**, destructive **Cancel Bidding** (warning haptic), secondary **Keep Bidding**. Confirming returns to the booking review.
- **Adjust** opens the **Adjust Your Offer** sheet (`K21`): ✕, big fare number, a slider, a scale (EGP 200 / Recommended 310 / EGP 500), quick chips **−20 −10 +10 +20**, primary **Update Offer** (light haptic). Re-pricing does not restart the offer list.

**Back (setup phase):** closes bidding and returns to the review step.

| State | Screenshot |
|---|---|
| Setup — default | `K15` |
| Setup — fare lowered | `K16` |
| Setup — auto-accept on | `K17` |
| Searching — first offer | `K18` |
| Searching — several offers | `K19` |
| Cancel confirm sheet | `K20` |
| Adjust offer sheet | `K21` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K15-bidding-setup.jpg" width="210" alt="K15-bidding-setup"><br><sub><b>K15</b><br>bidding setup</sub></td><td align="center" valign="top" width="25%"><img src="screens/K16-bidding-fare-lowered.jpg" width="210" alt="K16-bidding-fare-lowered"><br><sub><b>K16</b><br>bidding fare lowered</sub></td><td align="center" valign="top" width="25%"><img src="screens/K17-bidding-auto-accept-on.jpg" width="210" alt="K17-bidding-auto-accept-on"><br><sub><b>K17</b><br>bidding auto accept on</sub></td><td align="center" valign="top" width="25%"><img src="screens/K18-bidding-searching-1-offer.jpg" width="210" alt="K18-bidding-searching-1-offer"><br><sub><b>K18</b><br>bidding searching 1 offer</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/K19-bidding-searching-3-offers.jpg" width="210" alt="K19-bidding-searching-3-offers"><br><sub><b>K19</b><br>bidding searching 3 offers</sub></td><td align="center" valign="top" width="25%"><img src="screens/K20-bidding-cancel-confirm.jpg" width="210" alt="K20-bidding-cancel-confirm"><br><sub><b>K20</b><br>bidding cancel confirm</sub></td><td align="center" valign="top" width="25%"><img src="screens/K21-bidding-counter-offer-modal.jpg" width="210" alt="K21-bidding-counter-offer-modal"><br><sub><b>K21</b><br>bidding counter offer modal</sub></td></tr></table>

### 9.9 Booking confirmation — `K22`–`K24`

- **When:** the client accepted an offer.
- **Layer:** full-screen white (97 %), blurred, content centred and staggered in.
- **Confirming (≈ 2.8 s):** a navy circle with the driver's initials inside a spinning blue ring; title **"Confirming with {driver}"**; caption "Waiting for the driver to accept your booking."; a three-line checklist — **Booking sent** ✓ · **Driver confirming** (current: pulsing blue dot) · **Dispatch** (pending).
- **Confirmed:** ring stops; the circle becomes a blue-tint circle with a blue ✓; title **"Booking Confirmed"**; caption "{driver} is on the way · {n} min"; a driver card (initials, name, "★ 4.92 · 10-Ton Closed", price "EGP 320", "8 min away"); a blue-tint pill **"Order #FLT-7203"** (random 4-digit); primary **Done**.
- **Done:** closes the layer, resets the booking to step 1 and **returns to Home** (modal drop).
- **Without a chosen offer** (not reachable in the prototype): title "Confirming your booking" and caption "Your truck is being dispatched." once confirmed.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/K22-confirmation-confirming.jpg" width="210" alt="K22-confirmation-confirming"><br><sub><b>K22</b><br>confirmation confirming</sub></td><td align="center" valign="top" width="25%"><img src="screens/K23-confirmation-confirmed.jpg" width="210" alt="K23-confirmation-confirmed"><br><sub><b>K23</b><br>confirmation confirmed</sub></td><td align="center" valign="top" width="25%"><img src="screens/K24-after-booking-back-on-home.jpg" width="210" alt="K24-after-booking-back-on-home"><br><sub><b>K24</b><br>after booking back on home</sub></td></tr></table>

### 9.10 Order details — `O01`–`O14`

**Purpose:** follow one live order. Pushed in from Home's Active Trip card. Full screen, tab bar hidden.

**Layout, top to bottom:**
1. **Header:** round Back (left), centred title **"Order Details"** and the order id (caption "ORD-2026-000085"), round **⋯** (right).
2. **Pull-to-refresh strip** above the map: "Pull to refresh" → "Release to refresh" → "Refreshing…".
3. **Map hero** (full-bleed): route, numbered pins 1 and 2, the vehicle dot; top-left floating chip **ETA 14:42 · ON TIME · 8s ago** (the "ago" counter is the last GPS ping and ticks every second, 0–10); top-right **expand** button → fullscreen map.
4. **Status stepper:** five segments **Pending · Accepted · Assigned · In Progress · Complete**; reached segments are blue, the current label bold blue. (Sample is at "Assigned".)
5. **Cold Chain card** *(only for refrigerated vehicles)*: sparkles/snow icon "Cold Chain", status tag **IN RANGE** (blue), huge temperature **−17.4 °C**, caption "Target −18°C · ±2°C", "Updated 32s ago", a 24-point sparkline, and a blue link **View 24h Log**. Other temperature states: **drifting** (amber tag + amber number) and **breach** (red tag + red number + a one-line alert) — **Specified**.
6. **Route card** ("2 STOPS"): numbered rows **PICKUP · COMPLETED** and **DROPOFF · PENDING** (stop statuses: Pending / Arrived / Completed), name, address (in its own language and direction — Arabic right-to-left), contact name with round **call** and **message** buttons.
7. **Driver & Truck card:** initials square, "Karim El-Sayed", "★ 4.91 · 1,842 trips", **Call** pill and message button; a second row with vehicle icon, "Dababa Refrigerated", "Plate XYR987 · 1.5T capacity".
8. **Trip Summary** (2 × 2 grid): Trip Type "On-Demand" · Distance "221.22 km" · Weight "750 kg" · Price (navy cell) "EGP 5,212.94".
9. **Files & POD** *(only if proof of delivery is required)*: rows Bill of Lading, Odometer Start, Odometer End, Delivery Photos, Signature each with an **Upload** link. If not required: a grey info row **"Proof of Delivery not required for this order"** (`O03`).
10. **Timeline** (collapsible, "n EVENTS"): vertical list **Created · Accepted · Assigned** with dates.
11. **People Involved** (collapsible): Client (name, contact, phone, call/message) and Contractor (name, contact, phone, call/message).

**Behaviour**
- **Pull to refresh:** pull down at the top (resistance 0.55, max 80 px); passing **50 px** arms it (selection haptic once); release runs a 0.9 s refresh then the toast **"Order refreshed"** and a success haptic.
- **⋯ menu** (`O05`, small popover under the button, 0.25 s rise): **Share**, **Report Issue**, **Cancel Order** (red).
- **Cancel Order** → typed-confirmation sheet (`O06`, `O07`): red-tint warning icon tile, ✕, title **"Cancel this order?"**, caption "The driver has already been assigned. Cancelling now may incur a fee. Type the order number to confirm.", "ORDER ID" label with the id in a card, an input "Type the order number" (auto-focus), buttons **Keep Order** (secondary) and **Cancel Order** (destructive; **disabled grey until the typed text equals the order id exactly**). Confirm → warning haptic, sheet drops, toast **"Order cancellation requested"** (`O08`).
- **Expand map** → fullscreen interactive map with a round ✕ (`O11`); pins and route remain.
- **Timeline / People Involved** rows expand/collapse with a chevron.
- Toasts available: "Order refreshed", "Order cancellation requested" (and, from the shared order model, "Trip started", "Marked as delivered", "Receipt opened" — these belong to the driver/contractor apps and are **not** reachable by a client; do not build a start/deliver button in the client app).

| State | Screenshot |
|---|---|
| Top — status Assigned | `O01` |
| Scrolled (Route, Driver & Truck, Trip Summary) | `O02` |
| Lower (POD not required, Timeline, People) | `O03` `O04` |
| ⋯ menu | `O05` |
| Cancel dialog — empty | `O06` |
| Cancel dialog — id matched (button red) | `O07` |
| Cancellation toast | `O08` |
| Timeline expanded | `O09` |
| People Involved expanded | `O10` |
| Fullscreen map | `O11` |
| Pull — armed | `O12` |
| Pull — refreshing | `O13` |
| Refreshed toast | `O14` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/O01-order-details-assigned.jpg" width="210" alt="O01-order-details-assigned"><br><sub><b>O01</b><br>order details assigned</sub></td><td align="center" valign="top" width="25%"><img src="screens/O02-order-details-mid.jpg" width="210" alt="O02-order-details-mid"><br><sub><b>O02</b><br>order details mid</sub></td><td align="center" valign="top" width="25%"><img src="screens/O03-order-details-lower.jpg" width="210" alt="O03-order-details-lower"><br><sub><b>O03</b><br>order details lower</sub></td><td align="center" valign="top" width="25%"><img src="screens/O04-order-details-bottom.jpg" width="210" alt="O04-order-details-bottom"><br><sub><b>O04</b><br>order details bottom</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/O05-order-overflow-menu.jpg" width="210" alt="O05-order-overflow-menu"><br><sub><b>O05</b><br>order overflow menu</sub></td><td align="center" valign="top" width="25%"><img src="screens/O06-cancel-order-modal-empty.jpg" width="210" alt="O06-cancel-order-modal-empty"><br><sub><b>O06</b><br>cancel order modal empty</sub></td><td align="center" valign="top" width="25%"><img src="screens/O07-cancel-order-modal-matched.jpg" width="210" alt="O07-cancel-order-modal-matched"><br><sub><b>O07</b><br>cancel order modal matched</sub></td><td align="center" valign="top" width="25%"><img src="screens/O08-cancel-requested-toast.jpg" width="210" alt="O08-cancel-requested-toast"><br><sub><b>O08</b><br>cancel requested toast</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/O09-timeline-expanded.jpg" width="210" alt="O09-timeline-expanded"><br><sub><b>O09</b><br>timeline expanded</sub></td><td align="center" valign="top" width="25%"><img src="screens/O10-people-involved-expanded.jpg" width="210" alt="O10-people-involved-expanded"><br><sub><b>O10</b><br>people involved expanded</sub></td><td align="center" valign="top" width="25%"><img src="screens/O11-fullscreen-map.jpg" width="210" alt="O11-fullscreen-map"><br><sub><b>O11</b><br>fullscreen map</sub></td><td align="center" valign="top" width="25%"><img src="screens/O12-pull-to-refresh-armed.jpg" width="210" alt="O12-pull-to-refresh-armed"><br><sub><b>O12</b><br>pull to refresh armed</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/O13-pull-to-refresh-refreshing.jpg" width="210" alt="O13-pull-to-refresh-refreshing"><br><sub><b>O13</b><br>pull to refresh refreshing</sub></td><td align="center" valign="top" width="25%"><img src="screens/O14-refreshed-toast.jpg" width="210" alt="O14-refreshed-toast"><br><sub><b>O14</b><br>refreshed toast</sub></td></tr></table>

### 9.11 Activity — `T01`–`T04`

**Purpose:** all trips. Large title **"Activity"**, caption "Track and manage your shipments".

- **Tabs** (segmented control with sliding pill and count chips): **Active (1) · Completed (4) · Cancelled (2)**. Selection haptic on change.
- **Trip card** (white, radius 20): header — order-id chip (`FLT-4821`), status badge, price with chevron; "Truck used" block — vehicle image, UPPERCASE label, vehicle name, "Flatbed · 2,400 kg"; route with navy dot → blue dot, "+N stops" caption; meta row — calendar + date, clock + time. **Active** cards add a driver row (initials, name) and "ETA 24 min" in blue. **Completed / Cancelled** cards end with a dark full-width **Reorder** button. Tapping a card opens Trip details (9.12). The whole card is a button.
- **Empty state** (a tab with no trips) — **[specified state — mock-up]** `T04`: the empty tile + **"No trips found"** + caption **"You have no active deliveries right now."** (Active tab) or **"No completed trips to show."** / **"No cancelled trips to show."**

| State | Screenshot |
|---|---|
| Active tab | `T01` |
| Completed tab | `T02` |
| Cancelled tab | `T03` |
| Empty list | `T04` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/T01-activity-active.jpg" width="210" alt="T01-activity-active"><br><sub><b>T01</b><br>activity active</sub></td><td align="center" valign="top" width="25%"><img src="screens/T02-activity-completed.jpg" width="210" alt="T02-activity-completed"><br><sub><b>T02</b><br>activity completed</sub></td><td align="center" valign="top" width="25%"><img src="screens/T03-activity-cancelled.jpg" width="210" alt="T03-activity-cancelled"><br><sub><b>T03</b><br>activity cancelled</sub></td><td align="center" valign="top" width="25%"><img src="screens/T04-activity-empty-active.jpg" width="210" alt="T04-activity-empty-active"><br><sub><b>T04</b><br>activity empty active</sub></td></tr></table>

### 9.12 Trip details (+ Receipt) — `T05`–`T10`

**Layer:** full screen over Activity. Header: round Back, centred "Trip details" with the order id.
- **Map header** (route, quiet style).
- **Summary card:** title "{Vehicle} trip" (display 24), status badge, date · time, price (display 22), "Flatbed · Load 2,400 kg", and a **Receipt** button (receipt icon).
- **Route card** ("n STOPS"): PICKUP (time) → "n stops in between" → DROP-OFF.
- **Truck used card:** vehicle image, name, config, load.
- **Driver card** *(active trips only)*: initials, name, "ETA 24 min".
- **Reorder this trip** blue full-width button (completed and cancelled trips only).
- **Receipt sheet** (`T09`): title "Receipt" with the order id; rows **Date · Truck · Load · Stops · Status** and a bold **Total**; dismiss by backdrop tap or grabber drag.

| State | Screenshot |
|---|---|
| Active trip | `T05` `T06` |
| Completed trip (Reorder visible) | `T07` `T08` |
| Receipt sheet | `T09` |
| Cancelled trip | `T10` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/T05-trip-details-active.jpg" width="210" alt="T05-trip-details-active"><br><sub><b>T05</b><br>trip details active</sub></td><td align="center" valign="top" width="25%"><img src="screens/T06-trip-details-active-scrolled.jpg" width="210" alt="T06-trip-details-active-scrolled"><br><sub><b>T06</b><br>trip details active scrolled</sub></td><td align="center" valign="top" width="25%"><img src="screens/T07-trip-details-completed.jpg" width="210" alt="T07-trip-details-completed"><br><sub><b>T07</b><br>trip details completed</sub></td><td align="center" valign="top" width="25%"><img src="screens/T08-trip-details-completed-reorder.jpg" width="210" alt="T08-trip-details-completed-reorder"><br><sub><b>T08</b><br>trip details completed reorder</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/T09-receipt-sheet.jpg" width="210" alt="T09-receipt-sheet"><br><sub><b>T09</b><br>receipt sheet</sub></td><td align="center" valign="top" width="25%"><img src="screens/T10-trip-details-cancelled.jpg" width="210" alt="T10-trip-details-cancelled"><br><sub><b>T10</b><br>trip details cancelled</sub></td></tr></table>

### 9.13 Insights — `I01` `I02`

Large title **"Insights"**, caption **"Your logistics performance overview"**. Content, top to bottom:
1. **Completion-rate card** — UPPERCASE label "COMPLETION RATE", a circular ring (navy → blue stroke) that **draws in** to **81** with "% rate" under the number, and a blue-tint pill **"38 of 47 trips completed"**.
2. **Four stat cards** in a 2 × 2 grid — Total Trips **47** · Completed **38** · Pending **3** · Cancelled **6**; each has a tinted icon tile, a UPPERCASE caption and a display-face number that **counts up** from 0.
3. **Monthly trips** — label "MONTHLY TRIPS" and "Last 6 Months"; six rounded bars (Oct 5 · Nov 8 · Dec 6 · Jan 9 · Feb 7 · Mar 12) that **grow after a 500 ms delay**; the latest month's bar is highlighted in the navy-to-blue gradient, the others are light grey; month labels in caption face. (`I02` was captured mid-animation, so the bars are still short.)
4. **PERFORMANCE** list — icon tile + label + bold value: Avg. delivery time **42 mins** · Total distance **1,847 km** · Total spent **EGP 14,280**.

Read-only; no states other than loaded. A **Proposed** empty state (no trips yet) shows zeros and the empty tile with "Your insights will appear after your first trip."

<table><tr><td align="center" valign="top" width="25%"><img src="screens/I01-insights-top.jpg" width="210" alt="I01-insights-top"><br><sub><b>I01</b><br>insights top</sub></td><td align="center" valign="top" width="25%"><img src="screens/I02-insights-bottom.jpg" width="210" alt="I02-insights-bottom"><br><sub><b>I02</b><br>insights bottom</sub></td></tr></table>

### 9.14 Profile — `P01`–`P10`

**Signed-in (individual)** `P01`–`P04`, `P06`, `P07`
- Large title **"Profile"**.
- **Account card:** initials avatar (navy, 48 px), name (display 18), type badge **INDIVIDUAL** (blue tint) + "Since Jan 2026"; below, rows with icons: **email** (the address, or the blue link **"+ Add email address"** when none → opens the email sheet, 9.15) and **phone**.
- **SETTINGS** card (4 rows, each: icon tile, title, one-line caption, switch — all **on** by default):
  Push Notifications ("Trip updates and alerts") · Location Services ("Auto-detect pickup location") · Default POD ("Proof of delivery on all orders") · **Haptics** ("A small tap you can feel for tabs, switches and results"). Each switch fires a selection haptic; the Haptics switch applies immediately.
- **MORE** card: Saved Locations · Payment Methods · Help & Support · Terms & Privacy (icon tile, label, chevron). *These are placeholders in the prototype — no destination screens exist (**Decision needed**).*
- **Sign Out** (red text with icon, white card) → confirm sheet `P04`: **"Sign out?"** — "You'll need your phone number and a verification code to sign back in." — destructive **Sign Out**, secondary **Cancel**. Confirming (warning haptic) removes the account **and resets the intro**, returning to Welcome.
- **Business** `P05`: avatar initials from the business name, name = business name, caption "Business account · {contact}", badge **BUSINESS**; email always present (no add-email link).
- **Guest** `P08`–`P10`: no account card. A centred white card: blue-tint person icon tile, title **"You're browsing as a guest"**, caption "Create an account to save your details, track orders and book faster next time.", primary **Create Account** (opens the individual signup as a full-screen layer, `P10`), ghost **Exit guest mode** → confirm sheet `P09`: **"Exit guest mode?"** — "You'll go back to the welcome screen and any booking you started will be lost." — destructive **Exit**, secondary **Cancel**. Exiting resets the intro.

| State | Screenshot |
|---|---|
| Individual — top | `P01` |
| Individual — bottom (Sign Out) | `P02` |
| A switch turned off | `P03` |
| Sign-out confirm | `P04` |
| Business | `P05` |
| Individual without email | `P06` |
| Add-email sheet from Profile | `P07` |
| Guest | `P08` |
| Guest — exit confirm | `P09` |
| Guest — register layer | `P10` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/P01-profile-individual.jpg" width="210" alt="P01-profile-individual"><br><sub><b>P01</b><br>profile individual</sub></td><td align="center" valign="top" width="25%"><img src="screens/P02-profile-individual-bottom.jpg" width="210" alt="P02-profile-individual-bottom"><br><sub><b>P02</b><br>profile individual bottom</sub></td><td align="center" valign="top" width="25%"><img src="screens/P03-profile-switch-off.jpg" width="210" alt="P03-profile-switch-off"><br><sub><b>P03</b><br>profile switch off</sub></td><td align="center" valign="top" width="25%"><img src="screens/P04-sign-out-confirm.jpg" width="210" alt="P04-sign-out-confirm"><br><sub><b>P04</b><br>sign out confirm</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/P05-profile-business.jpg" width="210" alt="P05-profile-business"><br><sub><b>P05</b><br>profile business</sub></td><td align="center" valign="top" width="25%"><img src="screens/P06-profile-individual-no-email.jpg" width="210" alt="P06-profile-individual-no-email"><br><sub><b>P06</b><br>profile individual no email</sub></td><td align="center" valign="top" width="25%"><img src="screens/P07-profile-add-email-modal.jpg" width="210" alt="P07-profile-add-email-modal"><br><sub><b>P07</b><br>profile add email modal</sub></td><td align="center" valign="top" width="25%"><img src="screens/P08-profile-guest.jpg" width="210" alt="P08-profile-guest"><br><sub><b>P08</b><br>profile guest</sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/P09-guest-exit-confirm.jpg" width="210" alt="P09-guest-exit-confirm"><br><sub><b>P09</b><br>guest exit confirm</sub></td><td align="center" valign="top" width="25%"><img src="screens/P10-guest-register-overlay.jpg" width="210" alt="P10-guest-register-overlay"><br><sub><b>P10</b><br>guest register overlay</sub></td></tr></table>

### 9.15 Shared overlays

**Add your email (sheet)** — `H09`, `P07`
- **Purpose:** individuals sign up without an email; ask once, right before the **first booking** (or from Profile).
- **Layout:** sheet with a blue-tint mail icon tile, title **"Add your email"**, caption "For receipts and booking confirmations. You can skip this and add it later from your profile.", an email field (placeholder `you@example.com`, auto-focus, the whole sheet lifts above the keyboard), primary **Save & Continue** (disabled until the text contains "@"), ghost **Skip for now**.
- **Behaviour:** Save stores the email, closes (sheet drop, 240 ms), then continues into Booking. Skip closes and continues into Booking too. It is shown **at most once per session** and never to business accounts or guests. Backdrop tap = Skip.

**Confirm sheets** — Sign out, Exit guest mode, Cancel bidding: see 4.10.

**Toasts** — see 4.11.

**Receipt sheet**, **Schedule sheet**, **Adjust offer sheet**, **Cancel order dialog** — described in their screens.

---

## 10. Cross-cutting states

Mark: **B** = Built in the prototype (screenshot exists), **S** = Specified here, **P** = Proposed here. Build S and P with the same visual language (cards, empty-state tile, red text for errors, dark pill toasts).

| # | State | Where | Status | Behaviour / copy |
|---|---|---|---|---|
| 1 | Validation — disabled primary button | Every signup step, email sheet | **B** | Grey `#D8D9D4` button until the rule in the step table is met. |
| 2 | Wrong one-time code | Signup step 2 | **B** (`B05`) | Red caption under the boxes + error haptic; clears on edit. |
| 3 | Wrong file type | Business documents | **B** (`C06`) | "Please select a PDF file." |
| 4 | Upload in progress / done / removed | Business documents | **B** (`C07`–`C09`) | See 9.5. |
| 5 | Overloaded cargo | Business weight | **B** (`K35`) | Red ring + "Exceeds … capacity!" |
| 6 | Not enough monthly rental days | Rental monthly | **B** (`K28`) | Red-tint card "0 days selected — Select at least 10 working days…" |
| 7 | No search results | Pickup search | **B** (`K02`) | "No results found" row. |
| 8 | Max drop-offs | Step 1 | **B** | "Maximum 8 stops reached". |
| 9 | Empty — no active trip on Home | Home | **S** (`H05`) | Active Trip block omitted. |
| 10 | Empty — no recent trips | Home | **S** (`H06`) | Empty tile "No trips yet". |
| 11 | Empty — Activity tab | Activity | **S** (`T04`) | "No trips found" + tab-specific caption. |
| 12 | Empty — Insights | Insights | **P** | Zero values + empty tile. |
| 13 | Guest vs account | Home, Profile | **B** | See 9.6, 9.14. |
| 14 | Pull-to-refresh states | Order details | **B** (`O12`–`O14`) | Idle → armed → refreshing → toast. |
| 15 | Confirm destructive action | Sign out, Exit, Cancel bidding, Cancel order | **B** | Confirm sheet / typed dialog + warning haptic. |
| 16 | Map unavailable (key missing, service refuses, no network) | Every map | **B** (fallback) | The static street-map picture stays visible; no error text; everything else works. |
| 17 | **Offline** | App-wide | **P** | A slim banner under the status area: "You're offline" (navy pill, white text, 12.5 px). Booking can be filled but **Confirm Booking** and **Find drivers** show an inline error "No connection — check your network and try again." (red caption) and fire the **error** haptic. The banner disappears when back online. |
| 18 | **Request failed** (generic) | Any server call | **P** | Inline error card in the screen: tile with a red-tint warning icon, title "Something went wrong", caption "Please try again.", a **Retry** primary-dark button. Toast alternative for background refresh: "Couldn't refresh". |
| 19 | **Loading** | Lists and details | **P** | Skeleton blocks in `#F0F0EE` matching the final card shapes with a soft pulse (1.2 s); never a spinner alone. Initial map load shows the static picture, then the live map fades in over 300 ms. |
| 20 | **Location permission denied** | "Use current location" | **P** | Inline caption under the card "Location is off — turn it on in Settings, or search for an address." (no modal). |
| 21 | **Notification permission** | Profile → Push Notifications | **P** | If the OS denies it, the switch snaps back off and a toast "Notifications are blocked in Settings". |
| 22 | **No drivers respond** | Bidding searching | **P** | After 60 s with no offers: the placeholder row becomes "No drivers yet — try raising your fare" and an **Adjust** hint pulses once. |
| 23 | **Payment failed** | (Payment is "pay on delivery" today.) | **P** | If online payment is added: sheet "Payment didn't go through" with Try again / Change method + **error** haptic. |
| 24 | **Session ended** | Any | **P** | Return to Welcome with a toast "You've been signed out." and the intro is **not** reset. |

---

## 11. Build phases

Build in this order. Each phase ends with a demo on **three real phones of different sizes** (a small phone, a Pro Max, and a foldable if available) and a screenshot comparison against the IDs listed.

### Phase 0 — Foundations
Deliver: fonts bundled; colour/shape/spacing tokens (section 3); the single-column container and safe-area helpers (section 1); dynamic viewport height handling; on-device storage wrapper with failure tolerance; the haptics module with the five kinds and the Haptics setting (section 7); motion tokens and the Reduce-Motion switch (section 6); the "Mobile Only" gate keyed to **device type** (1.5).
Done when: a blank screen renders correctly at 320, 390, 440, 344 (fold cover) and 673 (fold open) widths, haptics fire from a test page on Android and iPhone, and the gate shows only on a real desktop. Match `A01`.

### Phase 1 — Component library
Deliver: everything in section 4, in a gallery screen for yourself.
Done when: every variant and every state (pressed, disabled, focused, error) is reachable in the gallery and honours Reduce Motion.

### Phase 2 — Shell and navigation
Deliver: start-up decision (5.1), the floating tab bar (4.12), instant tab switching, push / pop / modal / sheet transitions (6.3), scroll position restore.
Done when: tab switches are instant; push/pop match 6.3; Reduce Motion turns them into fades.

### Phase 3 — Onboarding
Deliver: Welcome (9.2), Intro walkthrough (9.3) including once-per-device logic and reset on removal, Individual signup (9.4), Business signup (9.5) with uploads.
Done when: `A02`–`A05`, `B01`–`B08`, `C01`–`C10` match, and signing out resets the intro.

### Phase 4 — Home
Deliver: map + draggable sheet (9.6) with exact snap behaviour, greeting logic, booking card, Active Trip card, Quick Select Vehicle panel, Recent Trips with map-hint tiles, the no-trip empty states.
Done when: `H01`–`H09` match, the sheet drag/flick rules pass on a real phone, and Home never shows markers on the map.

### Phase 5 — Booking
Deliver: the sheet with three snaps; steps 1–3 (individual) and 1–4 (business); pickup search, saved locations, drop-off stops with reorder and notes; schedule sheet; rental daily/monthly; review with price calculation and offer controls; guest register gate; email sheet.
Done when: `K01`–`K14`, `K25`–`K36` and `H09` match and the price maths in 8.2 matches the review totals.

### Phase 6 — Bidding and confirmation
Deliver: setup, searching with timed offers and live timer, accept, auto-accept, adjust sheet, cancel confirm, confirmation layer, Done → Home.
Done when: `K15`–`K24` match and a full booking can be completed end to end.

### Phase 7 — Order details
Deliver: everything in 9.10: map hero with ETA chip, status stepper, cold chain (all temperature states), route, driver & truck, summary, files & POD, timeline, people, ⋯ menu, typed cancel dialog, fullscreen map, pull to refresh, toasts.
Done when: `O01`–`O14` match.

### Phase 8 — Activity, Trip details, Insights
Deliver: 9.11–9.13 including empty states, receipt sheet, reorder button, count-ups.
Done when: `T01`–`T10`, `I01`–`I02` match.

### Phase 9 — Profile and account
Deliver: 9.14 and the shared overlays (9.15), sign-out and exit flows with intro reset.
Done when: `P01`–`P10` match.

### Phase 10 — States, polish and QA
Deliver: every row of section 10 (S and P), full motion and haptic pass (sections 6 and 7), accessibility pass, the responsive QA in section 12.
Done when: section 12's checklist is fully ticked on real devices.

---

## 12. QA checklist

**Devices (real, not only emulators):**
- [ ] Small phone (≤ 360 wide) · [ ] Standard phone · [ ] Pro Max / Ultra · [ ] Foldable cover · [ ] Foldable unfolded · [ ] A phone with a notch/Dynamic Island · [ ] A phone with gesture navigation · [ ] A phone with a home button.
- [ ] Portrait on all of them; landscape behaves per 1.5; app never shows the desktop gate on a phone or foldable.
- [ ] Largest system text size: no clipped buttons, no overlapping labels.
- [ ] On-screen keyboard open: focused field and primary button visible on every input screen (signup, pickup search, notes, weight, email, cancel-order input).
- [ ] Notch/cutout/hinge never covers a control.

**Behaviour:**
- [ ] Every screen in section 9 reachable and matching its screenshot; every state in section 10 reachable.
- [ ] Intro appears once; sign-out/exit resets it.
- [ ] Booking works for guest, individual (no email → email sheet), and business; price totals match 8.2.
- [ ] Bidding: offers arrive 1.8 s apart, auto-accept works, cancel/keep works, adjust works.
- [ ] All destructive actions confirm first.

**Motion:**
- [ ] Tab switch instant · push/pop · modal rise/drop · sheets · pills · switches match section 6.
- [ ] Reduce Motion on: everything fades in 160 ms, nothing slides or scales, no haptics.

**Haptics (record device + OS):**
- [ ] Android Chrome: each of the five kinds feels different (tick, tap, two quick taps, two firmer taps, three taps).
- [ ] iPhone iOS 17.4+ Safari and home-screen app: selection/light = 1 tap; success/warning/error = 2 taps. If silent: check System Haptics is on, the call is synchronous inside the touch handler, the hidden control is rendered (not display:none).
- [ ] Older iOS and desktop: silent, no error.
- [ ] Haptics off → silent everywhere; Reduce Motion on → silent.

**Accessibility:**
- [ ] Every control has a name; icon buttons have labels; the hidden haptics control is invisible to screen readers and keyboard focus.
- [ ] Contrast ≥ 4.5:1 for all text on its background; muted text `#626A76` on white passes.
- [ ] Focus order follows reading order; the sheet grabber is a labelled button.
- [ ] Arabic addresses render right-to-left inside their own block.

---

## 13. Decisions needed (summary)

1. **Phone vs desktop detection** — use device type, not width (1.5). Landscape: lock to portrait (recommended) or support.
2. **Continue-button gating** in Booking (9.7.8) and the weight overload (9.7.4).
3. **Profile "More" rows** (Saved Locations, Payment Methods, Help & Support, Terms & Privacy) have no destinations yet.
4. **Order details copy of driver/contractor actions** (Trip started / Marked as delivered) must not be exposed to clients.
5. **"Reorder"** buttons currently do nothing in the prototype; recommended: open Booking prefilled with that trip's route and vehicle.
6. **Real maps and data**: the prototype's data is sample-only. Replace gradually; keep the visuals identical.
7. **Localisation**: UI is English only; Arabic addresses must already render correctly. Plan for a full Arabic (right-to-left) translation.

---

## 14. Screenshot index (all 130 files)

| ID | File | Description |
|---|---|---|
| `A01` | `screens/A01-mobile-only-gate.jpg` | mobile only gate |
| `A02` | `screens/A02-welcome.jpg` | welcome |
| `A03` | `screens/A03-intro-1-book.jpg` | intro 1 book |
| `A04` | `screens/A04-intro-2-offers.jpg` | intro 2 offers |
| `A05` | `screens/A05-intro-3-follow.jpg` | intro 3 follow |
| `B01` | `screens/B01-ind-phone-empty.jpg` | ind phone empty |
| `B02` | `screens/B02-ind-phone-filled.jpg` | ind phone filled |
| `B03` | `screens/B03-ind-otp-empty.jpg` | ind otp empty |
| `B04` | `screens/B04-ind-otp-partial.jpg` | ind otp partial |
| `B05` | `screens/B05-ind-otp-wrong-error.jpg` | ind otp wrong error |
| `B06` | `screens/B06-ind-otp-correct-ready.jpg` | ind otp correct ready |
| `B07` | `screens/B07-ind-name-empty.jpg` | ind name empty |
| `B08` | `screens/B08-ind-name-filled.jpg` | ind name filled |
| `C01` | `screens/C01-biz-step1-empty.jpg` | biz step1 empty |
| `C02` | `screens/C02-biz-step1-filled.jpg` | biz step1 filled |
| `C03` | `screens/C03-biz-step2-empty.jpg` | biz step2 empty |
| `C04` | `screens/C04-biz-step2-filled.jpg` | biz step2 filled |
| `C05` | `screens/C05-biz-docs-empty.jpg` | biz docs empty |
| `C06` | `screens/C06-biz-docs-wrong-type-error.jpg` | biz docs wrong type error |
| `C07` | `screens/C07-biz-docs-uploading.jpg` | biz docs uploading |
| `C08` | `screens/C08-biz-docs-one-uploaded.jpg` | biz docs one uploaded |
| `C09` | `screens/C09-biz-docs-both-uploaded.jpg` | biz docs both uploaded |
| `C10` | `screens/C10-biz-review.jpg` | biz review |
| `H01` | `screens/H01-home-resting-individual.jpg` | home resting individual |
| `H02` | `screens/H02-home-open-top.jpg` | home open top |
| `H03` | `screens/H03-home-open-vehicles.jpg` | home open vehicles |
| `H04` | `screens/H04-home-open-recent-trips.jpg` | home open recent trips |
| `H05` | `screens/H05-home-no-active-trip.jpg` | home no active trip |
| `H06` | `screens/H06-home-no-recent-trips.jpg` | home no recent trips |
| `H07` | `screens/H07-home-resting-guest.jpg` | home resting guest |
| `H08` | `screens/H08-home-resting-business.jpg` | home resting business |
| `H09` | `screens/H09-add-email-modal.jpg` | add email modal |
| `I01` | `screens/I01-insights-top.jpg` | insights top |
| `I02` | `screens/I02-insights-bottom.jpg` | insights bottom |
| `K01` | `screens/K01-booking-step1-empty.jpg` | booking step1 empty |
| `K02` | `screens/K02-pickup-no-results.jpg` | pickup no results |
| `K03` | `screens/K03-pickup-search-results.jpg` | pickup search results |
| `K04` | `screens/K04-pickup-selected.jpg` | pickup selected |
| `K05` | `screens/K05-pickup-saved-locations.jpg` | pickup saved locations |
| `K06` | `screens/K06-dropoff-add-stop-open.jpg` | dropoff add stop open |
| `K07` | `screens/K07-dropoff-two-stops-full-sheet.jpg` | dropoff two stops full sheet |
| `K08` | `screens/K08-step2-choose-a-ride.jpg` | step2 choose a ride |
| `K09` | `screens/K09-step2-vehicle-selected.jpg` | step2 vehicle selected |
| `K10` | `screens/K10-schedule-modal.jpg` | schedule modal |
| `K11` | `screens/K11-schedule-chosen-summary.jpg` | schedule chosen summary |
| `K12` | `screens/K12-step3-review.jpg` | step3 review |
| `K13` | `screens/K13-step3-review-bid-price.jpg` | step3 review bid price |
| `K14` | `screens/K14-step3-bid-raised.jpg` | step3 bid raised |
| `K15` | `screens/K15-bidding-setup.jpg` | bidding setup |
| `K16` | `screens/K16-bidding-fare-lowered.jpg` | bidding fare lowered |
| `K17` | `screens/K17-bidding-auto-accept-on.jpg` | bidding auto accept on |
| `K18` | `screens/K18-bidding-searching-1-offer.jpg` | bidding searching 1 offer |
| `K19` | `screens/K19-bidding-searching-3-offers.jpg` | bidding searching 3 offers |
| `K20` | `screens/K20-bidding-cancel-confirm.jpg` | bidding cancel confirm |
| `K21` | `screens/K21-bidding-counter-offer-modal.jpg` | bidding counter offer modal |
| `K22` | `screens/K22-confirmation-confirming.jpg` | confirmation confirming |
| `K23` | `screens/K23-confirmation-confirmed.jpg` | confirmation confirmed |
| `K24` | `screens/K24-after-booking-back-on-home.jpg` | after booking back on home |
| `K25` | `screens/K25-guest-register-gate.jpg` | guest register gate |
| `K26` | `screens/K26-rental-daily.jpg` | rental daily |
| `K27` | `screens/K27-rental-daily-full-sheet.jpg` | rental daily full sheet |
| `K28` | `screens/K28-rental-monthly.jpg` | rental monthly |
| `K29` | `screens/K29-home-later-opens-schedule.jpg` | home later opens schedule |
| `K30` | `screens/K30-biz-step1.jpg` | biz step1 |
| `K31` | `screens/K31-biz-step2-vehicle-config.jpg` | biz step2 vehicle config |
| `K32` | `screens/K32-biz-step2-config-frozen.jpg` | biz step2 config frozen |
| `K33` | `screens/K33-biz-step3-weight-empty.jpg` | biz step3 weight empty |
| `K34` | `screens/K34-biz-step3-weight-850.jpg` | biz step3 weight 850 |
| `K35` | `screens/K35-biz-step3-weight-overloaded-error.jpg` | biz step3 weight overloaded error |
| `K36` | `screens/K36-biz-step4-review.jpg` | biz step4 review |
| `O01` | `screens/O01-order-details-assigned.jpg` | order details assigned |
| `O02` | `screens/O02-order-details-mid.jpg` | order details mid |
| `O03` | `screens/O03-order-details-lower.jpg` | order details lower |
| `O04` | `screens/O04-order-details-bottom.jpg` | order details bottom |
| `O05` | `screens/O05-order-overflow-menu.jpg` | order overflow menu |
| `O06` | `screens/O06-cancel-order-modal-empty.jpg` | cancel order modal empty |
| `O07` | `screens/O07-cancel-order-modal-matched.jpg` | cancel order modal matched |
| `O08` | `screens/O08-cancel-requested-toast.jpg` | cancel requested toast |
| `O09` | `screens/O09-timeline-expanded.jpg` | timeline expanded |
| `O10` | `screens/O10-people-involved-expanded.jpg` | people involved expanded |
| `O11` | `screens/O11-fullscreen-map.jpg` | fullscreen map |
| `O12` | `screens/O12-pull-to-refresh-armed.jpg` | pull to refresh armed |
| `O13` | `screens/O13-pull-to-refresh-refreshing.jpg` | pull to refresh refreshing |
| `O14` | `screens/O14-refreshed-toast.jpg` | refreshed toast |
| `P01` | `screens/P01-profile-individual.jpg` | profile individual |
| `P02` | `screens/P02-profile-individual-bottom.jpg` | profile individual bottom |
| `P03` | `screens/P03-profile-switch-off.jpg` | profile switch off |
| `P04` | `screens/P04-sign-out-confirm.jpg` | sign out confirm |
| `P05` | `screens/P05-profile-business.jpg` | profile business |
| `P06` | `screens/P06-profile-individual-no-email.jpg` | profile individual no email |
| `P07` | `screens/P07-profile-add-email-modal.jpg` | profile add email modal |
| `P08` | `screens/P08-profile-guest.jpg` | profile guest |
| `P09` | `screens/P09-guest-exit-confirm.jpg` | guest exit confirm |
| `P10` | `screens/P10-guest-register-overlay.jpg` | guest register overlay |
| `R-320x568-small-phone-1-home` | `screens/R-320x568-small-phone-1-home.jpg` | R-320x568-small-phone-1-home |
| `R-320x568-small-phone-2-booking` | `screens/R-320x568-small-phone-2-booking.jpg` | R-320x568-small-phone-2-booking |
| `R-320x568-small-phone-3-order` | `screens/R-320x568-small-phone-3-order.jpg` | R-320x568-small-phone-3-order |
| `R-344x882-fold-cover-1-home` | `screens/R-344x882-fold-cover-1-home.jpg` | R-344x882-fold-cover-1-home |
| `R-344x882-fold-cover-2-booking` | `screens/R-344x882-fold-cover-2-booking.jpg` | R-344x882-fold-cover-2-booking |
| `R-344x882-fold-cover-3-order` | `screens/R-344x882-fold-cover-3-order.jpg` | R-344x882-fold-cover-3-order |
| `R-360x640-compact-android-1-home` | `screens/R-360x640-compact-android-1-home.jpg` | R-360x640-compact-android-1-home |
| `R-360x640-compact-android-2-booking` | `screens/R-360x640-compact-android-2-booking.jpg` | R-360x640-compact-android-2-booking |
| `R-360x640-compact-android-3-order` | `screens/R-360x640-compact-android-3-order.jpg` | R-360x640-compact-android-3-order |
| `R-375x667-iphone-se-1-home` | `screens/R-375x667-iphone-se-1-home.jpg` | R-375x667-iphone-se-1-home |
| `R-375x667-iphone-se-2-booking` | `screens/R-375x667-iphone-se-2-booking.jpg` | R-375x667-iphone-se-2-booking |
| `R-375x667-iphone-se-3-order` | `screens/R-375x667-iphone-se-3-order.jpg` | R-375x667-iphone-se-3-order |
| `R-390x844-iphone-standard-1-home` | `screens/R-390x844-iphone-standard-1-home.jpg` | R-390x844-iphone-standard-1-home |
| `R-390x844-iphone-standard-2-booking` | `screens/R-390x844-iphone-standard-2-booking.jpg` | R-390x844-iphone-standard-2-booking |
| `R-390x844-iphone-standard-3-order` | `screens/R-390x844-iphone-standard-3-order.jpg` | R-390x844-iphone-standard-3-order |
| `R-412x915-large-android-1-home` | `screens/R-412x915-large-android-1-home.jpg` | R-412x915-large-android-1-home |
| `R-412x915-large-android-2-booking` | `screens/R-412x915-large-android-2-booking.jpg` | R-412x915-large-android-2-booking |
| `R-412x915-large-android-3-order` | `screens/R-412x915-large-android-3-order.jpg` | R-412x915-large-android-3-order |
| `R-430x932-iphone-pro-max-1-home` | `screens/R-430x932-iphone-pro-max-1-home.jpg` | R-430x932-iphone-pro-max-1-home |
| `R-430x932-iphone-pro-max-2-booking` | `screens/R-430x932-iphone-pro-max-2-booking.jpg` | R-430x932-iphone-pro-max-2-booking |
| `R-430x932-iphone-pro-max-3-order` | `screens/R-430x932-iphone-pro-max-3-order.jpg` | R-430x932-iphone-pro-max-3-order |
| `R-673x841-fold-open-1-home` | `screens/R-673x841-fold-open-1-home.jpg` | R-673x841-fold-open-1-home |
| `R-673x841-fold-open-2-booking` | `screens/R-673x841-fold-open-2-booking.jpg` | R-673x841-fold-open-2-booking |
| `R-673x841-fold-open-3-order` | `screens/R-673x841-fold-open-3-order.jpg` | R-673x841-fold-open-3-order |
| `R-844x390-landscape-phone-gate` | `screens/R-844x390-landscape-phone-gate.jpg` | R-844x390-landscape-phone-gate |
| `R-932x430-landscape-pro-max-gate` | `screens/R-932x430-landscape-pro-max-gate.jpg` | R-932x430-landscape-pro-max-gate |
| `T01` | `screens/T01-activity-active.jpg` | activity active |
| `T02` | `screens/T02-activity-completed.jpg` | activity completed |
| `T03` | `screens/T03-activity-cancelled.jpg` | activity cancelled |
| `T04` | `screens/T04-activity-empty-active.jpg` | activity empty active |
| `T05` | `screens/T05-trip-details-active.jpg` | trip details active |
| `T06` | `screens/T06-trip-details-active-scrolled.jpg` | trip details active scrolled |
| `T07` | `screens/T07-trip-details-completed.jpg` | trip details completed |
| `T08` | `screens/T08-trip-details-completed-reorder.jpg` | trip details completed reorder |
| `T09` | `screens/T09-receipt-sheet.jpg` | receipt sheet |
| `T10` | `screens/T10-trip-details-cancelled.jpg` | trip details cancelled |
