# Tawsil Operations Dashboard — Complete Build Specification

**Audience:** an AI coding agent (for example Claude Code) working for a different person, in any language or framework, who has never seen the original code.
**Purpose:** rebuild the **Tawsil Operations Dashboard** (the internal web app used by the Tawsil team) exactly as designed: every page, role, state, flow, modal and rule.
**This document is deliberately stack-neutral.** It describes what people see and what happens. It names no framework, library, language or file. Choose the stack yourself.

---

## 0. READ THIS FIRST — what you are building

### 0.1 This is a responsive web app (not a phone app, not a native app)

> **The Tawsil Dashboard is a browser-based internal tool.** It is **desktop-first** and **fully responsive**: it must work in a normal browser on **desktop monitors, laptops, tablets (portrait and landscape) and phones**. It is **not locked to mobile or to desktop**. There is no "unsupported device" screen.

Its sibling, the **client app**, is a different product (a mobile-only phone app with its own spec). Do not copy the client app's phone layout here. This dashboard's primary use is a person at a desk with a mouse, a keyboard and a wide screen, running a logistics operation all day. Phones and tablets are supported for checking status and acting on the go.

### 0.2 How to use this document

1. Read sections 0–8 once: platform rules, roles, design language, components, navigation, motion, rules and sample data.
2. Build in the order of the **phases in section 11**. Each phase lists what to build, which screenshots to match and when it is "done".
3. For each page, section 9 gives the purpose, layout, behaviour, **every state per role**, validation, copy and screenshots. Screenshots are in `screens/` next to this file and are referenced by ID (for example `OR-list-sales`).
4. Section 10 lists **cross-cutting states** (loading, empty, error, forbidden, offline, map unavailable).
5. Section 12 is the QA checklist.

### 0.3 About the screenshots

- All screenshots come from a working prototype in a browser. Desktop shots are **1440 × 900** at 1× density unless the file name says otherwise (`RW-…` files are other sizes — section 1.4). Tall pages are captured full-length where the file name ends in `-full`.
- Screenshots are **the visual source of truth**. Where this text and a screenshot disagree on spacing, colour or proportion, the screenshot wins; where they disagree on *behaviour*, the text wins.
- The prototype uses **sample data and no server** (874 orders, 12 clients, 6 contractors, 33 drivers, 42 vehicles, 4 monthly contracts). Every number in this document is sample data (section 8). Your build can keep it or connect services; the behaviour must not change.
- **Maps.** The prototype uses a map service. In the screenshots taken for this document **every map shows the fallback "Map unavailable" panel** because no map key was available in the capture environment. The *intended* map (route line, numbered pins, live vehicle dot) is described in 3.5 and 9.4; the Home "Coverage" heat-map (`HM-operations-top`) also shows the fallback in these screenshots — its heat layer and pickup dots are described in 3.5 and 9.1.
- A few screenshots are tall pages shrunk to fit the sheet — open the file for full size.

### 0.4 Status words used

| Word | Meaning |
|---|---|
| **Built** | Exists in the prototype and has a screenshot. Reproduce exactly. |
| **Specified** | Not visible in the prototype, but the intent is clear. Defined here. Build it. |
| **Proposed** | A sensible state the prototype lacks entirely (offline, server error…). Defined in section 10. |
| **Decision needed** | The prototype is ambiguous or inconsistent. A recommendation is given. |

---

## 1. Platform rules — web, every screen size

### 1.1 Who uses it, on what

Sales, Supply (allocation), Operations (follow-up), Admin and Executive staff, on office desktops and laptops most of the day; sometimes on a tablet on the warehouse floor or a phone on the move. Expect: multiple tabs open, large tables, long sessions, keyboard use, text zoom, high-DPI and standard displays.

### 1.2 Supported environments

- **Browsers:** current versions of Chrome, Edge, Safari and Firefox (desktop and mobile).
- **Input:** mouse, keyboard and touch all fully supported. Every action reachable by keyboard (Tab / Shift+Tab / Enter / Space / Escape / arrow keys in menus and selects). Visible focus ring on every interactive element.
- **Zoom / text size:** works at 200 % browser zoom and with larger OS text sizes without losing functions.

### 1.3 Layout model

| Width | Layout |
|---|---|
| **≥ 768 px** (tablet-landscape, laptop, desktop, large desktop) | Floating **sidebar** (256 px wide) on the left, always visible, sticky; content fills the remaining width (there is **no header row** on these widths — the page starts at the top, level with the sidebar). 12 px outer gap around everything on the grey canvas. |
| **< 768 px** (phones, small tablets portrait) | No permanent sidebar. A **top bar** (56 px, white, bottom border) holding only the **menu button** at the left. The sidebar becomes a **drawer** that slides in over the content with a dimmed scrim. Content gets 14 px side padding. |

- **The content area is fluid.** It has **no maximum width**: on very wide screens tables and charts simply get wider so they stay aligned with the sidebar and the header. (An earlier centred max-width layout made content drift away from the sidebar; do not reintroduce it.)
- Grids of cards (metric tiles, chart pairs) reflow: 4-up on wide screens, 2-up on medium, 1-up on narrow.
- Modals are centred cards (max width ≈ 560–720 px depending on content) with a dimmed scrim; on phones they use the full width minus a small margin and scroll internally.
- **Tall pages scroll the page** (not an inner area); the sidebar stays put on desktop.

### 1.4 Reference screenshots at other sizes

Home, Orders, an Order detail and the New Order modal were captured at six more widths. Match their *behaviour*.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-1920x1080-desktop-large-1-home.jpg" width="260" alt="RW-1920x1080-desktop-large-1-home"><br><sub><b>RW-1920x1080-desktop-large-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1920x1080-desktop-large-2-orders.jpg" width="260" alt="RW-1920x1080-desktop-large-2-orders"><br><sub><b>RW-1920x1080-desktop-large-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1280x800-laptop-1-home.jpg" width="260" alt="RW-1280x800-laptop-1-home"><br><sub><b>RW-1280x800-laptop-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1280x800-laptop-2-orders.jpg" width="260" alt="RW-1280x800-laptop-2-orders"><br><sub><b>RW-1280x800-laptop-2-orders</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-1024x768-small-laptop-ipad-landscape-1-home.jpg" width="260" alt="RW-1024x768-small-laptop-ipad-landscape-1-home"><br><sub><b>RW-1024x768-small-laptop-ipad-landscape-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1024x768-small-laptop-ipad-landscape-2-orders.jpg" width="260" alt="RW-1024x768-small-laptop-ipad-landscape-2-orders"><br><sub><b>RW-1024x768-small-laptop-ipad-landscape-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1024x768-small-laptop-ipad-landscape-3-order-detail.jpg" width="260" alt="RW-1024x768-small-laptop-ipad-landscape-3-order-detail"><br><sub><b>RW-1024x768-small-laptop-ipad-landscape-3-order-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1024x768-small-laptop-ipad-landscape-4-new-order-modal.jpg" width="260" alt="RW-1024x768-small-laptop-ipad-landscape-4-new-order-modal"><br><sub><b>RW-1024x768-small-laptop-ipad-landscape-4-new-order-modal</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-834x1112-ipad-portrait-1-home.jpg" width="260" alt="RW-834x1112-ipad-portrait-1-home"><br><sub><b>RW-834x1112-ipad-portrait-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-834x1112-ipad-portrait-2-orders.jpg" width="260" alt="RW-834x1112-ipad-portrait-2-orders"><br><sub><b>RW-834x1112-ipad-portrait-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-834x1112-ipad-portrait-3-order-detail.jpg" width="260" alt="RW-834x1112-ipad-portrait-3-order-detail"><br><sub><b>RW-834x1112-ipad-portrait-3-order-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-768x1024-tablet-portrait-2-orders.jpg" width="260" alt="RW-768x1024-tablet-portrait-2-orders"><br><sub><b>RW-768x1024-tablet-portrait-2-orders</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-390x844-phone-1-home.jpg" width="260" alt="RW-390x844-phone-1-home"><br><sub><b>RW-390x844-phone-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-390x844-phone-2-orders.jpg" width="260" alt="RW-390x844-phone-2-orders"><br><sub><b>RW-390x844-phone-2-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-390x844-phone-3-order-detail.jpg" width="260" alt="RW-390x844-phone-3-order-detail"><br><sub><b>RW-390x844-phone-3-order-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-390x844-phone-4-new-order-modal.jpg" width="260" alt="RW-390x844-phone-4-new-order-modal"><br><sub><b>RW-390x844-phone-4-new-order-modal</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-390x844-phone-5-nav-drawer-open.jpg" width="260" alt="RW-390x844-phone-5-nav-drawer-open"><br><sub><b>RW-390x844-phone-5-nav-drawer-open</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-768x1024-tablet-portrait-1-home.jpg" width="260" alt="RW-768x1024-tablet-portrait-1-home"><br><sub><b>RW-768x1024-tablet-portrait-1-home</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-768x1024-tablet-portrait-3-order-detail.jpg" width="260" alt="RW-768x1024-tablet-portrait-3-order-detail"><br><sub><b>RW-768x1024-tablet-portrait-3-order-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-768x1024-tablet-portrait-4-new-order-modal.jpg" width="260" alt="RW-768x1024-tablet-portrait-4-new-order-modal"><br><sub><b>RW-768x1024-tablet-portrait-4-new-order-modal</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-1920x1080-desktop-large-3-order-detail.jpg" width="260" alt="RW-1920x1080-desktop-large-3-order-detail"><br><sub><b>RW-1920x1080-desktop-large-3-order-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1920x1080-desktop-large-4-new-order-modal.jpg" width="260" alt="RW-1920x1080-desktop-large-4-new-order-modal"><br><sub><b>RW-1920x1080-desktop-large-4-new-order-modal</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1280x800-laptop-3-order-detail.jpg" width="260" alt="RW-1280x800-laptop-3-order-detail"><br><sub><b>RW-1280x800-laptop-3-order-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RW-1280x800-laptop-4-new-order-modal.jpg" width="260" alt="RW-1280x800-laptop-4-new-order-modal"><br><sub><b>RW-1280x800-laptop-4-new-order-modal</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/RW-834x1112-ipad-portrait-4-new-order-modal.jpg" width="260" alt="RW-834x1112-ipad-portrait-4-new-order-modal"><br><sub><b>RW-834x1112-ipad-portrait-4-new-order-modal</b></sub></td></tr></table>

**Known weaknesses of the prototype at narrow widths (Decision needed, recommendations in section 12):**
- Between **768 and ≈ 900 px** the sidebar still takes 256 px, so tables become cramped (cells wrap, the Truck and Pickup columns clip — see `RW-768x1024-tablet-portrait-2-orders`).
- Below **768 px** wide tables **scroll sideways** and clip columns (`RW-390x844-phone-2-orders`). Recommended: below 768 px show each row as a **card** (Order ID + status badge on the first line, client and contractor next, truck and pickup last, the row-actions menu at the top-right).

### 1.5 Responsive rules per component family

| Element | Rule |
|---|---|
| Page header | Title (24 px) and subtitle on the left; page actions (New Order, New Monthly Order, Add …) on the right; under 640 px actions wrap below the title and stay full-width-friendly. |
| Metric tiles | Four across ≥ 1100 px; two across 640–1100 px; one across below. Number never truncates (it may drop one type size). |
| Chart cards | Pair side by side ≥ 1100 px; stack below. Charts resize with their card and keep axis labels readable (hide every second label if crowded). |
| Tables | Fluid width; header row sticky within the card on tall lists; columns never wrap IDs mid-token on desktop; below 768 px switch to cards (recommended). |
| Filter bars | One row on desktop (search grows, selects keep their width); wraps to two rows on narrow screens. |
| Tabs | Horizontal; scroll sideways if they don't fit (never wrap). |
| Modals | Centred; wizard footers (Back / Next) stay visible while the body scrolls. |
| Drawers / popovers | Menus open under their trigger and flip upward near the bottom edge; never clip outside the viewport. |
| Touch targets | ≥ 40 px for icon buttons; row-action buttons keep a larger hit area than their icon. |

---

## 2. Product summary, roles and permissions

**Tawsil** is a truck-booking marketplace. Customers book trucks in the client app; this dashboard is where the Tawsil team **creates, allocates, follows and bills** those orders.

### 2.1 The workflow the roles follow

```
Sales creates an order  →  Supply allocates the pending queue (assigns contractor + driver + vehicle)
        →  Operations follows what is already moving (assigned / in progress)  →  Admin sees everything
Executive: looks at everything, changes nothing.
```

### 2.2 Roles and permissions (who sees and does what)

**A person's role comes from their signed-in account — nothing on screen lets them change it.** There is **no role dropdown, no "viewing as" control and no persona switch anywhere in the interface.** Each account carries exactly one role; the role scopes every list, every number, every insight tile and every button. The signed-in person's **name and role** are shown in the sidebar's account card (for example "Ahmed Khan — Sales · ahmed@tawsil.com").

> **Demo / QA aid only.** The prototype has no real sign-in, so its sample account is a *Sales* user, and opening any page with `?role=Supply` (or `Operations`, `Admin`, `Executive`) in the address bar previews another persona for that browser tab. This exists purely so reviewers can inspect each persona. **Do not build any visible control for it, and remove it when real sign-in exists.** Every role screenshot in this document is the same app opened as the named role.

**The five roles — who they are and what each cares about**

| Role | The person | Lands on | Sidebar | Orders list scope | Top-of-list insights focus on |
|---|---|---|---|---|---|
| **Sales** | Account managers who bring in and edit client business | Home | Home, Orders, Contractors, Clients, Resources, Monthly Orders, Settings | **All orders** | Their accounts, active clients, revenue and contract value, contracts ending soon |
| **Supply** | The allocation desk that matches orders to contractors, drivers and vehicles | Home | same as Sales | **Pending only** (the allocation queue) | What can be allocated now: pending and unassigned orders, waits, free drivers and vehicles, contractors with capacity |
| **Operations** | The follow-up desk for orders already moving | Home | same as Sales | **Assigned + In Progress only** | What is moving and what is late: trips under way, proof of delivery still open, licences to renew, contracts ending |
| **Admin** | Managers who run the system | **Command Center** | Command Center + all of the above | **All orders** | The whole picture: totals, margin, contract value |
| **Executive** | Founders / C-suite who look but do not touch | **Command Center** | Command Center + all of the above | **All orders** | The whole picture, read-only |

Sidebar badge on **Orders** = the number of orders in the role's scope (874 for Sales/Admin/Executive, 13 for Supply, 17 for Operations).

### 2.3 Permission matrix (apply everywhere)

✓ = allowed · — = not available (the control is **hidden**, not disabled) · † = see the note under the table

| Capability | Sales | Supply | Operations | Admin | Executive |
|---|:--:|:--:|:--:|:--:|:--:|
| Open **Command Center** (finance, coverage) | — | — | — | ✓ | ✓ |
| Open Home, Orders, Contractors, Clients, Resources, Monthly Orders, Settings | ✓ | ✓ | ✓ | ✓ | ✓ |
| See every order (otherwise only the role's scope, 2.2) | ✓ | — (Pending) | — (Assigned + In Progress) | ✓ | ✓ |
| Create an order / a monthly order (Home and Orders buttons) | ✓ | — | — | ✓ | — |
| **Assign** contractor / driver / vehicle | — | ✓ | — | ✓ | — |
| **Edit** an order (only while not Completed / Cancelled) | ✓ | ✓ | ✓ | ✓ | — |
| **Cancel** an order (only while not Completed / Cancelled) | ✓ | ✓ | ✓ | ✓ | — |
| Row action on the Home attention list | **Edit** | **Assign** | **Follow up / renew** | any | none |
| Add a client / contractor / driver / vehicle / saved location † | ✓ | ✓ | ✓ | ✓ | ✓ † |
| Deactivate or reactivate a driver / vehicle † | ✓ | ✓ | ✓ | ✓ | ✓ † |
| Edit own profile (Settings → Account) and notification switches | ✓ | ✓ | ✓ | ✓ | ✓ |
| See the Team tab | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Invite team members, change a member's role, remove a member** | — | — | — | ✓ | — |
| **Edit the rate card** (add / edit truck types) | — | — | — | ✓ | — |
| Everything is read-only | — | — | — | — | ✓ |

† **Decision needed:** the prototype shows the "Add …" buttons and the Monthly Orders screen's "New Monthly Order" button to **every** role, including Executive. The rule above says Executive is read-only everywhere, so **hide them for Executive** (recommended) and decide whether Operations should also lose them.

**Hard scopes, not UI hints:** a role never receives data outside its scope (a Supply user's Orders list simply does not contain In Progress orders), and every total, chart and insight tile is computed from the same scoped data.

### 2.4 What each role sees on each screen (summary)

| Screen | Sales | Supply | Operations | Admin | Executive |
|---|---|---|---|---|---|
| Home | Your accounts + revenue vs target; New Order / New Monthly Order | Contractor payables; "Pending allocation" list with **Assign** | Coverage heat-map; follow-up list | Operational charts, needs-attention list, New Order / New Monthly Order | Same as Admin, no buttons |
| Command Center | — | — | — | ✓ | ✓ |
| Orders | all, New Order | Pending only, no New Order | Assigned + In Progress only | all, New Order | all, read-only menu |
| Contractors / Clients / Resources / Monthly | full | full | full | full | full (read-only intent †) |
| Insight tiles (9.10) | accounts, revenue, active | allocatable now | moving / overdue | totals | totals |
| Settings → Rate Card / Team | view | view | view | **edit / invite** | view |

---

## 3. Design language

### 3.1 Brand and mood

Bright, calm and dense-but-readable. Pale canvas, white cards, navy text, one vivid blue for action. Heavy display type for page titles and numbers; a friendly sans for UI text; a typewriter-style mono for small captions and IDs. Rounded corners everywhere. The sidebar and content cards **float** on the grey canvas with a small gap (the "board" look).

### 3.2 Colour

| Token | Value | Use |
|---|---|---|
| Canvas | `#F5F5F3` | App background |
| Card | `#FFFFFF` | Cards, tables, inputs, sidebar |
| Navy | `#040033` | Main text, dark buttons, headings |
| Royal | `#0A0070` | Gradient partner for blue |
| Blue | `#1253FA` | Primary buttons, active nav, links, assigned status |
| Blue soft | `#EAF0FE` | Tinted icon tiles, light highlights |
| Blue mid | `#94B2FD` | Secondary chart series |
| Border | `#E8E8E5` | Card outlines, dividers, input borders |
| Tile | `#F0F0EE` | Neutral tiles, empty states, skeletons |
| Grey | `#D8D9D4` | Disabled fills |
| Muted text | `#626A76` | Captions, secondary text |
| Nav background | `#FAFAF8` | Subtle nav surfaces |
| Status — Pending | `#D97706` (amber) | Pending badges, bars |
| Status — Assigned | `#1253FA` (blue) | Assigned badges |
| Status — In Progress | `#22C55E` (green) | In Progress badges |
| Status — Completed | `#16803C` (dark green) | Completed badges |
| Status — Cancelled | `#DC2626` (red) | Cancelled badges, destructive buttons |
| Scrim | `rgba(4,0,51,0.4)` | Behind modals and the mobile drawer |

Status badges are a **pill with a tinted background of the status colour at ≈ 12 % and text in the full colour** (see `OR-list-sales`). Active nav item = blue-to-royal vertical gradient with white text and a thin blue ring.

### 3.3 Typography

| Role | Family | Use |
|---|---|---|
| Heading | **Archivo Black** | Page titles, big numbers (KPIs), card titles |
| Sub | **Archivo** (400/500/600/700) | UI text: nav, buttons, table cells, labels |
| Mono | **Courier Prime** | Captions, section labels (UPPERCASE, tracked), IDs, timestamps, numeric cells |

Scale: Title-1 24/34 (page titles) · Title-2 20/26 · Title-3 18/26 · Headline 16/22 · Body 14/20 · Body-2 13/18 · Caption 11–12. Numbers in tables and KPIs use the mono or heading face and are right-aligned in numeric columns.

### 3.4 Shape, spacing, elevation

- Radii: inputs and buttons 10 px; cards 16–24 px; the sidebar 24 px; pills fully round; icon tiles 10–12 px.
- Spacing rhythm: 4 · 8 · 12 · 16 · 24. Canvas gap 12 px (≥ 768 px). Card padding 16–24 px. Grid gaps 12–16 px.
- Elevation: cards are flat with a 1 px border; menus/popovers and modals use a soft layered shadow; the selected nav item has a 1 px blue ring plus an inner top highlight.
- Icons: a rounded outline icon set (**outline when inactive, filled when selected**). Sizes 14–20 px; 20 px in the sidebar.

### 3.5 Map treatment

- Quiet street map: pale land `#F5F5F3`, water `#DCE6F2`, no business or transit icons.
- **Order maps:** white 9 px route line with a blue 5 px line on top; **start** = round navy dot with white ring; **end** = rounded-square blue block; intermediate stops = small white-ring dots; **vehicle** = blue dot with a faint translucent radius circle. Framing leaves padding for any overlay so no stop is hidden under it.
- **Coverage heat-map:** the same quiet map with a **heat layer** (blue → yellow → red intensity) and small blue dots for pickup points; a side panel lists the busiest zones (`HM-operations-top`).
- If the map cannot load, show a pale panel with the mono caption **"Map unavailable"** and keep everything else working.
- A faint **dotted 3D globe** sits behind the Command Center's KPI tiles (decorative).

---

## 4. Component library

Build once; reuse everywhere.

| Component | Spec |
|---|---|
| **Sidebar** | 256 px floating white card, radius 24, border, sticky (full height minus the canvas gap). Top: Tawsil logo. Divider. Section label "NAVIGATION" (mono caps). Nav items (44 px tall, radius 10): icon + label (+ optional count badge). Selected item: blue-to-royal gradient, white text, filled icon. Hover: `#F5F5F3`. Bottom: current user block (initials avatar "AK", name, then **role · email** in mono). Drawer on phones (slides 300 ms, scrim, close ✕ at the top-right). |
| **Top bar (< 768 only)** | White, 56 px, border-bottom, only the menu button at the left. On wider screens there is **no header row**. |
| **Insight strip** | Four metric tiles (2 × 2 below 1024 px, 4 across from 1024 px): tinted icon tile, label (13 px muted), big number (heading face), optional one-line mono hint (wraps to two lines). Sits directly under a list page's header. See 9.10. |
| **Page header** | Title (24 px heading face, navy) + one-line subtitle (13 px muted) left; actions right. Sub-pages show a small "← Back to Orders" link above the title. |
| **Metric tile** | White card, 16 px padding: icon tile (tinted), label (13 px muted), big number (heading face 28 px), optional delta chip ("+0 vs yesterday", "+93.1%" in green on soft green). |
| **Chart card** | White card with title (16 px), subtitle (12 px muted) and the chart. Line chart (soft area fill, dashed comparison line), bar chart (rounded bars with value labels), horizontal ranked bars, donut, segmented bar with legend. Tooltips on hover/tap. |
| **Data table** | White card, 1 px outer border, header row (muted 13 px labels), rows 52–56 px high separated by 1 px `#F0F0EE`, hover tint, mono for IDs/dates/numbers. Right-aligned numeric columns. Row-actions trigger (⋯) at the far right. Empty result: centred "No … match your filters" with an icon tile. "Showing top 5 of N" caption and a blue "See all" link on summary tables. |
| **Filter bar** | A search field with magnifier (grows) + selects (Status, Trip Type, Contractor…) + a Sort select. Selects are button + listbox popovers. |
| **Select / dropdown** | White button, border, chevron; popover list with check on the chosen option; keyboard operable. |
| **Tabs** | Underlined text tabs (blue underline on the active one), or pill segmented control inside cards. |
| **Status badge** | See 3.2. Order statuses: Pending, Assigned, In Progress, Completed, Cancelled. Entity statuses: Active (green), Inactive (grey). Monthly contract: DRAFT / ACTIVE / COMPLETED (uppercase mono). |
| **Buttons** | **Primary** blue, white text, radius 10, height 36–40, optional leading icon. **Secondary** white with border. **Destructive** red fill (or red outline + red text for quiet variants). **Ghost** text only. **Icon button** 32–40 px square. Disabled = grey fill. |
| **Text field / textarea / date / time / number** | Label above (13 px, with a red `*` when required and an "INTERNAL" badge for staff-only fields), field below (white, 1 px border, radius 10, 40 px high; focus = blue border + soft ring); error text under the field in red. |
| **File upload field** | A dashed/outlined row "Upload PDF" with an upload icon; after choosing shows the file name and a remove ✕; only PDF accepted. |
| **Toggle** | Standard switch (blue when on). |
| **Chip multi-select** | Wrapped pills; selected = blue border + soft blue fill + check; used for Cargo Type. |
| **Truck type grid** | Cards for Dababa / Jumbo / Suzuki Van / Trailer with an illustration; selected = blue border. |
| **Calendar** | Month grids; single-date or multi-date selection; executed/pending day markers on monthly contracts. |
| **Progress bar** | 8 px track `#F0F0EE`, gradient fill navy → blue; used for contract progress. |
| **Stepper** | Segmented bar of 5 segments (the done/current ones blue) with "Step n / N" and the step title; used in the New Order wizard. |
| **Modal** | Centred white card (radius 20), title row with ✕, body, footer with Cancel (secondary, left) and the primary action (right). Scrim behind; scroll lock; focus trapped; **Cancel** closes it (Escape is not relied upon in the prototype — support both). |
| **Row-actions menu** | A ⋯ button opens a small popover (220 px): **View order · Assign driver · Edit order**, a divider, **Cancel order** in red. Items appear by role/status (see 9.3). |
| **Timeline / status stepper** | Horizontal 4-step progress (Pending → Assigned → In Progress → Completed) with each reached step's timestamp and actor; unreached steps say "Upcoming". |
| **Empty state** | Centred 40–64 px tinted icon tile, bold title, muted one-line caption (e.g. "No bids yet — Bids from contractor drivers will appear here once live bidding opens."). |
| **Info/notice row** | Muted rounded row with an icon, used for notes like "Viewing only — the rate card can be edited by Admins." |

---

## 5. App map and navigation

### 5.1 Routes

| Path | Page | Who sees the nav item |
|---|---|---|
| `/` | Redirects: Executive/Admin → `/command-center`; everyone else → `/home` | — |
| `/command-center` | Command Center | Executive, Admin |
| `/home` | Home | all |
| `/orders` | Orders list | all |
| `/orders/:orderId` | Order detail | all |
| `/contractors`, `/contractors/:id` | Contractors list / detail | all |
| `/clients`, `/clients/:id` | Clients list / detail | all |
| `/resources` | Resources (drivers and vehicles) | all |
| `/monthly-orders`, `/monthly-orders/:id` | Monthly orders list / detail | all |
| `/settings` | Settings | all |

- Contractor, client and monthly-contract rows open their detail when the name/row is clicked. **Orders** open through the row's ⋯ menu → **View order** (clicking the order id alone does nothing in the prototype — **Decision needed:** make the whole row open the order). Detail pages have a "← Back to …" link that returns to the list **with its filters preserved**.
- An error boundary wraps the page area: a failing page shows an error card (section 10) while the sidebar keeps working.
- The page title and the sidebar selection always agree with the route.

### 5.2 Page transitions

None are required: routes swap instantly. (A short 150–200 ms fade-in of the content area is acceptable.) Modals fade/scale in (see 6).

---

## 6. Motion specification

Restrained and functional — this is a work tool, not a showpiece. **Motion explains state change and never delays work.**

| Element | Motion |
|---|---|
| Sidebar drawer (phones) | Slides in from the left over **300 ms ease-in-out**; the scrim fades in at the same time. Closing reverses. |
| Nav item hover / selection | Background colour cross-fade ≈ 150 ms. |
| Buttons / icon buttons | Small press: scale to ≈ 0.9–0.97 for 100–200 ms; colour transitions ≈ 150 ms. |
| Modals | Scrim fades ≈ 200 ms; the card fades and rises ≈ 8–12 px over ≈ 200 ms (ease-out). Closing is quicker (≈ 150 ms). |
| Popovers / menus | Fade + 4 px slide, ≈ 150 ms. |
| Charts | Lines draw / bars grow on first appearance ≈ 600–800 ms; hover tooltips follow the pointer without lag. |
| Progress bars | Width eases ≈ 600–1000 ms. |
| Count-ups | Optional on KPI numbers (≈ 800 ms) — never on tables. |

- **Reduce Motion** (the OS setting): remove slides, scales, chart draw-ins and count-ups; keep a 100 ms opacity fade where something appears. The drawer simply appears.
- Focus changes and validation messages appear **instantly**.

---

## 7. Domain model and business rules

### 7.1 Entities

| Entity | Key fields |
|---|---|
| **Client** | name, email, phone, tax number, registration number, active/inactive, created date, sales rep, saved locations (name, address, lat/lng, tags, contact) |
| **Contractor** | name, national ID, email, phone, first/last name, active; owns **drivers** and **vehicles** |
| **Driver** | name, contractor, email, phone, licence number + expiry, rating (0–5), total trips, active |
| **Vehicle** | plate (Arabic-letter plates are normal, e.g. "ع ه 1759"), contractor, truck type, licence expiry, specs (max weight t, year, length m, width m), active |
| **Truck type** (rate card) | base class (Dababa, Jumbo, Suzuki Van, Trailer) × configuration (Box, Open, Refrigerated, Flatbed), requires temperature control, capacity min/max (t), allowed cargo types, **daily rent (EGP)**, **price per km (EGP)**, optional flag + note |
| **Order** | id (`TWL-2026-009477`), client, optional contractor/driver/vehicle, **status**, trip type, truck type, pickup date-time, cargo types, weight (kg), hours, client note, supply note (internal), proof-of-delivery required/uploaded, **waypoints**, **status history**, created date, optional monthly-contract link, optional bidding info |
| **Waypoint** | name, type (Pickup / Dropoff), address, lat/lng, contact name/phone, special instructions |
| **Status history entry** | timestamp, from-status, to-status, note, actor (System / Sales / Supply / Operations / person) |
| **Bidding info** | total bids, deadline, winning bid, bids (driver name, amount EGP, submitted at) |
| **Monthly order (contract)** | id (`MOT-2026-000112`), client, optional contractor, truck type, daily pickup time, list of dates, executed dates, cargo types, weight/hours, distance km, waypoints, **client price/day (gross)**, **contractor price/day (net)**, **VAT %**, status Draft / Active / Completed |
| **Team member** | name, email, role, status (Active / Invited), since |

### 7.2 Order status rules

- Statuses: **Pending → Assigned → In Progress → Completed**, or **Cancelled** from any non-final state.
- A **Pending** order has no contractor, driver or vehicle *by construction* (the list may still show a *suggested* contractor in the Contractor column; "Unassigned" means none).
- **Assign** (Supply/Admin): choose contractor → driver (list shows each driver's active-order count, e.g. "Fady D. — 1 active order(s)") → vehicle (only that contractor's available vehicles), or tick **Manual assignment (phone-coordinated)** to record an assignment made outside the system. Confirming moves the order to **Assigned** and adds a history entry (actor = the role).
- **Cancel** moves the order to **Cancelled** with a history note (from the Orders list: "Cancelled from Orders list"). It is immediate in the prototype (**Decision needed**: add a confirmation).
- **Edit / Cancel** are hidden for Completed/Cancelled orders and for the Executive role.
- **Proof of delivery:** an order may require it; "POD pending" / "POD uploaded" shows in the Delivery card. An **In Progress** order whose POD is overdue appears in "Needs attention".

### 7.3 "Needs attention" reasons

| Reason | When | Shown to |
|---|---|---|
| **stalled-pending** | A Pending order has waited for allocation too long ("Awaiting Supply allocation", with the age, e.g. "61h 2m") | Sales (Edit), Supply (Assign), Admin, Executive |
| **pod-missing** | A moving order is past its delivery without proof ("Proof of Delivery overdue by 62h 2m") | Sales (Edit), Operations, Admin, Executive |
| **monthly-renewal** | A monthly contract is near its last executed day | Sales (Edit), Operations, Admin, Executive |

Supply's version is titled **"PENDING ALLOCATION"** and shows only stalled-pending items with an **Assign** button; Sales/Admin/Executive see **"NEEDS ATTENTION"** (Sales rows show **Edit**; Executive rows show no action).

### 7.4 Money rules (Command Center and role snapshots)

- All figures are **accrued, invoiceable amounts from completed orders**, in **EGP**.
- **Client receivables** = what is billed to clients **including VAT**. **Contractor payables** = what is owed to contractors. **Company earnings** = receivables − payables − VAT (shown as a percentage of receivables, e.g. "Kept — 19 % of receivables"). **Taxes (VAT)** = VAT held for the tax authority.
- Per client row: Orders · Subtotal · VAT · Total due. Per contractor row: Orders · **Earned this period** (filtered) · **All time (unfiltered)** (never narrowed by the filters; a footnote says so).
- Filters: **Period** (Whole year, or a single month) × **Year** (2026, 2025) × **Client** × **Contractor**.
- **Monthly contract pricing:** client price/day gross, contractor price/day net, **company margin/day = client gross − contractor net** (sample: client 1,792 − contractor 1,400 = margin 392; the contract also records **VAT 14 %**). One order is **spawned per executed day** ("MOT-2026-000112-D01 · MONTHLY · 1").
- **Sales target** (Home snapshot): a revenue target for the period; "Target progress" bar shows revenue ÷ target, capped at 100 % visually.

### 7.5 Sample data summary

874 orders (13 Pending, 9 Assigned, 8 In Progress, 837 Completed, 7 Cancelled) · 12 clients (1 inactive) · 6 contractors · 33 drivers · 42 vehicles (23 Available, 7 Assigned, 8 In Progress, 4 Inactive) · 4 monthly contracts (MOT-2026-000088 Nestlé 230/232, MOT-2026-000112 Carrefour 46/60, MOT-2026-000098 Spinneys 90/90 completed, MOT-2026-000104 Cairo Poultry 15/45) · 12 truck-type configurations · 39 cargo types · 7 team members + 1 pending invite. Currency EGP; dates formatted `30 Nov 2026, 21:00`; locales mix English UI with Arabic place names and plates.

---

## 8. Shell: sidebar and account (every page)

- **Desktop (≥ 768 px):** sidebar left, content fills the rest, no header row — `HM-sales-top`.
- **Phone (< 768 px):** top bar with a menu button; the sidebar is a drawer — `RW-390x844-phone-1-home`, `RW-390x844-phone-5-nav-drawer-open`.
- **No role control.** The role belongs to the signed-in account (2.2). The sidebar's account card shows the person's name and **role · email**; the Command Center item exists only for Admin and Executive (`HM-admin-top`, `HM-executive-top`); the Orders badge shows the scope count.

<table><tr><td align="center" valign="top"><img src="screens/HM-admin-top.jpg" width="260" alt="HM-admin-top"><br><sub><b>HM-admin-top</b></sub></td><td align="center" valign="top"><img src="screens/HM-supply-top.jpg" width="260" alt="HM-supply-top"><br><sub><b>HM-supply-top</b></sub></td><td align="center" valign="top"><img src="screens/HM-executive-top.jpg" width="260" alt="HM-executive-top"><br><sub><b>HM-executive-top</b></sub></td><td align="center" valign="top"><img src="screens/RW-390x844-phone-5-nav-drawer-open.jpg" width="260" alt="RW-390x844-phone-5-nav-drawer-open"><br><sub><b>RW-390x844-phone-5-nav-drawer-open</b></sub></td></tr></table>

---

## 9. Pages, flows and every state

Conventions: "primary action" = the blue button; "modal" = centred dialog; per-role differences are called out in tables.

### 9.1 Home — `HM-*`

**Purpose:** one page, a different **slice per role**, answering "what needs me right now?".

**Top of the page — a role snapshot (differs by role):**

| Role | Page subtitle / top block | Screenshot |
|---|---|---|
| **Sales** | "Your orders at a glance." Actions **New Order** (primary) and **New Monthly Order** (secondary). Block **"Your accounts"** — "{rep}'s open accounts, this period": Period + Year selects; tiles **Revenue generated** (1,925,341.44 EGP, "From 5 open accounts · 515 orders · 3,738.53 avg") and **Target** (500,000.00 EGP, "Whole year 2026 goal"); a **Target progress** bar ("1,925,341.44 of 500,000.00 (100 %)"); table **Your accounts · Whole year 2026** — "Showing top 5 of 5": Client · Orders · Subtotal · VAT · Total due. | `HM-sales-top`, `HM-sales-full` |
| **Supply** | "Orders waiting on allocation." Block **"Contractor payables"** — "Contractor payables for the period": Period, Year, **Contractor filter**; tiles **Contractor payables** (2,073,250.00 EGP "Owed out to contractors · 801 orders this period") and **Avg payable per contractor** (345,541.67 "6 contractors with orders this period"); table **Contractors · Whole year 2026** (top 5 of 6, "See all"): Contractor · Orders · Earned this period · All time (unfiltered); footnote that "All time" ignores the filters. | `HM-supply-top` |
| **Operations** | Subtitle "What needs follow-up right now." Block **"Coverage"** — "Where this period's orders went": Period + Year, then a **heat-map** with pickup dots and a side panel: **ZONES COVERED 31 zones** ("Distinct areas touched by orders · Whole year 2026"), a colour legend (Fewer orders → More orders), and **Busiest zones** (Sadat City, Qena, Amreya, Heliopolis, New Cairo) as selectable rows with bars; selecting a zone highlights it. | `HM-operations-top` |
| **Admin** | "What needs your attention right now." Actions New Order + New Monthly Order. No role snapshot (the Command Center holds finance). | `HM-admin-top` |
| **Executive** | Same as Admin but **no action buttons**. | `HM-executive-top` |

**Then, for every role (below the snapshot):**
1. **Four metric tiles:** **Pending Orders** (13), **Active Orders** (8), **Available Drivers** (16), **Completed Today** (2 with a delta chip "+0 vs yesterday").
2. **Order Volume** card: line chart of orders per day for **this week vs last week** (day-aligned, Tue … Mon), headline **56** with a delta chip (**+93.1 %**) and "29 last week"; legend "This week / Last week" (solid vs dashed line).
3. **Orders by Status** card: "874 total orders", a segmented bar and a legend with counts — Pending 13 · Assigned 9 · In Progress 8 · Completed 837 · Cancelled 7 (status colours).
4. **When Problems Happen** — "Open issues by time of day": six 4-hour buckets (12–4am … 8pm–12am) as amber bars with counts.
5. **Where Problems Happen** — "Top pickup locations with open issues": ranked horizontal bars with counts (Domty Cold Storage — Obour 3 …).
6. **Attention list** (title and rows depend on the role — see 7.3):
   - Sales / Admin / Executive: **NEEDS ATTENTION** — rows: order id (mono), status badge, client, reason ("Proof of Delivery overdue by 62h 2m", "Awaiting Supply allocation"), age ("63h 2m"), then **Edit** (Sales) / nothing (Executive) / the role's action (Admin).
   - Supply: **PENDING ALLOCATION** — stalled-pending rows with a blue **Assign** button (opens the Assign Driver modal, 9.4).
   - Operations: follow-up rows for missing proof of delivery and monthly renewals (`HM-operations-attention-bottom`).
   - **Empty states:** "Nothing needs attention right now." and, for the problems charts, "No open problems right now." (Built text; show with the empty tile).

| State | Screenshot |
|---|---|
| Sales — top / full | `HM-sales-top` `HM-sales-full` |
| Supply — top / full / list | `HM-supply-top` `HM-supply-full` `HM-supply-attention-bottom` |
| Operations — top / full / list | `HM-operations-top` `HM-operations-full` `HM-operations-attention-bottom` |
| Admin — top / full | `HM-admin-top` `HM-admin-full` |
| Executive — top / full | `HM-executive-top` `HM-executive-full` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-sales-top.jpg" width="260" alt="HM-sales-top"><br><sub><b>HM-sales-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-sales-full.jpg" width="260" alt="HM-sales-full"><br><sub><b>HM-sales-full</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-supply-top.jpg" width="260" alt="HM-supply-top"><br><sub><b>HM-supply-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-supply-full.jpg" width="260" alt="HM-supply-full"><br><sub><b>HM-supply-full</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-supply-attention-bottom.jpg" width="260" alt="HM-supply-attention-bottom"><br><sub><b>HM-supply-attention-bottom</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-operations-top.jpg" width="260" alt="HM-operations-top"><br><sub><b>HM-operations-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-operations-full.jpg" width="260" alt="HM-operations-full"><br><sub><b>HM-operations-full</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-operations-attention-bottom.jpg" width="260" alt="HM-operations-attention-bottom"><br><sub><b>HM-operations-attention-bottom</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/HM-admin-top.jpg" width="260" alt="HM-admin-top"><br><sub><b>HM-admin-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-admin-full.jpg" width="260" alt="HM-admin-full"><br><sub><b>HM-admin-full</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-executive-top.jpg" width="260" alt="HM-executive-top"><br><sub><b>HM-executive-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/HM-executive-full.jpg" width="260" alt="HM-executive-full"><br><sub><b>HM-executive-full</b></sub></td></tr></table>

### 9.2 Command Center (Admin, Executive) — `CC-*`

**Purpose:** the executive money view. Title **"Command Center"**, subtitle "Accrued, invoiceable figures from completed orders."

- **Filter row:** PERIOD (Whole year / January … December) · year (2026, 2025) · CLIENT FILTER (All clients / each client) · CONTRACTOR FILTER (All contractors / each contractor).
- **Four KPI tiles** (with a faint dotted globe behind them): **Client receivables** 3,025,286.40 EGP ("Billed to clients, VAT included · 801 orders · 3,776.89 avg"); **Contractor payables** 2,073,250.00 ("Owed out to contractors"); **Company earnings** 580,510.00 ("Kept — 19 % of receivables"); **Taxes (VAT)** 371,526.40 ("Held for the tax authority").
- **Monthly trend · 2026** — "Receivables, payables and VAT across the year": four-series line chart (Jan … Nov) with a legend.
- **Where it splits** — "Every pound billed, accounted for": segmented bar and legend — Contractor payables 69 % · Company earnings 19 % · Taxes (VAT) 12 %.
- **Area coverage** — "Share of orders by area": donut with the selected zone's share in the middle (e.g. "11 % Sadat City") and a ranked legend: Sadat City 265 · 11 %, Qena 265 · 11 %, Amreya 265 · 11 %, Heliopolis 161 · 7 %, New Cairo 156 · 7 %, **Other (26) 1,219 · 52 %**. Hovering/selecting a slice or row highlights both.
- **Clients · Whole year 2026** table — "Showing top 5 of 11" + **See all**: Client · Orders · Subtotal · VAT · Total due (e.g. Nestlé Egypt 265 · 880,896.00 · 123,325.44 · 1,004,221.44).
- **Contractors · Whole year 2026** table — "Showing top 5 of 6" + **See all**: Contractor · Orders · **Earned this period** · **All time (unfiltered)**; footnote: "All time (unfiltered): everything this contractor has ever earned — never narrowed by the filters above."
- **States:** default; filtered (every tile, chart and table recomputes; if a filter combination has no completed orders show zeros and "No completed orders for this selection"); Executive and Admin see the same page (read-only for both).

<table><tr><td align="center" valign="top" width="25%"><img src="screens/CC-top.jpg" width="260" alt="CC-top"><br><sub><b>CC-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CC-full.jpg" width="260" alt="CC-full"><br><sub><b>CC-full</b></sub></td></tr></table>

### 9.3 Orders — list — `OR-*`

**Purpose:** the working list of orders in the **role's scope** (7.2). Title **"Orders"**.

- **Subtitle** (count in scope): Sales/Admin/Executive "874 total orders"; Supply "13 orders awaiting allocation"; Operations "17 orders in progress".
- **Insight strip** directly under the header (9.10): Sales/Admin/Executive see Total orders · Pending · In motion · Completed; Supply sees Pending · No contractor yet · Waiting over 24h · Longest wait; Operations sees In motion · On the road · Assigned, not started · Proof of delivery open.
- **Page action:** **New Order** (primary, top-right) — **Sales and Admin only** (`OR-list-sales`, `OR-list-admin`; absent for Supply, Operations, Executive).
- **Filter bar:** search "Search by Order ID, client, or contractor…" · **Status** select (All Statuses / Pending / Assigned / In Progress / Completed / Cancelled — hidden for Supply, whose scope is only Pending) · **Trip Type** select (All Trip Types / On Demand / Daily / Monthly) · **Sort** select ("Sort: Pickup Date" / "Sort: Status").
- **Table columns:** Order ID (mono; monthly-spawned rows add a small "MONTHLY · n" tag) · Status (badge) · Client · Contractor ("Unassigned" when none) · Truck ("Suzuki Van · Box") · Pickup (`30 Nov 2026, 21:00`, mono) · row-actions ⋯.
- **Row-actions menu** (`OR-row-menu-sales-pending`): **View order** (always); **Assign driver** (Supply/Admin, Pending only); **Edit order** (not Completed/Cancelled, not Executive); a divider; **Cancel order** in red (same condition). Executive's menu is only "View order".
- **Empty result:** centred tile + **"No orders match your filters"** (`OR-search-no-results`).
- **Pagination / scale:** 874 rows in the prototype render as one long list; your build should paginate or virtualise (50–100 per page) while keeping search/filter/sort server-side-ready.

| State | Screenshot |
|---|---|
| List per role | `OR-list-sales` `OR-list-supply` `OR-list-operations` `OR-list-admin` `OR-list-executive` |
| Status filter open | `OR-filter-status-open` |
| Filtered: Completed | `OR-filter-status-completed` |
| Trip-type filter open | `OR-filter-triptype-open` |
| Completed + Monthly (spawned rows with tag) | `OR-filter-completed-monthly` |
| Sort open | `OR-sort-open` |
| No results | `OR-search-no-results` |
| Row menu (Sales, pending order) | `OR-row-menu-sales-pending` |
| New Order modal | `OR-new-order-modal-empty` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/OR-list-sales.jpg" width="260" alt="OR-list-sales"><br><sub><b>OR-list-sales</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-list-supply.jpg" width="260" alt="OR-list-supply"><br><sub><b>OR-list-supply</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-list-operations.jpg" width="260" alt="OR-list-operations"><br><sub><b>OR-list-operations</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-list-executive.jpg" width="260" alt="OR-list-executive"><br><sub><b>OR-list-executive</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OR-filter-status-open.jpg" width="260" alt="OR-filter-status-open"><br><sub><b>OR-filter-status-open</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-filter-status-completed.jpg" width="260" alt="OR-filter-status-completed"><br><sub><b>OR-filter-status-completed</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-filter-triptype-open.jpg" width="260" alt="OR-filter-triptype-open"><br><sub><b>OR-filter-triptype-open</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-filter-completed-monthly.jpg" width="260" alt="OR-filter-completed-monthly"><br><sub><b>OR-filter-completed-monthly</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OR-sort-open.jpg" width="260" alt="OR-sort-open"><br><sub><b>OR-sort-open</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-search-no-results.jpg" width="260" alt="OR-search-no-results"><br><sub><b>OR-search-no-results</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-row-menu-sales-pending.jpg" width="260" alt="OR-row-menu-sales-pending"><br><sub><b>OR-row-menu-sales-pending</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OR-list-admin.jpg" width="260" alt="OR-list-admin"><br><sub><b>OR-list-admin</b></sub></td></tr></table>

### 9.3.1 New Order wizard (modal) — `OF-*`, `OR-new-order-modal-empty`

Five steps with a segmented **Stepper** ("Step n / 5" + the step title). Footer: **Cancel** (step 1) / **Back**, and **Next** (disabled until the step is valid) / **Create Order** (step 5). In **edit** mode the modal is titled "Edit {order id}", opens directly on **Review**, each review block has an **Edit** link that jumps to its step, and the primary button is **Save Changes**.

| Step | Title | Fields | Valid when |
|---|---|---|---|
| 1 | **Client** | Tabs **Existing Client / New Client**. Existing: **Client \*** select (the 11 active clients) and **Contractor** select ("— None selected —" or one of six). New Client: name, email, phone, tax number, registration number, tax/registration PDFs. | An existing client chosen, or a new client's name entered |
| 2 | **Trip Basics** | **Trip Type \*** segmented (On Demand / Daily); **Truck Type \*** grid (Dababa, Jumbo, Suzuki Van, Trailer) then a **configuration** (Box, Open, Refrigerated, Flatbed); **Pickup Date \*** (date) and **Pickup Time \*** (time) | truck type, date and time all set |
| 3 | **Cargo Details** | **Cargo Type \*** chip multi-select (the types allowed for the chosen truck: FMCG, Consumer Goods, Accessories, Cosmetics, Home Appliances, Parcels, Electronics, Fashion, Small Cargo, Cartons, General Cargo, Corporate Cargo, Garments, Pallet Cargo…); **Weight (kg)**; **Hours (h)**; **Client Note**; **Supply Note** (badge "INTERNAL") | at least one cargo type |
| 4 | **Delivery & Waypoints** | **Proof of Delivery Required** toggle ("Require photo confirmation at drop-off."); the **waypoint editor**: **Add Waypoint** and **Load from Bookmarks** (the client's saved locations, e.g. Nestlé Distribution Center — Sadat City). Each waypoint card: Name \*, Type \* (Pickup/Dropoff), Address \*, "Paste Google Maps Link", Latitude \*, Longitude \*, **Pick on Map**, Contact Name, Contact Phone, Special Instructions; reorder and delete controls. Inline errors: "At least one Pickup waypoint is required." / "At least one Dropoff waypoint is required." | ≥ 1 Pickup and ≥ 1 Dropoff |
| 5 | **Review** | Summary blocks — Client (with "Contractor pre-selected"), Trip Basics ("On Demand · Suzuki Van · Box / 2026-12-10 at 09:00"), Cargo Details, Delivery & Waypoints ("POD Required: Yes · 2 waypoint(s)"), and an estimate line "Est. base rate: EGP 1,200.00 / day · EGP 12.00 / km" | always |

**Create Order** → the modal closes and the new order opens (status **Pending**, id like `TWL-2026-648545`, history "Created … · Sales") — `OF-6-after-create`.

<table><tr><td align="center" valign="top" width="25%"><img src="screens/OR-new-order-modal-empty.jpg" width="260" alt="OR-new-order-modal-empty"><br><sub><b>OR-new-order-modal-empty</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-1-client-empty.jpg" width="260" alt="OF-1-client-empty"><br><sub><b>OF-1-client-empty</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-1-client-filled.jpg" width="260" alt="OF-1-client-filled"><br><sub><b>OF-1-client-filled</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-1-client-new-client-tab.jpg" width="260" alt="OF-1-client-new-client-tab"><br><sub><b>OF-1-client-new-client-tab</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OF-2-trip-basics-empty.jpg" width="260" alt="OF-2-trip-basics-empty"><br><sub><b>OF-2-trip-basics-empty</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OF-2-trip-basics-filled.jpg" width="260" alt="OF-2-trip-basics-filled"><br><sub><b>OF-2-trip-basics-filled</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-3-cargo-empty.jpg" width="260" alt="OF-3-cargo-empty"><br><sub><b>OF-3-cargo-empty</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-3-cargo-filled.jpg" width="260" alt="OF-3-cargo-filled"><br><sub><b>OF-3-cargo-filled</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-4-waypoints-empty.jpg" width="260" alt="OF-4-waypoints-empty"><br><sub><b>OF-4-waypoints-empty</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OF-4-add-waypoint-form.jpg" width="260" alt="OF-4-add-waypoint-form"><br><sub><b>OF-4-add-waypoint-form</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-4-load-bookmarks.jpg" width="260" alt="OF-4-load-bookmarks"><br><sub><b>OF-4-load-bookmarks</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-4-waypoints-two-loaded.jpg" width="260" alt="OF-4-waypoints-two-loaded"><br><sub><b>OF-4-waypoints-two-loaded</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OF-5-review.jpg" width="260" alt="OF-5-review"><br><sub><b>OF-5-review</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OF-6-after-create.jpg" width="260" alt="OF-6-after-create"><br><sub><b>OF-6-after-create</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-edit-order-modal-review.jpg" width="260" alt="OD-edit-order-modal-review"><br><sub><b>OD-edit-order-modal-review</b></sub></td></tr></table>

### 9.4 Order detail — `OD-*`

**Purpose:** everything about one order, plus the actions the role may take. Route `/orders/{id}`.

**Layout:**
1. "← Back to Orders" (returns to the list with filters kept).
2. **Header:** order id (heading face, mono digits) + **status badge**; under it "Client · Contractor" (or "Not Assigned"); **actions at the right** by role/status (below).
3. **Trip Status** card: four steps — **Pending → Assigned → In Progress → Completed** — as a connected stepper; reached steps show the date-time and the **actor** ("30 Nov 2026, 21:00 · System", "· Supply", "· Operations") and a one-line note ("Driver and vehicle allocated", "Pickup confirmed", "Delivery confirmed"); unreached steps say **Upcoming**. A **Cancelled** order ends with a red node "Cancelled" and its note ("Cancelled at client request").
4. A two-column board: **left column of cards**, **right = the map** (the order's route with pickup, drop-offs and — when moving — the live vehicle; a small floating **live card** at the map's lower-right shows the state "AT PICKUP / LIVE / DELIVERED", plate, driver and truck, and the next stop). If the map cannot load: the "Map unavailable" panel (as in the screenshots).
   - **Driver & Vehicle:** "Not Assigned" row, or driver initials avatar + name, plate, "Trailer · Box", plus the vehicle image.
   - **Delivery:** the **POD** state at the right ("POD pending" / "POD uploaded") and the list of waypoints — "Pickup · {name}" then each "Dropoff · {name}" with the address underneath.
   - **Trip & Cargo:** TRIP TYPE · TRUCK TYPE · PICKUP · WEIGHT · HOURS · CARGO (and CLIENT NOTE / SUPPLY NOTE when present, supply note staff-only).
   - **Bidding:** empty state **"No bids yet — Bids from contractor drivers will appear here once live bidding opens."**; with bids: total bids, deadline, winning bid highlighted, and the list (driver, amount in EGP, time).

**Header actions by status and role:**

| Status | Sales | Supply | Operations | Admin | Executive |
|---|---|---|---|---|---|
| **Pending** | Edit, Cancel | **Assign Driver**, Edit, Cancel | Edit, Cancel | **Assign Driver**, Edit, Cancel | none |
| **Assigned / In Progress** | Edit, Cancel | Edit, Cancel | Edit, Cancel | Edit, Cancel | none |
| **Completed** | **Track Order**, **Reorder** | same | same | same | none |
| **Cancelled** | none | none | none | none | none |

(Track Order opens the order's live view; Reorder opens the New Order wizard prefilled from this order — **Specified**, both are inert buttons in the prototype.)

**Assign Driver modal** — `OD-assign-driver-modal` → `OD-assign-contractor-selected` → `OD-assign-all-selected`
- Title "Assign Driver", caption "{order id} — select a contractor, driver, and vehicle".
- **Contractor \*** select (six contractors) → reveals **Driver \*** select (each option shows "Name — n active order(s)") → reveals **Vehicle \*** select (that contractor's vehicles that are available). A checkbox row **"Manual assignment (phone-coordinated)"** switches the form to free entry for assignments agreed by phone (**Specified**).
- Footer: **Cancel** · **Confirm Assignment** (disabled until all three are chosen). Confirm → order becomes **Assigned**, the stepper gains a step with the actor "Supply", the Driver & Vehicle card fills in, and the Home/Orders counts update (`OD-after-assign-status-assigned`).

**Edit** opens the wizard in edit mode on the Review step (`OD-edit-order-modal-review`). **Cancel** cancels immediately (prototype) and shows the Cancelled state (`OD-cancel-order-prompt`) — **Decision needed:** confirm first, with an optional reason that is stored in the history note.

| State | Screenshot |
|---|---|
| Pending (Sales view) | `OD-pending-sales` |
| Pending — Supply sees **Assign Driver** | `OD-pending-supply-actions` |
| Pending — Executive read-only (no buttons) | `OD-pending-executive-readonly` |
| Assigned | `OD-assigned-sales` |
| In Progress | `OD-in-progress-sales` |
| Completed | `OD-completed-sales` |
| Cancelled | `OD-cancelled-sales` |
| Day of a monthly contract (tag "MONTHLY · 46") | `OD-monthly-day-sales` |
| Assign modal steps | `OD-assign-driver-modal` `OD-assign-contractor-selected` `OD-assign-all-selected` |
| After assignment | `OD-after-assign-status-assigned` |
| Edit modal | `OD-edit-order-modal-review` |

<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-pending-sales.jpg" width="260" alt="OD-pending-sales"><br><sub><b>OD-pending-sales</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-pending-supply-actions.jpg" width="260" alt="OD-pending-supply-actions"><br><sub><b>OD-pending-supply-actions</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-pending-executive-readonly.jpg" width="260" alt="OD-pending-executive-readonly"><br><sub><b>OD-pending-executive-readonly</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-assigned-sales.jpg" width="260" alt="OD-assigned-sales"><br><sub><b>OD-assigned-sales</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-in-progress-sales.jpg" width="260" alt="OD-in-progress-sales"><br><sub><b>OD-in-progress-sales</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-completed-sales.jpg" width="260" alt="OD-completed-sales"><br><sub><b>OD-completed-sales</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-cancelled-sales.jpg" width="260" alt="OD-cancelled-sales"><br><sub><b>OD-cancelled-sales</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-monthly-day-sales.jpg" width="260" alt="OD-monthly-day-sales"><br><sub><b>OD-monthly-day-sales</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-assign-driver-modal.jpg" width="260" alt="OD-assign-driver-modal"><br><sub><b>OD-assign-driver-modal</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-assign-contractor-selected.jpg" width="260" alt="OD-assign-contractor-selected"><br><sub><b>OD-assign-contractor-selected</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-assign-all-selected.jpg" width="260" alt="OD-assign-all-selected"><br><sub><b>OD-assign-all-selected</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/OD-after-assign-status-assigned.jpg" width="260" alt="OD-after-assign-status-assigned"><br><sub><b>OD-after-assign-status-assigned</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/OD-cancel-order-prompt.jpg" width="260" alt="OD-cancel-order-prompt"><br><sub><b>OD-cancel-order-prompt</b></sub></td></tr></table>

### 9.5 Contractors — `CT-*`

- **List:** title "Contractors", "6 contractors", search "Search contractors…", **Add Contractor** (primary; shown to every role in the prototype — hide for Executive, see 2.3 †). An **insight strip** sits under the header (9.10). Table: Contractor · Email · Phone · Drivers (count) · Vehicles (count) · Status (Active/Inactive tag). Click a name to open it.
- **Add Contractor modal** (`CT-add-modal`): Contractor Name \*, National ID \*, Email \*, Phone \*, First Name \*, Last Name \*, then three optional **PDF uploads** (National ID File, Tax Registration File, Company Registration File). **Add Contractor** is disabled until all required fields are valid.
- **Detail** (`CT-detail`): "← Back to Contractors", name + Active tag, email and phone, a primary action that depends on the tab (**Add Driver** on Drivers, **Add Vehicle** on Vehicles). Tabs:
  - **Drivers:** Driver · Contact · Rating (★ 4.97) · On Order (order id chip or "—") · Status.
  - **Vehicles** (`CT-detail-tab-vehicles`): status chips with counts (All / Available / Assigned / In Progress / Inactive) and a card grid of the contractor's vehicles (plate, status tag, vehicle image, truck type, licence expiry, max weight / on order).
  - **Orders** (`CT-detail-tab-orders`): the contractor's orders table (the Orders table component without the contractor column).
  - **Analytics** (`CT-detail-tab-analytics`): four stat tiles (Total Orders, Completed, Cancelled, Completion Rate %), **Status mix** and **Cargo mix** (segmented bars with legends), **Orders per month** bar chart (last 6 months), and a **Waypoints** table with a Week / Month / Quarter / Year / All Time switch and an **Export CSV** button.
- **Add Driver modal** (`CT-add-driver-modal`): Name \*, Email \*, Phone \*, License Number \*, License Expiry \*, plus optional **License File** and **National ID File** PDF uploads; **Cancel / Add Driver**.
- **States:** inactive contractors show a grey "Inactive" tag; zero drivers/vehicles show the empty state "No drivers yet — Add the first one".

<table><tr><td align="center" valign="top" width="25%"><img src="screens/CT-list.jpg" width="260" alt="CT-list"><br><sub><b>CT-list</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CT-add-modal.jpg" width="260" alt="CT-add-modal"><br><sub><b>CT-add-modal</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CT-detail.jpg" width="260" alt="CT-detail"><br><sub><b>CT-detail</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CT-detail-tab-vehicles.jpg" width="260" alt="CT-detail-tab-vehicles"><br><sub><b>CT-detail-tab-vehicles</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/CT-detail-tab-orders.jpg" width="260" alt="CT-detail-tab-orders"><br><sub><b>CT-detail-tab-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CT-detail-tab-analytics.jpg" width="260" alt="CT-detail-tab-analytics"><br><sub><b>CT-detail-tab-analytics</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CT-add-driver-modal.jpg" width="260" alt="CT-add-driver-modal"><br><sub><b>CT-add-driver-modal</b></sub></td></tr></table>

### 9.6 Clients — `CL-*`

- **List:** "Clients", "12 clients", search, **Add Client** (hide for Executive, see 2.3 †) and an **insight strip** under the header (9.10). Columns: Client · Email · Phone · Orders (count) · Status (Active/Inactive — "Obour Land for Food Industries" is the inactive sample with 0 orders).
- **Add Client modal** (`CL-add-modal`): Client Name \*, Email \*, Phone \*, Tax Number \*, Registration Number \*, **Tax Number File \*** (PDF), **Tax Registration File \*** (PDF); **Add Client** disabled until valid.
- **Detail** (`CL-detail-top`): "← Back to Clients", name + Active tag, email and phone; tabs **Orders** (that client's orders table) · **Saved Locations** (`CL-detail-tab-saved-locations`: Location · Address · Tags (chips like "Distribution Center", "Frequent Pickup", "Regional Hub") · Contact; **Add Location** primary action) · **Analytics** (`CL-detail-tab-analytics`, same layout as the contractor analytics).
- **Saved locations feed the New Order wizard's "Load from Bookmarks"** (9.3.1).

<table><tr><td align="center" valign="top" width="25%"><img src="screens/CL-list.jpg" width="260" alt="CL-list"><br><sub><b>CL-list</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CL-add-modal.jpg" width="260" alt="CL-add-modal"><br><sub><b>CL-add-modal</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CL-detail-top.jpg" width="260" alt="CL-detail-top"><br><sub><b>CL-detail-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CL-detail-tab-saved-locations.jpg" width="260" alt="CL-detail-tab-saved-locations"><br><sub><b>CL-detail-tab-saved-locations</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/CL-detail-tab-orders.jpg" width="260" alt="CL-detail-tab-orders"><br><sub><b>CL-detail-tab-orders</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/CL-detail-tab-analytics.jpg" width="260" alt="CL-detail-tab-analytics"><br><sub><b>CL-detail-tab-analytics</b></sub></td></tr></table>

### 9.7 Resources (drivers and vehicles fleet-wide) — `RS-*`

- Title "Resources", subtitle "33 drivers · 42 vehicles fleet-wide". Tabs **Drivers | Vehicles**. Under the tabs an **insight strip** that follows the tab (Drivers figures on the Drivers tab, Vehicles figures on the Vehicles tab — 9.10).
- **Drivers** (`RS-drivers-list`): filters **All Status** (Active / Inactive) and **All Contractors**; table Driver · Contractor · Contact · Rating · On Order (order id chip or "—") · Status.
- **Vehicles** (`RS-vehicles-board`): search "Search by plate, truck type or contractor…", **All Contractors** select, **status chips with counts** (All 42 · Available 23 · Assigned 7 · In Progress 8 · Inactive 4); a **card grid** — each card: plate (Arabic-letter plate rendered right-to-left), status tag (Available green / Assigned blue / In Progress green / Inactive grey), a vehicle image, "Truck type", "License expiry", "Contractor" or "On order — {order id} · {driver}".
- **Vehicle inspector** (`RS-vehicle-inspector`): clicking a card opens a side panel (the grid narrows beside it): plate + status tag + ✕; image; Truck type · Capacity · License expiry · Contractor; **Specifications** (Max weight, Year, Length, Width); **Current order** ("Not on an order" or the order link); **Performance · last 6 months** chart with Orders / Cancelled / Completed / Last delivery; a footer action **Deactivate** (or **Reactivate** for inactive vehicles).
- **Empty result:** "No vehicles match your filters".

<table><tr><td align="center" valign="top" width="25%"><img src="screens/RS-drivers-list.jpg" width="260" alt="RS-drivers-list"><br><sub><b>RS-drivers-list</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-vehicles-board.jpg" width="260" alt="RS-vehicles-board"><br><sub><b>RS-vehicles-board</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/RS-vehicle-inspector.jpg" width="260" alt="RS-vehicle-inspector"><br><sub><b>RS-vehicle-inspector</b></sub></td></tr></table>

### 9.8 Monthly Orders — `MO-*`

- **List** (`MO-list`): "Monthly Orders", "4 contracts", **New Monthly Order** (Sales/Admin by the rules in 2.3; the prototype shows it to every role) and an **insight strip** under the header (9.10). Columns: Contract (`MOT-2026-000088`) · Client · Contractor · **Progress** (bar + %) · Days ("230 / 232") · Status (ACTIVE / COMPLETED / DRAFT tag).
- **New Monthly Order modal** (`MO-new-modal-step1`): a wizard like New Order but with **dates** (multi-date calendar picker) and a **daily pickup time**, the truck type, cargo, distance (km), waypoints, and the **pricing fields** — client price/day (gross), contractor price/day (net), VAT %. Ends with a review and **Create** (status Draft → Active).
- **Detail** (`MO-detail-top`, `MO-detail-active`): "← Back to Monthly Orders"; id; "Carrefour Egypt · Delta Cargo Carriers"; stat tiles **DAILY TIME 07:00 · TOTAL DAYS 60 · EXECUTED 46 · REMAINING 14**; **Progress 77 %** bar; **Execution calendar** (two month grids, executed days filled, pending days outlined, legend "Executed / Pending"); **Pricing Breakdown** (Client Price (gross, /day) EGP 1,792.00 · Contractor Price (net, /day) EGP 1,400.00 · Company Margin (/day) EGP 392.00 · VAT 14 %); **Spawned Orders** table (one row per executed day, "MOT-2026-000112-D01 · MONTHLY · 1", status, client, contractor, truck, pickup) whose rows open Order detail.
- **States:** Draft (no executed days, calendar all pending), Active (partial), Completed (100 %, all executed, renewal not shown); Executive read-only (no "New Monthly Order").

<table><tr><td align="center" valign="top" width="25%"><img src="screens/MO-list.jpg" width="260" alt="MO-list"><br><sub><b>MO-list</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/MO-new-modal-step1.jpg" width="260" alt="MO-new-modal-step1"><br><sub><b>MO-new-modal-step1</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/MO-detail-top.jpg" width="260" alt="MO-detail-top"><br><sub><b>MO-detail-top</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/MO-detail-active.jpg" width="260" alt="MO-detail-active"><br><sub><b>MO-detail-active</b></sub></td></tr></table>

### 9.9 Settings — `ST-*`

Title "Settings", subtitle "Account, team access and the rate card." Tabs **Account · Team · Notifications · Rate Card · Cargo Types**.

- **Account** (`ST-account`): avatar "AK", name "Ahmed Khan", "Operations Lead"; a **PROFILE** form (Full name, Title, Email, Phone) with **Save changes** disabled until a field changes; an **AT A GLANCE** read-only summary.
- **Team** (`ST-team`, `ST-team-admin`): "7 people have access · 1 pending invite"; table Name (avatar initials) · Email · **Role** (a select per row for Admin; plain text otherwise; the signed-in user shows "You") · Status (Active / Invited) · Since · remove ⋮; **Invite member** (Admin only) opens the modal (`ST-team-invite-modal`): "Invite a team member — They'll get the access this role has as soon as they sign in", Full name \*, Email \*, Role (Sales / Supply / Operations / Admin / Executive), **Cancel / Send invite**.
- **Notifications** (`ST-notifications`): **IN-APP ALERTS** switches — Order updates ("Status changes on orders you can act on"), Stalled order alerts ("A Pending order sitting too long without allocation"), Monthly contract renewals ("A monthly contract approaching its last executed day"); **EMAIL** switches — Weekly summary ("Orders, completions and revenue for the week") and others.
- **Rate Card** (`ST-rate-card`, `ST-rate-card-admin`, `ST-rate-card-modal`): "12 truck type configurations"; table Truck Type · Config · Daily Rent (EGP) · Price/km (EGP) · Payload (t) (e.g. "Dababa · Box · 1,400.00 · 13.00 · 1.2–1.5"). **Non-Admin roles** see a notice row: "Viewing only — the rate card can be edited by **Admins**." **Admin** sees **Add Truck Type** and a row edit/delete control; the **Truck Type modal**: Truck Type \* (Dababa / Jumbo / Suzuki Van / Trailer), Configuration \* (Box / Open / Refrigerated / Flatbed), **Requires Temperature Control** toggle, **Capacity Min (t) \*** and **Capacity Max (t) \***, **Cargo Type \*** chips (allowed cargo for that truck), daily rent, price per km; Cancel / Save.
- **Cargo Types** (`ST-cargo-types`): "Cargo Type Taxonomy — 39 cargo types. This list drives the Cargo Type field in Order creation, filtered per truck type's allowed types." A wrapped list of chips (FMCG, Consumer Goods, Pharmaceuticals, Accessories, Cosmetics, …).

<table><tr><td align="center" valign="top" width="25%"><img src="screens/ST-account.jpg" width="260" alt="ST-account"><br><sub><b>ST-account</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/ST-team.jpg" width="260" alt="ST-team"><br><sub><b>ST-team</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/ST-team-admin.jpg" width="260" alt="ST-team-admin"><br><sub><b>ST-team-admin</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/ST-team-invite-modal.jpg" width="260" alt="ST-team-invite-modal"><br><sub><b>ST-team-invite-modal</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/ST-notifications.jpg" width="260" alt="ST-notifications"><br><sub><b>ST-notifications</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/ST-rate-card.jpg" width="260" alt="ST-rate-card"><br><sub><b>ST-rate-card</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/ST-rate-card-admin.jpg" width="260" alt="ST-rate-card-admin"><br><sub><b>ST-rate-card-admin</b></sub></td><td align="center" valign="top" width="25%"><img src="screens/ST-rate-card-modal.jpg" width="260" alt="ST-rate-card-modal"><br><sub><b>ST-rate-card-modal</b></sub></td></tr></table>
<table><tr><td align="center" valign="top" width="25%"><img src="screens/ST-cargo-types.jpg" width="260" alt="ST-cargo-types"><br><sub><b>ST-cargo-types</b></sub></td></tr></table>

### 9.10 Insight tiles on every list screen — `INS-*`

**Purpose:** the first thing a person sees on a list screen is the **collective picture of that screen, in their own job's terms** — total clients, drivers free now, contracts ending soon — before they read a single row. The numbers differ by role (2.2); the layout is identical everywhere.

**Where:** Orders, Clients, Contractors, Resources (**the Drivers and Vehicles tabs each have their own set**; switching tab swaps the tiles) and Monthly Orders. The strip sits **directly under the page header** (under the tabs on Resources) and above the search, filters and table. Home and Command Center keep their own richer metric blocks (9.1, 9.2).

**Layout:** exactly **four tiles**. **Two across and two down on phones and tablets (< 1024 px)**, **four across from 1024 px up**. Each tile is the metric card from section 4: a tinted icon tile, the label (13 px muted), the number (heading face, 24 px) and an optional one-line **hint** in the mono face (it wraps to two lines on phones rather than being cut off). Equal tile heights per row.

**Rules**
1. **Totals for the screen and the role's scope** — never narrowed by the search box, selects or tabs, and never including data outside the role's scope.
2. **Live:** recalculated whenever the underlying data changes (assigning a driver lowers Supply's "Pending", "No contractor yet" and, if relevant, "Waiting over 24h" immediately).
3. Numbers use thousands separators; a value that cannot be computed shows "—". Money values state their unit in the hint ("EGP per day, active").
4. Tiles are informational. (**Proposed:** tapping a tile applies the matching filter — for example "Pending" sets Status = Pending.)
5. Icon colours: green for healthy/available, amber for things to act on (pending, waiting, licences, ending soon), blue for in-flight, navy for plain totals.

**Definitions**

| Figure | Definition |
|---|---|
| In motion | Orders Assigned or In Progress |
| On the road | Orders In Progress |
| No contractor yet | Pending orders (or monthly contracts not yet Completed) with no contractor |
| Waiting over 24h / Longest wait | Pending orders whose last status change is more than 24 h ago / the oldest such wait, in hours |
| Proof of delivery open | Orders in motion that require proof of delivery that has not been uploaded |
| Your accounts | Clients whose sales rep is the Sales team member the screen stands in for |
| Clients waiting | Distinct clients with at least one Pending order |
| Clients with trips | Distinct clients with an order in motion |
| Drivers free now | Active drivers with no Assigned / In Progress order |
| Vehicles free now / Available | Active vehicles with no current order |
| With capacity | Active contractors with at least one free driver **and** one available vehicle |
| Contractors on trips | Distinct contractors with an order in motion |
| Licences to renew | Drivers' and vehicles' licences already expired or expiring within 60 days |
| Average rating | Mean rating of active drivers |
| Days executed | Executed contract days ÷ total contract days, with "381 of 427 days" in the hint |
| Contract value / Margin | Sum over Active contracts of client price per day / of (client price − contractor price) per day |
| Ending soon | Active contracts with 14 days or fewer left |
| Days remaining | Remaining days summed across Active contracts |

**Orders**

| Role | The four tiles, left to right, top to bottom |
|---|---|
| Sales | Total orders · Pending · In motion · Completed |
| Supply | Pending · No contractor yet · Waiting over 24h · Longest wait |
| Operations | In motion · On the road · Assigned, not started · Proof of delivery open |
| Admin and Executive | Total orders · Pending · In motion · Completed |

<table><tr><td align="center" valign="top"><img src="screens/INS-orders-sales-m.jpg" width="170" alt="INS-orders-sales-m"><br><sub><b>Sales</b></sub></td><td align="center" valign="top"><img src="screens/INS-orders-supply-m.jpg" width="170" alt="INS-orders-supply-m"><br><sub><b>Supply</b></sub></td><td align="center" valign="top"><img src="screens/INS-orders-operations-m.jpg" width="170" alt="INS-orders-operations-m"><br><sub><b>Operations</b></sub></td><td align="center" valign="top"><img src="screens/INS-orders-admin-m.jpg" width="170" alt="INS-orders-admin-m"><br><sub><b>Admin</b></sub></td><td align="center" valign="top"><img src="screens/INS-orders-executive-m.jpg" width="170" alt="INS-orders-executive-m"><br><sub><b>Executive</b></sub></td></tr></table>

<details><summary>Desktop (1440 px) views for every role</summary>

<img src="screens/INS-orders-sales-d.jpg" width="720" alt="INS-orders-sales-d"><br><sub><b>Sales</b></sub>

<img src="screens/INS-orders-supply-d.jpg" width="720" alt="INS-orders-supply-d"><br><sub><b>Supply</b></sub>

<img src="screens/INS-orders-operations-d.jpg" width="720" alt="INS-orders-operations-d"><br><sub><b>Operations</b></sub>

<img src="screens/INS-orders-admin-d.jpg" width="720" alt="INS-orders-admin-d"><br><sub><b>Admin</b></sub>

<img src="screens/INS-orders-executive-d.jpg" width="720" alt="INS-orders-executive-d"><br><sub><b>Executive</b></sub>

</details>

**Clients**

| Role | The four tiles, left to right, top to bottom |
|---|---|
| Sales | Total clients · Active clients · **Your accounts** · Orders placed |
| Supply | Total clients · **Clients waiting** · Pending orders · Active clients |
| Operations | Total clients · **Clients with trips** · Orders in motion · Active clients |
| Admin and Executive | Total clients · Active clients · Inactive · Orders placed |

<table><tr><td align="center" valign="top"><img src="screens/INS-clients-sales-m.jpg" width="170" alt="INS-clients-sales-m"><br><sub><b>Sales</b></sub></td><td align="center" valign="top"><img src="screens/INS-clients-supply-m.jpg" width="170" alt="INS-clients-supply-m"><br><sub><b>Supply</b></sub></td><td align="center" valign="top"><img src="screens/INS-clients-operations-m.jpg" width="170" alt="INS-clients-operations-m"><br><sub><b>Operations</b></sub></td><td align="center" valign="top"><img src="screens/INS-clients-admin-m.jpg" width="170" alt="INS-clients-admin-m"><br><sub><b>Admin</b></sub></td><td align="center" valign="top"><img src="screens/INS-clients-executive-m.jpg" width="170" alt="INS-clients-executive-m"><br><sub><b>Executive</b></sub></td></tr></table>

<details><summary>Desktop (1440 px) views for every role</summary>

<img src="screens/INS-clients-sales-d.jpg" width="720" alt="INS-clients-sales-d"><br><sub><b>Sales</b></sub>

<img src="screens/INS-clients-supply-d.jpg" width="720" alt="INS-clients-supply-d"><br><sub><b>Supply</b></sub>

<img src="screens/INS-clients-operations-d.jpg" width="720" alt="INS-clients-operations-d"><br><sub><b>Operations</b></sub>

<img src="screens/INS-clients-admin-d.jpg" width="720" alt="INS-clients-admin-d"><br><sub><b>Admin</b></sub>

<img src="screens/INS-clients-executive-d.jpg" width="720" alt="INS-clients-executive-d"><br><sub><b>Executive</b></sub>

</details>

**Contractors**

| Role | The four tiles, left to right, top to bottom |
|---|---|
| Sales | Total contractors · Active contractors · Drivers · Vehicles |
| Supply | Total contractors · **Drivers free now** · **Vehicles free now** · **With capacity** |
| Operations | **Contractors on trips** · **Drivers on orders** · **Licences to renew** · Active contractors |
| Admin and Executive | Total contractors · Active contractors · Drivers · Vehicles |

<table><tr><td align="center" valign="top"><img src="screens/INS-contractors-sales-m.jpg" width="170" alt="INS-contractors-sales-m"><br><sub><b>Sales</b></sub></td><td align="center" valign="top"><img src="screens/INS-contractors-supply-m.jpg" width="170" alt="INS-contractors-supply-m"><br><sub><b>Supply</b></sub></td><td align="center" valign="top"><img src="screens/INS-contractors-operations-m.jpg" width="170" alt="INS-contractors-operations-m"><br><sub><b>Operations</b></sub></td><td align="center" valign="top"><img src="screens/INS-contractors-admin-m.jpg" width="170" alt="INS-contractors-admin-m"><br><sub><b>Admin</b></sub></td><td align="center" valign="top"><img src="screens/INS-contractors-executive-m.jpg" width="170" alt="INS-contractors-executive-m"><br><sub><b>Executive</b></sub></td></tr></table>

<details><summary>Desktop (1440 px) views for every role</summary>

<img src="screens/INS-contractors-sales-d.jpg" width="720" alt="INS-contractors-sales-d"><br><sub><b>Sales</b></sub>

<img src="screens/INS-contractors-supply-d.jpg" width="720" alt="INS-contractors-supply-d"><br><sub><b>Supply</b></sub>

<img src="screens/INS-contractors-operations-d.jpg" width="720" alt="INS-contractors-operations-d"><br><sub><b>Operations</b></sub>

<img src="screens/INS-contractors-admin-d.jpg" width="720" alt="INS-contractors-admin-d"><br><sub><b>Admin</b></sub>

<img src="screens/INS-contractors-executive-d.jpg" width="720" alt="INS-contractors-executive-d"><br><sub><b>Executive</b></sub>

</details>

**Resources — Drivers tab**

| Role | The four tiles, left to right, top to bottom |
|---|---|
| Sales | Total drivers · Active drivers · On an order · Average rating |
| Supply | **Free now** · On an order · Inactive · Licences to renew |
| Operations | On an order · Free now · **Licences to renew** · Average rating |
| Admin and Executive | Total drivers · Active drivers · On an order · Average rating |

<table><tr><td align="center" valign="top"><img src="screens/INS-drivers-sales-m.jpg" width="170" alt="INS-drivers-sales-m"><br><sub><b>Sales</b></sub></td><td align="center" valign="top"><img src="screens/INS-drivers-supply-m.jpg" width="170" alt="INS-drivers-supply-m"><br><sub><b>Supply</b></sub></td><td align="center" valign="top"><img src="screens/INS-drivers-operations-m.jpg" width="170" alt="INS-drivers-operations-m"><br><sub><b>Operations</b></sub></td><td align="center" valign="top"><img src="screens/INS-drivers-admin-m.jpg" width="170" alt="INS-drivers-admin-m"><br><sub><b>Admin</b></sub></td><td align="center" valign="top"><img src="screens/INS-drivers-executive-m.jpg" width="170" alt="INS-drivers-executive-m"><br><sub><b>Executive</b></sub></td></tr></table>

<details><summary>Desktop (1440 px) views for every role</summary>

<img src="screens/INS-drivers-sales-d.jpg" width="720" alt="INS-drivers-sales-d"><br><sub><b>Sales</b></sub>

<img src="screens/INS-drivers-supply-d.jpg" width="720" alt="INS-drivers-supply-d"><br><sub><b>Supply</b></sub>

<img src="screens/INS-drivers-operations-d.jpg" width="720" alt="INS-drivers-operations-d"><br><sub><b>Operations</b></sub>

<img src="screens/INS-drivers-admin-d.jpg" width="720" alt="INS-drivers-admin-d"><br><sub><b>Admin</b></sub>

<img src="screens/INS-drivers-executive-d.jpg" width="720" alt="INS-drivers-executive-d"><br><sub><b>Executive</b></sub>

</details>

**Resources — Vehicles tab**

| Role | The four tiles, left to right, top to bottom |
|---|---|
| Sales | Total vehicles · Available · On an order · Inactive |
| Supply | **Available** · Assigned · Inactive · Licences to renew |
| Operations | **In progress** · Assigned · Licences to renew · Available |
| Admin and Executive | Total vehicles · Available · On an order · Inactive |

<table><tr><td align="center" valign="top"><img src="screens/INS-vehicles-sales-m.jpg" width="170" alt="INS-vehicles-sales-m"><br><sub><b>Sales</b></sub></td><td align="center" valign="top"><img src="screens/INS-vehicles-supply-m.jpg" width="170" alt="INS-vehicles-supply-m"><br><sub><b>Supply</b></sub></td><td align="center" valign="top"><img src="screens/INS-vehicles-operations-m.jpg" width="170" alt="INS-vehicles-operations-m"><br><sub><b>Operations</b></sub></td><td align="center" valign="top"><img src="screens/INS-vehicles-admin-m.jpg" width="170" alt="INS-vehicles-admin-m"><br><sub><b>Admin</b></sub></td><td align="center" valign="top"><img src="screens/INS-vehicles-executive-m.jpg" width="170" alt="INS-vehicles-executive-m"><br><sub><b>Executive</b></sub></td></tr></table>

<details><summary>Desktop (1440 px) views for every role</summary>

<img src="screens/INS-vehicles-sales-d.jpg" width="720" alt="INS-vehicles-sales-d"><br><sub><b>Sales</b></sub>

<img src="screens/INS-vehicles-supply-d.jpg" width="720" alt="INS-vehicles-supply-d"><br><sub><b>Supply</b></sub>

<img src="screens/INS-vehicles-operations-d.jpg" width="720" alt="INS-vehicles-operations-d"><br><sub><b>Operations</b></sub>

<img src="screens/INS-vehicles-admin-d.jpg" width="720" alt="INS-vehicles-admin-d"><br><sub><b>Admin</b></sub>

<img src="screens/INS-vehicles-executive-d.jpg" width="720" alt="INS-vehicles-executive-d"><br><sub><b>Executive</b></sub>

</details>

**Monthly Orders**

| Role | The four tiles, left to right, top to bottom |
|---|---|
| Sales | Active contracts · Days executed · **Contract value** · Ending soon |
| Supply | Active contracts · **No contractor yet** · Days remaining · Ending soon |
| Operations | Active contracts · **Ending soon** · Days executed · Days remaining |
| Admin and Executive | Total contracts · Active contracts · Contract value · **Margin** |

<table><tr><td align="center" valign="top"><img src="screens/INS-monthly-sales-m.jpg" width="170" alt="INS-monthly-sales-m"><br><sub><b>Sales</b></sub></td><td align="center" valign="top"><img src="screens/INS-monthly-supply-m.jpg" width="170" alt="INS-monthly-supply-m"><br><sub><b>Supply</b></sub></td><td align="center" valign="top"><img src="screens/INS-monthly-operations-m.jpg" width="170" alt="INS-monthly-operations-m"><br><sub><b>Operations</b></sub></td><td align="center" valign="top"><img src="screens/INS-monthly-admin-m.jpg" width="170" alt="INS-monthly-admin-m"><br><sub><b>Admin</b></sub></td><td align="center" valign="top"><img src="screens/INS-monthly-executive-m.jpg" width="170" alt="INS-monthly-executive-m"><br><sub><b>Executive</b></sub></td></tr></table>

<details><summary>Desktop (1440 px) views for every role</summary>

<img src="screens/INS-monthly-sales-d.jpg" width="720" alt="INS-monthly-sales-d"><br><sub><b>Sales</b></sub>

<img src="screens/INS-monthly-supply-d.jpg" width="720" alt="INS-monthly-supply-d"><br><sub><b>Supply</b></sub>

<img src="screens/INS-monthly-operations-d.jpg" width="720" alt="INS-monthly-operations-d"><br><sub><b>Operations</b></sub>

<img src="screens/INS-monthly-admin-d.jpg" width="720" alt="INS-monthly-admin-d"><br><sub><b>Admin</b></sub>

<img src="screens/INS-monthly-executive-d.jpg" width="720" alt="INS-monthly-executive-d"><br><sub><b>Executive</b></sub>

</details>

**States:** loaded (shown); loading — the four tiles appear as grey skeleton blocks with a pulsing bar where the number goes (**Proposed**); a figure with no data shows "—" with no hint.

---

## 10. Cross-cutting states

**B** = Built, **S** = Specified, **P** = Proposed. Use the same visual language (cards, tinted icon tiles, red for errors).

| # | State | Where | Status | Behaviour / copy |
|---|---|---|---|---|
| 1 | Role scoping | everywhere | **B** | Lists and counts honour 2.2/2.3; hidden buttons, not disabled ones. |
| 2 | Read-only (Executive) | everywhere | **B** | No create/edit/cancel/assign/add controls; row menu = View only. |
| 3 | Disabled primary buttons | every form/wizard | **B** | Grey until the step/form is valid; required fields marked `*`. |
| 4 | Inline validation | waypoint editor | **B** | "At least one Pickup/Dropoff waypoint is required." |
| 5 | Empty table result | all tables | **B** (`OR-search-no-results`) | Tile + "No … match your filters". |
| 6 | Empty chart/list | Home | **B** (text) | "Nothing needs attention right now." / "No open problems right now." |
| 7 | Empty bidding | Order detail | **B** | "No bids yet …" |
| 8 | Map unavailable | every map | **B** (`OD-pending-sales`) | Pale panel + "Map unavailable"; page keeps working. |
| 9 | Needs attention reasons | Home | **B** | 7.3 |
| 10 | Role switch | header | **B** | Re-scopes in place. |
| 11 | **Loading** | every page/table/chart | **P** | Skeletons that match the final layout (`#F0F0EE` blocks, soft 1.2 s pulse); metric tiles show a pulsing bar instead of a number; tables show 8 placeholder rows. Never a blank page. |
| 12 | **Request failed** | any data call | **P** | Inline error card in place of the content: warning icon tile (red tint), "Something went wrong", "We couldn't load this. Try again.", **Retry**. Row actions that fail show an error toast and leave the row unchanged. |
| 13 | **Page crashed** | route error boundary | **B** (component) / **P** (look) | A centred card "This page hit a problem" with **Reload** and **Go to Home**; sidebar still works. |
| 14 | **Not found** | `/orders/{unknown}`, etc. | **P** | "Order not found" empty state + "← Back to Orders". |
| 15 | **Forbidden** | typing a URL the role can't see (Command Center for Sales) | **P** | Redirect to the role's landing page with a toast "That page isn't available for your role." |
| 16 | **Offline** | app-wide | **P** | A slim banner under the header "You're offline — changes won't be saved until you reconnect." Actions that need the server are disabled with a tooltip. |
| 17 | **Saving** | forms/modals | **P** | Primary button shows a spinner and "Saving…", the rest of the form is disabled; success closes the modal and shows a toast; failure keeps it open with an inline error. |
| 18 | **Toasts** | after create/assign/cancel/save | **P** | A small dark pill at the bottom-center: "Order TWL-… created", "Driver assigned", "Order cancelled" with **Undo** for 8 s on cancel. |
| 19 | **Confirm destructive** | Cancel order, Deactivate vehicle/driver, remove team member | **P** | A small confirm modal: title, one-line consequence, **Keep** / destructive confirm. (The prototype cancels instantly.) |
| 20 | **Session ended** | any | **P** | Sign-in screen with "Your session ended." |
| 21 | **Large data** | Orders, Resources | **P** | Paginate (50–100/page) or virtualise; keep scroll position when returning from a detail. |
| 22 | **Concurrent edits** | Orders | **P** | If an order changed since opened, the action fails with "This order was updated by someone else — reload to see the latest." |

---

## 11. Build phases

Each phase ends with a demo at **1920, 1440, 1024, 768 and 390 px** widths and a screenshot comparison against the IDs listed.

### Phase 0 — Foundations
Fonts bundled; colour/type/shape tokens (section 3); the shell: floating sidebar, header, phone drawer and top bar; routing with the role-based landing; the role context and permission helpers (2.3); the fluid content area. **Done when:** `HM-admin-top` and `RW-390x844-phone-5-nav-drawer-open` match and the account's role (not a control) decides the sidebar.

### Phase 1 — Component library
Everything in section 4 in a private gallery: tables, filter bars, selects, tabs, badges, modals, menus, steppers, cards, charts, calendar, file field. **Done when** every variant, state and keyboard path works.

### Phase 2 — Data layer and rules
Entities (7.1), status rules (7.2), attention reasons (7.3), money rules (7.4), the permission rules (2.3), the role-scoped insight figures (9.10) and the 874-order sample (or real services). **Done when** the numbers on Home and Command Center equal the screenshots.

### Phase 3 — Home
All five role variants (9.1) including snapshot blocks, charts, attention lists and the coverage heat-map. **Done when** `HM-*` match.

### Phase 4 — Orders list and Order detail
List with scoping, filters, sort, row menu, empty state; detail with stepper, cards, map/fallback, bidding, role/status action matrix; Assign modal; Cancel/Edit. **Done when** `OR-*`, `OD-*` and the Orders `INS-orders-*` tiles match.

### Phase 5 — New Order wizard
Five steps, validations, waypoint editor with bookmarks, review, create → open the new order; edit mode. **Done when** `OF-*` match.

### Phase 6 — Contractors, Clients, Resources
Lists, add modals, detail tabs (drivers, vehicles, orders, analytics, saved locations), vehicle inspector. **Done when** `CT-*`, `CL-*`, `RS-*` and their `INS-*` tiles match.

### Phase 7 — Monthly Orders
List, new-contract wizard, detail with execution calendar and spawned orders. **Done when** `MO-*` and `INS-monthly-*` match.

### Phase 8 — Command Center and Settings
Finance filters, tiles, trend, split, area coverage, tables; Settings tabs, team invite, rate-card editing (Admin). **Done when** `CC-*`, `ST-*` match.

### Phase 9 — States, polish, responsive and accessibility
Every row of section 10 (S and P), the narrow-width table cards, motion pass, keyboard and screen-reader pass, QA (section 12). **Done when** section 12 is fully ticked.

---

## 12. QA checklist

**Widths:** [ ] 2560 · [ ] 1920 · [ ] 1440 · [ ] 1280 · [ ] 1024 · [ ] 834 · [ ] 768 (the breakpoint — test 767 and 768 exactly) · [ ] 390 · [ ] 320.
- [ ] No horizontal page scroll at any width; tables either fit, scroll inside their card, or become cards (recommended below 768).
- [ ] The sidebar and header stay aligned with the content at every width; no max-width centring.
- [ ] Drawer opens/closes with menu button, scrim tap, ✕ and Escape; focus returns to the menu button.
- [ ] Modals fit 390 × 667 and scroll internally; wizard footers stay visible; keyboard open does not hide the primary button.

**Roles (run each role through each page):**
- [ ] Sales: sees all orders, can create/edit/cancel, cannot assign.
- [ ] Supply: only Pending orders, can assign, cannot create.
- [ ] Operations: only Assigned + In Progress, cannot create/assign.
- [ ] Admin: everything, plus Command Center, rate card and team invite.
- [ ] Executive: Command Center, read-only everywhere, no buttons that change data.
- [ ] There is no role dropdown or persona switch anywhere; the account's role alone decides scope, insight tiles and buttons.
- [ ] A role never receives data outside its scope, including in insight tiles and counts.

**Behaviour:** [ ] each wizard validates per step · [ ] assign flow changes status and history · [ ] cancel is reflected on lists and counts · [ ] filters and sort combine · [ ] "Back to …" keeps filters · [ ] money figures equal the formulas in 7.4.

**Motion:** [ ] drawer 300 ms · modal fade/rise · menus · charts · [ ] Reduce Motion removes slides, scales and draw-ins.

**Accessibility:** [ ] every control has an accessible name (for example "Actions for TWL-2026-009477") · [ ] focus order follows reading order and is visible · [ ] contrast ≥ 4.5:1 (muted `#626A76` on white passes) · [ ] colour is never the only status signal (badges carry text) · [ ] tables use real header cells · [ ] modals trap focus and restore it · [ ] Arabic plates and place names render right-to-left in their own span.

**Browsers:** [ ] latest Chrome, Edge, Safari, Firefox; [ ] iPadOS Safari and Android Chrome (touch).

---

## 13. Decisions needed (summary)

1. **Narrow-width tables** (768–900 px cramped; < 768 px clipped): adopt card rows below 768 px, and let the sidebar collapse to icons between 768 and 1024 px.
2. **Order rows** should open on row click, not only via ⋯ → View order.
3. **Cancel** should confirm and optionally capture a reason.
4. **Reorder / Track Order / Manual assignment / Deactivate** are visual placeholders in the prototype — implement as specified or remove.
5. **Executive access to "Add" buttons** (Add Contractor, Add Client, New Order): keep hidden (recommended).
6. **Pagination** for 800+ orders.
7. **Real sign-in** supplies the role; remove the `?role=` preview aid once it exists. Also decide whether Operations should lose the "Add …" buttons and whether Executive must lose them everywhere (2.3 †).
8. **Localisation:** English UI today; Arabic data must already render correctly; plan a right-to-left translation of the whole shell.
9. **Maps:** the order-detail map should show the route and live vehicle; keep the "Map unavailable" fallback.

---

## 14. Screenshot index (all 168 files)

| ID | File |
|---|---|
| `CC-full` | `screens/CC-full.jpg` |
| `CC-top` | `screens/CC-top.jpg` |
| `CL-add-modal` | `screens/CL-add-modal.jpg` |
| `CL-detail-tab-analytics` | `screens/CL-detail-tab-analytics.jpg` |
| `CL-detail-tab-orders` | `screens/CL-detail-tab-orders.jpg` |
| `CL-detail-tab-saved-locations` | `screens/CL-detail-tab-saved-locations.jpg` |
| `CL-detail-top` | `screens/CL-detail-top.jpg` |
| `CL-list` | `screens/CL-list.jpg` |
| `CT-add-driver-modal` | `screens/CT-add-driver-modal.jpg` |
| `CT-add-modal` | `screens/CT-add-modal.jpg` |
| `CT-detail` | `screens/CT-detail.jpg` |
| `CT-detail-tab-analytics` | `screens/CT-detail-tab-analytics.jpg` |
| `CT-detail-tab-orders` | `screens/CT-detail-tab-orders.jpg` |
| `CT-detail-tab-vehicles` | `screens/CT-detail-tab-vehicles.jpg` |
| `CT-list` | `screens/CT-list.jpg` |
| `HM-admin-full` | `screens/HM-admin-full.jpg` |
| `HM-admin-top` | `screens/HM-admin-top.jpg` |
| `HM-executive-full` | `screens/HM-executive-full.jpg` |
| `HM-executive-top` | `screens/HM-executive-top.jpg` |
| `HM-operations-attention-bottom` | `screens/HM-operations-attention-bottom.jpg` |
| `HM-operations-full` | `screens/HM-operations-full.jpg` |
| `HM-operations-top` | `screens/HM-operations-top.jpg` |
| `HM-sales-full` | `screens/HM-sales-full.jpg` |
| `HM-sales-top` | `screens/HM-sales-top.jpg` |
| `HM-supply-attention-bottom` | `screens/HM-supply-attention-bottom.jpg` |
| `HM-supply-full` | `screens/HM-supply-full.jpg` |
| `HM-supply-top` | `screens/HM-supply-top.jpg` |
| `INS-clients-admin-d` | `screens/INS-clients-admin-d.jpg` |
| `INS-clients-admin-m` | `screens/INS-clients-admin-m.jpg` |
| `INS-clients-executive-d` | `screens/INS-clients-executive-d.jpg` |
| `INS-clients-executive-m` | `screens/INS-clients-executive-m.jpg` |
| `INS-clients-operations-d` | `screens/INS-clients-operations-d.jpg` |
| `INS-clients-operations-m` | `screens/INS-clients-operations-m.jpg` |
| `INS-clients-sales-d` | `screens/INS-clients-sales-d.jpg` |
| `INS-clients-sales-m` | `screens/INS-clients-sales-m.jpg` |
| `INS-clients-supply-d` | `screens/INS-clients-supply-d.jpg` |
| `INS-clients-supply-m` | `screens/INS-clients-supply-m.jpg` |
| `INS-contractors-admin-d` | `screens/INS-contractors-admin-d.jpg` |
| `INS-contractors-admin-m` | `screens/INS-contractors-admin-m.jpg` |
| `INS-contractors-executive-d` | `screens/INS-contractors-executive-d.jpg` |
| `INS-contractors-executive-m` | `screens/INS-contractors-executive-m.jpg` |
| `INS-contractors-operations-d` | `screens/INS-contractors-operations-d.jpg` |
| `INS-contractors-operations-m` | `screens/INS-contractors-operations-m.jpg` |
| `INS-contractors-sales-d` | `screens/INS-contractors-sales-d.jpg` |
| `INS-contractors-sales-m` | `screens/INS-contractors-sales-m.jpg` |
| `INS-contractors-supply-d` | `screens/INS-contractors-supply-d.jpg` |
| `INS-contractors-supply-m` | `screens/INS-contractors-supply-m.jpg` |
| `INS-drivers-admin-d` | `screens/INS-drivers-admin-d.jpg` |
| `INS-drivers-admin-m` | `screens/INS-drivers-admin-m.jpg` |
| `INS-drivers-executive-d` | `screens/INS-drivers-executive-d.jpg` |
| `INS-drivers-executive-m` | `screens/INS-drivers-executive-m.jpg` |
| `INS-drivers-operations-d` | `screens/INS-drivers-operations-d.jpg` |
| `INS-drivers-operations-m` | `screens/INS-drivers-operations-m.jpg` |
| `INS-drivers-sales-d` | `screens/INS-drivers-sales-d.jpg` |
| `INS-drivers-sales-m` | `screens/INS-drivers-sales-m.jpg` |
| `INS-drivers-supply-d` | `screens/INS-drivers-supply-d.jpg` |
| `INS-drivers-supply-m` | `screens/INS-drivers-supply-m.jpg` |
| `INS-monthly-admin-d` | `screens/INS-monthly-admin-d.jpg` |
| `INS-monthly-admin-m` | `screens/INS-monthly-admin-m.jpg` |
| `INS-monthly-executive-d` | `screens/INS-monthly-executive-d.jpg` |
| `INS-monthly-executive-m` | `screens/INS-monthly-executive-m.jpg` |
| `INS-monthly-operations-d` | `screens/INS-monthly-operations-d.jpg` |
| `INS-monthly-operations-m` | `screens/INS-monthly-operations-m.jpg` |
| `INS-monthly-sales-d` | `screens/INS-monthly-sales-d.jpg` |
| `INS-monthly-sales-m` | `screens/INS-monthly-sales-m.jpg` |
| `INS-monthly-supply-d` | `screens/INS-monthly-supply-d.jpg` |
| `INS-monthly-supply-m` | `screens/INS-monthly-supply-m.jpg` |
| `INS-orders-admin-d` | `screens/INS-orders-admin-d.jpg` |
| `INS-orders-admin-m` | `screens/INS-orders-admin-m.jpg` |
| `INS-orders-executive-d` | `screens/INS-orders-executive-d.jpg` |
| `INS-orders-executive-m` | `screens/INS-orders-executive-m.jpg` |
| `INS-orders-operations-d` | `screens/INS-orders-operations-d.jpg` |
| `INS-orders-operations-m` | `screens/INS-orders-operations-m.jpg` |
| `INS-orders-sales-d` | `screens/INS-orders-sales-d.jpg` |
| `INS-orders-sales-m` | `screens/INS-orders-sales-m.jpg` |
| `INS-orders-supply-d` | `screens/INS-orders-supply-d.jpg` |
| `INS-orders-supply-m` | `screens/INS-orders-supply-m.jpg` |
| `INS-vehicles-admin-d` | `screens/INS-vehicles-admin-d.jpg` |
| `INS-vehicles-admin-m` | `screens/INS-vehicles-admin-m.jpg` |
| `INS-vehicles-executive-d` | `screens/INS-vehicles-executive-d.jpg` |
| `INS-vehicles-executive-m` | `screens/INS-vehicles-executive-m.jpg` |
| `INS-vehicles-operations-d` | `screens/INS-vehicles-operations-d.jpg` |
| `INS-vehicles-operations-m` | `screens/INS-vehicles-operations-m.jpg` |
| `INS-vehicles-sales-d` | `screens/INS-vehicles-sales-d.jpg` |
| `INS-vehicles-sales-m` | `screens/INS-vehicles-sales-m.jpg` |
| `INS-vehicles-supply-d` | `screens/INS-vehicles-supply-d.jpg` |
| `INS-vehicles-supply-m` | `screens/INS-vehicles-supply-m.jpg` |
| `MO-detail-active` | `screens/MO-detail-active.jpg` |
| `MO-detail-top` | `screens/MO-detail-top.jpg` |
| `MO-list` | `screens/MO-list.jpg` |
| `MO-new-modal-step1` | `screens/MO-new-modal-step1.jpg` |
| `OD-after-assign-status-assigned` | `screens/OD-after-assign-status-assigned.jpg` |
| `OD-assign-all-selected` | `screens/OD-assign-all-selected.jpg` |
| `OD-assign-contractor-selected` | `screens/OD-assign-contractor-selected.jpg` |
| `OD-assign-driver-modal` | `screens/OD-assign-driver-modal.jpg` |
| `OD-assigned-sales` | `screens/OD-assigned-sales.jpg` |
| `OD-cancel-order-prompt` | `screens/OD-cancel-order-prompt.jpg` |
| `OD-cancelled-sales` | `screens/OD-cancelled-sales.jpg` |
| `OD-completed-sales` | `screens/OD-completed-sales.jpg` |
| `OD-edit-order-modal-review` | `screens/OD-edit-order-modal-review.jpg` |
| `OD-in-progress-sales` | `screens/OD-in-progress-sales.jpg` |
| `OD-monthly-day-sales` | `screens/OD-monthly-day-sales.jpg` |
| `OD-pending-executive-readonly` | `screens/OD-pending-executive-readonly.jpg` |
| `OD-pending-sales` | `screens/OD-pending-sales.jpg` |
| `OD-pending-supply-actions` | `screens/OD-pending-supply-actions.jpg` |
| `OF-1-client-empty` | `screens/OF-1-client-empty.jpg` |
| `OF-1-client-filled` | `screens/OF-1-client-filled.jpg` |
| `OF-1-client-new-client-tab` | `screens/OF-1-client-new-client-tab.jpg` |
| `OF-2-trip-basics-empty` | `screens/OF-2-trip-basics-empty.jpg` |
| `OF-2-trip-basics-filled` | `screens/OF-2-trip-basics-filled.jpg` |
| `OF-3-cargo-empty` | `screens/OF-3-cargo-empty.jpg` |
| `OF-3-cargo-filled` | `screens/OF-3-cargo-filled.jpg` |
| `OF-4-add-waypoint-form` | `screens/OF-4-add-waypoint-form.jpg` |
| `OF-4-load-bookmarks` | `screens/OF-4-load-bookmarks.jpg` |
| `OF-4-waypoints-empty` | `screens/OF-4-waypoints-empty.jpg` |
| `OF-4-waypoints-two-loaded` | `screens/OF-4-waypoints-two-loaded.jpg` |
| `OF-5-review` | `screens/OF-5-review.jpg` |
| `OF-6-after-create` | `screens/OF-6-after-create.jpg` |
| `OR-filter-completed-monthly` | `screens/OR-filter-completed-monthly.jpg` |
| `OR-filter-status-completed` | `screens/OR-filter-status-completed.jpg` |
| `OR-filter-status-open` | `screens/OR-filter-status-open.jpg` |
| `OR-filter-triptype-open` | `screens/OR-filter-triptype-open.jpg` |
| `OR-list-admin` | `screens/OR-list-admin.jpg` |
| `OR-list-executive` | `screens/OR-list-executive.jpg` |
| `OR-list-operations` | `screens/OR-list-operations.jpg` |
| `OR-list-sales` | `screens/OR-list-sales.jpg` |
| `OR-list-supply` | `screens/OR-list-supply.jpg` |
| `OR-new-order-modal-empty` | `screens/OR-new-order-modal-empty.jpg` |
| `OR-row-menu-sales-pending` | `screens/OR-row-menu-sales-pending.jpg` |
| `OR-search-no-results` | `screens/OR-search-no-results.jpg` |
| `OR-sort-open` | `screens/OR-sort-open.jpg` |
| `RS-drivers-list` | `screens/RS-drivers-list.jpg` |
| `RS-vehicle-inspector` | `screens/RS-vehicle-inspector.jpg` |
| `RS-vehicles-board` | `screens/RS-vehicles-board.jpg` |
| `RW-1024x768-small-laptop-ipad-landscape-1-home` | `screens/RW-1024x768-small-laptop-ipad-landscape-1-home.jpg` |
| `RW-1024x768-small-laptop-ipad-landscape-2-orders` | `screens/RW-1024x768-small-laptop-ipad-landscape-2-orders.jpg` |
| `RW-1024x768-small-laptop-ipad-landscape-3-order-detail` | `screens/RW-1024x768-small-laptop-ipad-landscape-3-order-detail.jpg` |
| `RW-1024x768-small-laptop-ipad-landscape-4-new-order-modal` | `screens/RW-1024x768-small-laptop-ipad-landscape-4-new-order-modal.jpg` |
| `RW-1280x800-laptop-1-home` | `screens/RW-1280x800-laptop-1-home.jpg` |
| `RW-1280x800-laptop-2-orders` | `screens/RW-1280x800-laptop-2-orders.jpg` |
| `RW-1280x800-laptop-3-order-detail` | `screens/RW-1280x800-laptop-3-order-detail.jpg` |
| `RW-1280x800-laptop-4-new-order-modal` | `screens/RW-1280x800-laptop-4-new-order-modal.jpg` |
| `RW-1920x1080-desktop-large-1-home` | `screens/RW-1920x1080-desktop-large-1-home.jpg` |
| `RW-1920x1080-desktop-large-2-orders` | `screens/RW-1920x1080-desktop-large-2-orders.jpg` |
| `RW-1920x1080-desktop-large-3-order-detail` | `screens/RW-1920x1080-desktop-large-3-order-detail.jpg` |
| `RW-1920x1080-desktop-large-4-new-order-modal` | `screens/RW-1920x1080-desktop-large-4-new-order-modal.jpg` |
| `RW-390x844-phone-1-home` | `screens/RW-390x844-phone-1-home.jpg` |
| `RW-390x844-phone-2-orders` | `screens/RW-390x844-phone-2-orders.jpg` |
| `RW-390x844-phone-3-order-detail` | `screens/RW-390x844-phone-3-order-detail.jpg` |
| `RW-390x844-phone-4-new-order-modal` | `screens/RW-390x844-phone-4-new-order-modal.jpg` |
| `RW-390x844-phone-5-nav-drawer-open` | `screens/RW-390x844-phone-5-nav-drawer-open.jpg` |
| `RW-768x1024-tablet-portrait-1-home` | `screens/RW-768x1024-tablet-portrait-1-home.jpg` |
| `RW-768x1024-tablet-portrait-2-orders` | `screens/RW-768x1024-tablet-portrait-2-orders.jpg` |
| `RW-768x1024-tablet-portrait-3-order-detail` | `screens/RW-768x1024-tablet-portrait-3-order-detail.jpg` |
| `RW-768x1024-tablet-portrait-4-new-order-modal` | `screens/RW-768x1024-tablet-portrait-4-new-order-modal.jpg` |
| `RW-834x1112-ipad-portrait-1-home` | `screens/RW-834x1112-ipad-portrait-1-home.jpg` |
| `RW-834x1112-ipad-portrait-2-orders` | `screens/RW-834x1112-ipad-portrait-2-orders.jpg` |
| `RW-834x1112-ipad-portrait-3-order-detail` | `screens/RW-834x1112-ipad-portrait-3-order-detail.jpg` |
| `RW-834x1112-ipad-portrait-4-new-order-modal` | `screens/RW-834x1112-ipad-portrait-4-new-order-modal.jpg` |
| `ST-account` | `screens/ST-account.jpg` |
| `ST-cargo-types` | `screens/ST-cargo-types.jpg` |
| `ST-notifications` | `screens/ST-notifications.jpg` |
| `ST-rate-card` | `screens/ST-rate-card.jpg` |
| `ST-rate-card-admin` | `screens/ST-rate-card-admin.jpg` |
| `ST-rate-card-modal` | `screens/ST-rate-card-modal.jpg` |
| `ST-team` | `screens/ST-team.jpg` |
| `ST-team-admin` | `screens/ST-team-admin.jpg` |
| `ST-team-invite-modal` | `screens/ST-team-invite-modal.jpg` |
