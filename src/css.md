# SlimeHive-Web Styling Guide

## Overview

There are **no external CSS files** in this project. All styling is done with **React inline styles** (`style={{ }}` props and `React.CSSProperties` objects) directly inside `.tsx` component files.

Responsive behavior is handled via the `useIsMobile()` hook (viewport < 640px), which conditionally renders entirely different layouts rather than using CSS media queries.

---

## Design Theme

| Token | Value | Usage |
|-------|-------|-------|
| Background | `#000` | Page background |
| Panel bg | `#0a0a0a` to `#050505` | Sidebars, cards, drawers |
| Card bg | `#0a0a0a` | Gallery cards |
| Input bg | `#111` | Text inputs, buttons |
| Border | `#222` to `#333` | Dividers, card borders |
| Text primary | `#B0B5C9` | Body text |
| Text secondary | `#999`, `#777`, `#666` | Muted labels |
| Accent cyan | `#0af` | Links, active states, titles |
| Accent green | `#0f0` | Play button, primary actions, demo cards |
| Accent red | `#f44` | Stop button, delete actions |
| Font | `'Courier New', monospace` | Everything |

---

## Styling Patterns

### 1. Style Object Constants (bottom of each file)

```typescript
const btnStyle: React.CSSProperties = {
  background: '#111',
  color: '#B0B5C9',
  border: '1px solid #333',
  fontFamily: 'monospace',
  padding: '6px 8px',
  cursor: 'pointer',
  fontSize: 13,
};
```

### 2. Inline Styles in JSX

```tsx
<div style={{ display: 'flex', color: '#0af', fontSize: 14 }} />
```

### 3. Conditional / Dynamic Styles

```tsx
style={{
  background: isActive ? '#1a2a1a' : '#111',
  color: isActive ? '#0f0' : '#666',
  border: `1px solid ${isActive ? '#0f0' : '#333'}`,
}}
```

### 4. Style Functions (parameterized)

```typescript
function mobileFabStyle(color: string, bg: string): React.CSSProperties {
  return { width: 48, height: 48, borderRadius: '50%', background: bg, color, border: `2px solid ${color}`, ... };
}
```

---

## Where to Find Styles (by component)

### Lobby.tsx — Landing Page

| Style Constant | What It Controls |
|----------------|-----------------|
| `sidebarStyle` | Desktop left sidebar (width, padding, border) |
| `mobileHeaderStyle` | Mobile top bar (hamburger + logo + search) |
| `mobileHeaderSearchStyle` | Search input in mobile header |
| `hamburgerBtnStyle` | Hamburger menu button |
| `mobileDrawerStyle` | Mobile slide-over navigation drawer |
| `backdropStyle` | Dark overlay behind mobile drawer |
| `primaryBtn` | "START SOLO" button (green border) |
| `sidebarBtn` | "CONFIGURE" button |
| `configDropdownStyle` | Desktop config dropdown panel |
| `mobileConfigDropdownStyle` | Mobile config dropdown panel |
| `footerLink` | Info links (ABOUT, FAQ, etc.) |

**To make side menu items larger**, edit `footerLink` at the bottom of `Lobby.tsx`:

```typescript
const footerLink: React.CSSProperties = {
  fontFamily: "'Courier New', monospace",
  fontSize: 11,        // <-- increase this (e.g. 14)
  letterSpacing: 1,
  cursor: 'pointer',
  textTransform: 'uppercase',
};
```

Also adjust the gap in the parent container (search for `gap: 18` in the info links section).

### Gallery.tsx — Saved Sims & Demos

| Style Constant | What It Controls |
|----------------|-----------------|
| `gridStyle` | Desktop flex-wrap grid for cards |
| `mobileGridStyle` | Mobile 3-column CSS grid |
| `cardStyle` | Base card appearance (bg, border) |
| `searchInputStyle` | Search input field |
| `filterChipStyle` | Mode/tag filter chips |
| `tagChipReadOnlyStyle` | Tag badges on expanded cards |
| `deleteConfirmStyle` | Red delete confirmation box |
| `btnBase` | Action buttons (REPLAY, CONFIRM, CANCEL) |

Demo cards use inline `borderColor: '#0f0'` and green-tinted backgrounds.

### SimulationView.tsx — Simulation Screen

| Style Constant | What It Controls |
|----------------|-----------------|
| `mobileTopBarStyle` | Mobile top bar (LOBBY button, speed, viz mode) |
| `mobileTopBtnStyle` | "< LOBBY" back button |
| `mobileStatsOverlayStyle` | Floating stats bar (tick, drones, queen food) |
| `mobileFabStyle()` | Circular play/stop/expand buttons |
| `mobileDrawerBtnStyle` | Buttons inside mobile bottom drawer |
| `selectStyle` | Viz mode dropdown |
| `panelStyle` | Desktop side panels |

Player controls bar position is set inline with `left: '20%'`, `right: '15%'`, `bottom: '33vh'`.

### ConfigPanel.tsx — Settings UI

Styles are mostly inline. Key patterns:
- Section headers: `fontSize: 12, color: '#0af', letterSpacing: 1`
- Labels: `fontSize: 12, color: '#aaa'`
- Number inputs: `width: 50, background: '#111', color: '#0af', border: '1px solid #333'`
- Includes a `<style>` tag to hide browser number input spinners

### SaveDialog.tsx — Save Modal

- Overlay: `background: 'rgba(0,0,0,0.7)'`
- Dialog box: `background: '#0a0a0a', border: '1px solid #333'`
- Input fields, tag chips, and action buttons styled inline

### DroneRegistry.tsx — Live Drone Stats

- Drone rows with color-coded IDs (hashed from drone ID)
- Dead drones highlighted in red
- All inline styles

---

## Responsive Strategy

```
useIsMobile() hook (< 640px)
  ├── true  → render mobile layout (drawers, bottom panels, 3-col grid)
  └── false → render desktop layout (sidebars, flex-wrap grid, panels)
```

No CSS media queries are used. The hook returns a boolean and components render entirely different JSX trees.

### Mobile-Specific Layout Features

- **Lobby**: hamburger drawer instead of sidebar, search in header bar
- **Gallery**: `display: grid; grid-template-columns: repeat(3, 1fr)` instead of flex-wrap
- **SimulationView**: bottom drawer with tabs instead of side panels, FAB buttons instead of sidebar controls
- **Safe area**: `paddingTop: max(2vh, env(safe-area-inset-top))` on mobile header for iOS notch

---

## How to Make Common Changes

### Change a color globally
Search for the hex value (e.g. `#0af`) across all `.tsx` files. There's no central theme file — each component defines its own colors.

### Change font size of a component
Find the style constant at the bottom of the component file, or search for `fontSize:` in the inline styles.

### Add a new style
Define a `const` at the bottom of the file:
```typescript
const myStyle: React.CSSProperties = { /* ... */ };
```
Then reference it: `<div style={myStyle} />`

### Add hover/focus effects
Inline styles don't support `:hover`. Options:
1. Use `onMouseEnter`/`onMouseLeave` with state
2. Add a `<style>` tag (like ConfigPanel does for input spinners)
3. Create a `.css` file and import it (would be the first in the project)
