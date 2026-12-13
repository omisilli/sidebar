# sidebar

Sidebars in three floors — **up**, **main** and **down** — from any side of
the screen, with any motion: a phone's menu, a cart, a filter, a booking
form, a language picker. Every kind is one panel with other settings, so
there is no component to learn: the markup below and a few CSS variables.

Opening and closing are left to
[`@plusguard/target-functions`](https://github.com/omisilli/target-functions):
its commands, scroll lock, Escape, focus and `aria-expanded`. This package
only says where the panel is, how it comes, and how its floors are laid.
With Lenis or without; with
[`@plusguard/scrollbar`](https://github.com/omisilli/scrollbar) or without.

```html
<button data-pg-target-functions="toggle-menu">Menu</button>

<aside
    class="menu"
    data-pg-target="menu"
    data-pg-target-active="false"
    data-pg-target-scroll-lock="true"
    data-pg-sidebar
    data-lenis-prevent
>
    <div data-pg-sidebar-up>…stays at the top…</div>
    <div data-pg-sidebar-main>…scrolls…</div>
    <div data-pg-sidebar-down>…stays at the bottom…</div>
</aside>
<div
    data-pg-target="menu"
    data-pg-target-active="false"
    data-pg-target-functions="close-menu"
    data-pg-sidebar-backdrop
></div>
```

```sh
npm install @plusguard/sidebar @plusguard/target-functions
```

```ts
import { initSidebar } from "@plusguard/sidebar";
import { initTargetFunctions } from "@plusguard/target-functions";
import "@plusguard/target-functions/index.css";
import "@plusguard/sidebar/index.css";

initSidebar(); // first: a sidebar the address opens (#menu) is already on its side
initTargetFunctions();
```

Or from CSS, which lets you pick the cascade layer:

```css
@import "@plusguard/sidebar/index.css" layer(components);
```

### Without a build step

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/target-functions@3.3.2/index.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/sidebar@1.0.2/index.css" />

<script type="module">
    import { initSidebar } from "https://cdn.jsdelivr.net/npm/@plusguard/sidebar@1.0.2/dist/index.js";
    import { initTargetFunctions } from "https://cdn.jsdelivr.net/npm/@plusguard/target-functions@3.3.2/dist/index.js";

    initSidebar();
    initTargetFunctions();
</script>
```

Pin the versions on a live site. A pinned URL never changes; `@1` follows
the newest 1.x release. target-functions 3.3.0 or later: a sidebar stays
closed on a computer with its `--pg-target-stay-closed`.

## Files

| File         | Is                                                                   |
| ------------ | -------------------------------------------------------------------- |
| `index.css`  | The panel, its floors, its sides and motion, the backdrop            |
| `index.ts`   | `initSidebar` — reads each panel's side from its CSS (see [Notes](#notes)) |
| `dist/`      | `index.ts`, built                                                    |

## Three floors

A panel is the screen's height (`100dvh`) and has three floors:

```
┌──────────────────────┐
│ -up      stays       │  a title, a back row, the close
├──────────────────────┤
│                      │
│ -main    scrolls     │  the list, the form, the text
│                      │
├──────────────────────┤
│ -down    stays       │  the total and "Check out", contact buttons
└──────────────────────┘
```

Only `-main` scrolls. `-up` and `-down` are as tall as what is in them;
`-main` takes the rest. Any of them may be left out — and a floor left out
takes no room — so the kinds of old are just where you put things:

| Kind                         | Markup                                                  |
| ---------------------------- | ------------------------------------------------------- |
| All of it scrolls            | only `-main`                                            |
| The top stays                | `-up` + `-main`                                         |
| The bottom stays             | `-main` + `-down`                                       |
| Both stay                    | `-up` + `-main` + `-down`                               |
| The bottom scrolls with it   | put the bottom inside `-main`                           |

### Why floors

- **What you need is always in reach.** The close, the back row, the
  title, the total and its button never scroll away. No one scrolls a long
  menu to find the way out, or a long form to find "Book now".
- **One skeleton for every kind.** A menu, a cart, a filter, a booking
  form, a language picker — the same three floors. A kind is where you put
  things and a few variables: nothing new to learn, for a person or for a
  model writing it.
- **Nothing measured.** The floors are a grid: no fixed heights, no script
  working out what is left for the list. A longer title or a second button
  just takes its room.
- **The scroll stays inside.** `-main` scrolls on its own and holds its
  scroll (`overscroll-behavior: contain`); the page behind does not move —
  target-functions' scroll lock, and `data-lenis-prevent` under Lenis.
- **A bar along the list alone.** `@plusguard/scrollbar`'s strip put in
  the panel lies along `-main` only, never over the top or the bottom —
  see [With scrollbar](#with-scrollbar).
- **The bottom stays on a phone.** The panel is `100dvh` tall: as the
  browser's address bar comes and goes, the bottom floor stays on screen.

Each floor is a direct child of the panel; the order in the markup does
not matter, each goes to its own row.

## Attributes

| Attribute                  | On       | Meaning                                                      |
| -------------------------- | -------- | ------------------------------------------------------------ |
| `data-pg-sidebar`          | panel    | It is a sidebar. The panel is also a target: `data-pg-target`, `data-pg-target-active`, `data-pg-target-scroll-lock` |
| `data-pg-sidebar-up`       | inside   | The top floor: stays                                         |
| `data-pg-sidebar-main`     | inside   | The middle floor: scrolls                                    |
| `data-pg-sidebar-down`     | inside   | The bottom floor: stays                                      |
| `data-pg-sidebar-backdrop` | backdrop | The shade behind it. Give it the panel's name, so it opens with it, and `close-…` to close both on a press |
| `data-pg-sidebar-from`     | panel    | Written by `initSidebar`, from `--pg-sidebar-from`           |
| `data-pg-sidebar-align`    | panel    | Written by `initSidebar`, from `--pg-sidebar-align`          |
| `data-pg-sidebar-hover`    | trigger  | A mouse coming onto it runs its commands, as a press would — see [Tabs on hover](#tabs-on-hover) |
| `data-pg-sidebar-leave`    | any      | Commands run when the mouse leaves it, unless onto another with the same value — see [Closing as the mouse leaves](#closing-as-the-mouse-leaves) |

## Settings

On the panel — media queries welcome, so a kind may change with the
screen:

| Variable                  | Default              | Meaning                                                 |
| ------------------------- | -------------------- | ------------------------------------------------------- |
| `--pg-sidebar-from`       | `right`              | `right` · `left` · `top` · `bottom`                     |
| `--pg-sidebar-width`      | `min(85vw, 22rem)`   | Its width (`100%`: the whole screen); top and bottom: `100%` |
| `--pg-sidebar-align`      | `end`                | Top and bottom, narrower than the screen: the edge it keeps to — `start` · `center` · `end` |
| `--pg-sidebar-height`     | `auto`               | Top and bottom: its height (`auto`: what is in it, at most the screen) |
| `--pg-sidebar-top`        | `0px`                | Room left above it: a header that stays                 |
| `--pg-sidebar-shift`      | `100%`               | How far it travels, of its own size (`0`: in place)     |
| `--pg-sidebar-scale`      | `1`                  | Its size as it starts (`0.95`: it grows)                |
| `--pg-sidebar-fade`       | `1`                  | Its opacity as it starts (`0`: it comes in)             |
| `--pg-sidebar-origin`     | its side             | The point it grows from                                 |
| `--pg-sidebar-duration`   | `0.5s`               | In and out                                              |
| `--pg-sidebar-easing`     | `ease`               |                                                         |
| `--pg-sidebar-layer`      | `300`                | Its `z-index`; the backdrop one below                   |
| `--pg-sidebar-shade`      | `rgb(0 0 0 / 0.3)`   | The backdrop                                            |
| `--pg-sidebar-leave-delay` | `0.25s`            | On a `data-pg-sidebar-leave` element: the wait before its commands run |
| `--pg-target-stay-closed` | `true` from 64rem    | target-functions': it stays closed there — see below    |

Its look — ground, shadow, what is in it — is your page's. Its ground
(`Canvas`) weighs nothing, so a class of yours wins.

## On a computer

From 64rem on, a sidebar and its backdrop stay closed — target-functions'
`--pg-target-stay-closed`: a phone's menu has no place on a computer. No
button opens it there, and one open as the window widens really closes:
the page is free again and the backdrop goes. Hiding it with
`display: none` would leave it open — the page locked, with nothing on
screen to free it.

A sidebar that belongs on a computer too — a cart, a filter, a booking
form — says so, the panel and its backdrop both:

```css
.cart,
.cart-backdrop {
    --pg-target-stay-closed: false;
}
```

Or moves the line: `false`, then `true` from where it should stop.

## Over one another

A sidebar opened from another lies over it: the later in the page is on
top, or give it a higher `--pg-sidebar-layer`. A second name for all the
steps lets one button close them together:

```html
<!-- in the menu: -->
<button data-pg-target-functions="open-collections">Collections ›</button>

<section data-pg-target="collections step" data-pg-target-active="false"
         data-pg-target-scroll-lock="true" data-pg-sidebar data-lenis-prevent>
    <div data-pg-sidebar-up>
        <button data-pg-target-functions="close-collections">‹ Collections</button>
    </div>
    <div data-pg-sidebar-main>…</div>
</section>

<!-- the menu's own close: -->
<button data-pg-target-functions="close-menu close-step">×</button>
```

Escape closes the one opened last: the step before the menu.

## Tabs on hover

A computer's menu often changes its tabs as the mouse passes over them —
a column of titles, and beside it the links of the one under the mouse.
target-functions opens on a press; `data-pg-sidebar-hover` on a trigger
runs its commands when a mouse comes onto it, too:

```html
<ul>
    <li><button data-pg-sidebar-hover aria-controls="t-solutions"
                data-pg-target-functions="close-tab-except-solutions open-solutions">Solutions</button></li>
    <li><button data-pg-sidebar-hover aria-controls="t-company"
                data-pg-target-functions="close-tab-except-company open-company">Company</button></li>
</ul>
<nav id="t-solutions" data-pg-target="solutions tab" data-pg-target-active="true">…</nav>
<nav id="t-company"   data-pg-target="company tab"   data-pg-target-active="false">…</nav>
```

- Use `open`, not `toggle`: the mouse passes over a tab more than once.
- A link may carry it: the mouse shows what is under it, a press still
  follows the link.
- Only a mouse. A finger or a pen presses — a hover first would open and
  then the press again — and the keyboard presses too.

### Closing as the mouse leaves

A menu that opens under the mouse often closes when the mouse leaves it —
and leaving the title for the menu below must not count.
`data-pg-sidebar-leave` holds commands that run when the mouse leaves the
element, unless it goes onto another with the same value. Give it to the
title and to the menu: one place, made of two.

```html
<li data-pg-sidebar-leave="close-mega">
    <a href="/products" data-pg-sidebar-hover data-pg-target-functions="open-mega">Products</a>
    <button aria-label="Products" aria-controls="mega" data-pg-target-functions="toggle-mega">▾</button>
</li>
…
<nav id="mega" data-pg-target="mega" data-pg-target-active="false" data-pg-sidebar
     data-pg-sidebar-leave="close-mega">…</nav>
```

- Out of the window closes it too, and so does Escape — target-functions
  keeps Escape for panels that lock the page, and this one does not.
- Not at once: after `--pg-sidebar-leave-delay` (`0.25s`), set on the
  element or above it. A mouse that slips off and comes back in that time
  keeps it open — as does one that outruns a menu still coming down. `0s`
  closes at once.
- Again only a mouse. With no mouse — a tablet, the keyboard — nothing
  opens it but a press: give it a button, as the ▾ above.
- No scroll lock on a menu like this: the page may scroll under the mouse.

## Kinds

Each one is the panel above with these settings.

**From the right** — the default: nothing to set.

**From the left**

```css
.nav { --pg-sidebar-from: left; }
```

**From the bottom on a phone, from the left on a computer** — a filter:

```css
.filter { --pg-sidebar-from: bottom; --pg-sidebar-height: 85dvh; }
@media (width >= 64rem) {
    .filter, .filter-backdrop { --pg-target-stay-closed: false; }
    .filter { --pg-sidebar-from: left; }
}
```

**From the top, the whole screen** — a language picker:

```css
.language { --pg-sidebar-from: top; --pg-sidebar-height: 100dvh; }
```

**From the top, 85% of the width, at the right** — a smaller one:

```css
.language { --pg-sidebar-from: top; --pg-sidebar-width: 85%; }
```

At the left instead: `--pg-sidebar-align: start`; in the middle: `center`.

**It grows** — a shop's phone menu: the whole screen, over the header,
from 95%, nothing travels; its top row, with the menu's button, stands in
for the header. Only `-main`: its buttons scroll with the list.

```css
.menu {
    --pg-sidebar-from: top;
    --pg-sidebar-height: 100dvh;
    --pg-sidebar-shift: 0;
    --pg-sidebar-scale: 0.95;
    --pg-sidebar-fade: 0;
    --pg-sidebar-duration: 0.2s;
    --pg-sidebar-easing: cubic-bezier(0, 0, 0.2, 1);
}
```

Under a header that stays instead: `--pg-sidebar-top: 4rem` (the header's
height) and `--pg-sidebar-height: calc(100dvh - 4rem)`.

**A step further, the whole screen** — over the menu:

```css
.step { --pg-sidebar-width: 100%; --pg-sidebar-layer: 500; }
```

**The whole screen, step by step** — a site's phone menu: the menu and
every step from the right, the whole screen. Its top floor holds the logo,
the language and a close; each step has a back row and the same close.
One name for all of them shuts every level at once:

```html
<nav class="full" data-pg-target="full fullall" …>
    <div data-pg-sidebar-up>
        <a href="/">Logo</a>
        <button data-pg-target-functions="open-fulllanguage">English</button>
        <button data-pg-target-functions="close-fullall">×</button>
    </div>
    <div data-pg-sidebar-main>
        <button data-pg-target-functions="open-fullsolutions">Solutions ›</button> …
    </div>
</nav>
<section class="full" data-pg-target="fullsolutions fullall" …>
    <div data-pg-sidebar-up>
        <button data-pg-target-functions="close-fullsolutions">‹ Solutions</button>
        <button data-pg-target-functions="close-fullall">×</button>
    </div>
    <div data-pg-sidebar-main>…</div>
</section>
```

```css
.full { --pg-sidebar-width: 100%; }
```

**From the left, level by level** — a shop's departments, each level over
the one before; the shade shares the group's name, so a press on it closes
every level:

```css
.leftnav { --pg-sidebar-from: left; }
```

```html
<nav class="leftnav" data-pg-target="left leftall" …>…</nav>
<div data-pg-target="left leftall" data-pg-target-functions="close-leftall"
     data-pg-target-active="false" data-pg-sidebar-backdrop></div>
<section class="leftnav" data-pg-target="leftrooms leftall" …>…</section>
```

**A booking form** — on a computer too, all three floors: its title stays
at the top, the form scrolls, the total and the button stay at the bottom;
the terms open over it:

```html
<aside class="book" data-pg-target="book" …>
    <div data-pg-sidebar-up>Book this tour ×</div>
    <form data-pg-sidebar-main>…
        <button type="button" data-pg-target-functions="open-terms">terms</button>
    </form>
    <div data-pg-sidebar-down>€240 · Book now</div>
</aside>
<div class="bookshade" data-pg-target="book" data-pg-target-functions="close-book close-terms" …></div>
<section class="terms" data-pg-target="terms" …>…</section>
```

```css
.book, .bookshade, .terms { --pg-target-stay-closed: false; }
.book, .terms { --pg-sidebar-width: min(100%, 26rem); }
.terms { --pg-sidebar-layer: 310; }
```

**Only on a computer** — the other way round: closed on a phone, open from
64rem on:

```css
.panel, .panel-shade { --pg-target-stay-closed: true; }
@media (width >= 64rem) {
    .panel, .panel-shade { --pg-target-stay-closed: false; }
}
```

**It only comes in** — nothing travels:

```css
.panel { --pg-sidebar-shift: 0; --pg-sidebar-fade: 0; }
```

**Dark, and what is in it follows** — the panel comes in, in 0.7s; its
lines after it, one by one, from 10% to the right. The lines are the
page's own CSS, on the panel's state:

```css
.dark {
    --pg-sidebar-width: 100%;
    --pg-sidebar-shift: 0;
    --pg-sidebar-fade: 0;
    --pg-sidebar-duration: 0.7s;
}
.dark .line {
    opacity: 0;
    translate: 10% 0;
    transition: opacity 0.3s ease, translate 0.3s ease;
}
.dark[data-pg-target-active="true"] .line {
    opacity: 1;
    translate: 0 0;
    transition-delay: calc(0.2s + var(--i) * 0.07s); /* style="--i: 0", 1, 2… */
}
```

## With Lenis

Nothing to connect. Give the page's Lenis `autoToggle` and load its CSS:
it stops while a panel locks the page, and starts again when the last one
closes. `data-lenis-prevent` on each panel keeps its own scroll:

```ts
import Lenis from "lenis";
import "lenis/dist/lenis.css";

new Lenis({ autoRaf: true, autoToggle: true });
```

## With scrollbar

`@plusguard/scrollbar`'s strip goes **in the panel, beside `-main`** —
not inside it, where it would scroll away. Give `-main` an id and name it:

```html
<aside data-pg-target="menu" … data-pg-sidebar data-lenis-prevent>
    <div data-pg-sidebar-up>…</div>
    <div data-pg-sidebar-main id="menu-main">…</div>
    <div data-pg-scrollbar="#menu-main">
        <div data-pg-scrollbar-grip><div data-pg-scrollbar-thumb></div></div>
    </div>
    <div data-pg-sidebar-down>…</div>
</aside>
```

This package lays the strip in `-main`'s row of the panel's grid: it runs
from the bottom of `-up` to the top of `-down`, whatever their heights.
scrollbar hides `-main`'s own bar and shows its strip only when there is
something to scroll.

## Accessibility

target-functions' — Escape closes the one opened last, focus moves into
the panel and back to its button, `aria-expanded` follows. The panel
itself: a `<nav>` for a menu, an `<aside>` or `<section>` with an
`aria-label` for the rest. A closed panel is `visibility: hidden`, so
nothing in it is reached by Tab or read out.

## React

Call both once, in an effect, `initSidebar` first — each returns its own
cleanup:

```tsx
useEffect(() => {
    const stopSidebar = initSidebar();
    const stopTargets = initTargetFunctions();
    return () => {
        stopTargets();
        stopSidebar();
    };
}, []);
```

JSX writes the starting state (`data-pg-target-active="false"`) only;
target-functions owns it from then on. Give the floor attributes an empty
value — `data-pg-sidebar-up=""` — as JSX writes `"true"` for a bare one.

See [`examples/react/Example.tsx`](examples/react/Example.tsx): the
floors, named, and the six kinds with the switch that opens them on a
computer too — the same page as
[`examples/static/index.html`](examples/static/index.html), with its texts,
the custom menus' list and `?lenis` in its address for Lenis and `?bar`
for scrollbar, together or apart. The custom menus themselves are plain
HTML pages, in `examples/static/menus/`.

## Notes

- **The side and the edge are read by the script.** CSS cannot choose its
  rules by a variable's value, so `initSidebar` reads `--pg-sidebar-from`
  and `--pg-sidebar-align` and writes them as `data-pg-sidebar-from` and
  `-align` — at the start, as the window changes, and at each press before
  target-functions opens anything. That is how a media query can move
  them. Without the script, every sidebar comes from the right.
- **Reduced motion**: it shows and goes; nothing travels.
