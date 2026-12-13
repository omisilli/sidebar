"use client";

import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { initSidebar } from "@plusguard/sidebar";
import { initTargetFunctions } from "@plusguard/target-functions";
import { initScrollbar } from "@plusguard/scrollbar";
import "@plusguard/target-functions/index.css";
import "@plusguard/sidebar/index.css";
import "@plusguard/scrollbar/index.css";

/*
 * Mount once, high in the tree: the sidebar's side first, so a sidebar the
 * address opens (#menu) is on its side when target-functions opens it.
 *
 * With Lenis: nothing to connect. Give the root Lenis autoToggle (and its
 * lenis.css) — it stops by itself while a panel locks the page — and each
 * panel data-lenis-prevent, as below:
 *
 *   <ReactLenis root options={{ autoToggle: true }}>…</ReactLenis>
 */
export function Sidebars() {
    useEffect(() => {
        const stopSidebar = initSidebar();
        const stopTargets = initTargetFunctions();
        return () => {
            stopTargets();
            stopSidebar();
        };
    }, []);
    return null;
}

/*
 * The floors. Each kind below is one panel with other settings: where it
 * comes from, how, and which of its floors stay — -up and -down stay,
 * -main scrolls. JSX writes "true" for a bare attribute, so the floors get
 * an empty value. The look is the static example's CSS.
 *
 * From 64rem on a sidebar stays closed (--pg-target-stay-closed: true);
 * the switch sets it to false for every sidebar here, to see them on a
 * computer too:
 *
 *   body:has(.switch[data-pg-target="deskmode"][data-pg-target-active="true"])
 *       :is([data-pg-sidebar], [data-pg-sidebar-backdrop]) {
 *       --pg-target-stay-closed: false;
 *   }
 *
 * With @plusguard/scrollbar, its strip goes in the panel beside -main, which
 * gets an id — this package lays it along -main alone:
 *
 *   <div data-pg-sidebar-main="" id="floors-main">…</div>
 *   <div data-pg-scrollbar="#floors-main">
 *       <div data-pg-scrollbar-grip><div data-pg-scrollbar-thumb /></div>
 *   </div>
 */
const Chevron = () => (
    <svg className="k-chevron" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 6l6 6l-6 6" />
    </svg>
);
const BackArrow = () => (
    <svg className="k-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 6l-6 6l6 6" />
    </svg>
);
const Cross = () => (
    <svg className="k-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18 6 6 18M6 6l12 12" />
    </svg>
);
const Globe = () => (
    <svg className="k-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z" />
    </svg>
);

/* What every sidebar carries. JSX writes the starting state only. */
const sidebar = {
    "data-pg-target-active": "false",
    "data-pg-target-scroll-lock": "true",
    "data-pg-sidebar": "",
    "data-lenis-prevent": "",
} as const;

function Close({ commands }: { commands: string }) {
    return (
        <button type="button" className="k-x" aria-label="Close" data-pg-target-functions={commands}>
            <Cross />
        </button>
    );
}

function Opener({ name, label }: { name: string; label: string }) {
    return (
        <li>
            <button type="button" data-pg-target-functions={`open-${name}`}>
                {label} <Chevron />
            </button>
        </li>
    );
}

function Links({ items, current }: { items: string[]; current?: string }) {
    return (
        <>
            {items.map((item) => (
                <li key={item}>
                    <a href="#" aria-current={item === current ? "page" : undefined}>
                        {item}
                    </a>
                </li>
            ))}
        </>
    );
}

/* A step further: its back row closes it; the close shuts every level —
   they all carry the group's name too. */
type StepProps = {
    className: string;
    name: string;
    group: string;
    title: string;
    items?: string[];
    current?: string;
    children?: ReactNode;
};
function Step({ className, name, group, title, items = [], current, children }: StepProps) {
    return (
        <section className={className} aria-label={title} data-pg-target={`${name} ${group}`} {...sidebar}>
            <div data-pg-sidebar-up="" className="k-head">
                <button type="button" className="k-back" data-pg-target-functions={`close-${name}`}>
                    <BackArrow /> {title}
                </button>
                <Close commands={`close-${group}`} />
            </div>
            <div data-pg-sidebar-main="">
                <ul className="k-list">
                    {children}
                    <Links items={items} current={current} />
                </ul>
            </div>
        </section>
    );
}

/* The three floors, named: up stays, main scrolls, down stays. */
const rows = Array.from({ length: 30 }, (_, i) => `Item ${String(i + 1).padStart(2, "0")}`);

export function Floors() {
    return (
        <>
            <ul className="demo">
                <li>
                    <div>
                        <code>open-floors</code>
                        <p>
                            The three floors, named. Scroll the rows: the title and the close stay at the top, the
                            two buttons at the bottom.
                        </p>
                    </div>
                    <button className="btn" data-pg-target-functions="open-floors">
                        Run
                    </button>
                </li>
            </ul>
            <aside className="floors" aria-label="Floors" data-pg-target="floors" {...sidebar}>
                <div data-pg-sidebar-up="" className="k-head">
                    <div className="k-title">
                        <span className="f-tag">-up · stays</span>
                        <strong>Your basket</strong>
                    </div>
                    <Close commands="close-floors" />
                </div>
                <div data-pg-sidebar-main="">
                    <p className="f-note">
                        <span className="f-tag">-main · scrolls</span>Thirty rows, to have something to scroll.
                    </p>
                    <ul className="k-list" id="floor-rows">
                        <Links items={rows} />
                    </ul>
                </div>
                <div data-pg-sidebar-down="" className="k-foot">
                    <div className="k-title">
                        <span className="f-tag">-down · stays</span>
                        <strong>€1,284</strong>
                    </div>
                    <div className="f-buttons">
                        <button type="button" className="btn" data-pg-target-functions="close-floors">
                            Keep shopping
                        </button>
                        <button type="button" className="k-primary">
                            Check out
                        </button>
                    </div>
                </div>
            </aside>
            <div
                data-pg-target="floors"
                data-pg-target-active="false"
                data-pg-target-functions="close-floors"
                data-pg-sidebar-backdrop=""
            />
        </>
    );
}

const kinds: { command: string; text: ReactNode }[] = [
    {
        command: "open-grow",
        text: (
            <>
                A shop's phone menu: the whole screen, over the header, growing from 95% in 0.2s; its buttons scroll with the list — only <code>-main</code>. A row with an arrow opens a step further from the right, in 0.5s; its back row stays at the top.
            </>
        ),
    },
    {
        command: "open-full",
        text: (
            <>
                The whole screen, step by step: from the right. Its top floor holds the logo, the language and a close. Every step comes the same way, with a back row and a close that shuts every level at once — they all share one name, <code>fullall</code>.
            </>
        ),
    },
    {
        command: "open-book",
        text: (
            <>
                A booking form: its title stays at the top, the form scrolls, the total and the button stay at the bottom — all three floors. The terms open over it. It opens on a computer too: <code>--pg-target-stay-closed: false</code>.
            </>
        ),
    },
    {
        command: "open-left",
        text: (
            <>
                From the left, level by level: a level further comes from the left, over the one before; a press on the shade closes every level.
            </>
        ),
    },
    {
        command: "open-dark",
        text: (
            <>
                Dark, the whole screen: it only comes in, in 0.7s — nothing travels — and its lines follow, one after another, from 10% to the right.
            </>
        ),
    },
    {
        command: "toggle-lang",
        text: (
            <>
                The language: from the top, the whole screen, in big type — <code>--pg-sidebar-height: 100dvh</code> on a top one.
            </>
        ),
    },
];

export function Kinds() {
    return (
        <>
            <div className="switch" data-pg-target="deskmode" data-pg-target-active="false">
                On a computer
                <button className="btn off" data-pg-target-functions="close-deskmode">
                    stay closed
                </button>
                <button className="btn on" data-pg-target-functions="open-deskmode">
                    open too
                </button>
            </div>
            <ul className="demo">
                {kinds.map(({ command, text }) => (
                    <li key={command}>
                        <div>
                            <code>{command}</code>
                            <p>{text}</p>
                        </div>
                        <button className="btn" data-pg-target-functions={command}>
                            Run
                        </button>
                    </li>
                ))}
            </ul>

            <ShopMenu />
            <FullMenu />
            <Booking />
            <LeftMenu />
            <DarkMenu />
            <LanguagePanel />
        </>
    );
}

/*
 * A shop's phone menu: it grows over the header. No floor stays — the
 * whole panel scrolls, its buttons with the list. Its steps are named
 * growstep too, so the menu's own button closes them with it.
 *
 *   .grow {
 *       --pg-sidebar-from: top;
 *       --pg-sidebar-height: 100dvh;
 *       --pg-sidebar-shift: 0;      nothing travels
 *       --pg-sidebar-scale: 0.95;   it grows
 *       --pg-sidebar-fade: 0;       and comes in
 *       --pg-sidebar-duration: 0.2s;
 *       --pg-sidebar-easing: cubic-bezier(0, 0, 0.2, 1);
 *   }
 *   .step { --pg-sidebar-width: 100%; --pg-sidebar-layer: 500; }
 */
const shopSteps = [
    { name: "growcorporate", label: "Corporate", title: "Corporate", items: ["About Us", "Facility"] },
    {
        name: "growcollections",
        label: "Collections",
        title: "Collections",
        items: ["All Collections", "Sofa Series", "Deluxe Series", "Corner Series", "Maxi Series", "Fabric Series"],
    },
    { name: "growprivacy", label: "Privacy", title: "Privacy", items: ["Cookie Policies", "Privacy Policy", "Frequently Asked Questions"] },
];
const shopLanguages = [
    ["en", "English"],
    ["tr", "Türkçe"],
    ["es", "Español"],
    ["fr", "Français"],
    ["ru", "Русский"],
    ["ar", "العربية"],
    ["it", "Italiano"],
    ["zh", "中文"],
];

function ShopMenu() {
    const row = (name: string, label: ReactNode) => (
        <li key={name}>
            <button type="button" data-pg-target-functions={`open-${name}`}>
                {label}
                <svg className="s-chevron" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 6l6 6l-6 6" />
                </svg>
            </button>
        </li>
    );
    const back = (name: string, title: string) => (
        <div data-pg-sidebar-up="">
            <button type="button" className="s-back" data-pg-target-functions={`close-${name}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M15 6l-6 6l6 6" />
                </svg>
                {title}
            </button>
        </div>
    );
    return (
        <>
            <nav className="grow" aria-label="Menu" data-pg-target="grow" {...sidebar}>
                <div data-pg-sidebar-main="">
                    <div className="s-top">
                        <button type="button" className="s-menu" data-pg-target-functions="close-grow close-growstep">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                            Menu
                        </button>
                    </div>
                    <ul className="s-list">
                        <li>
                            <a href="#">
                                <span>Homepage</span>
                            </a>
                        </li>
                        {shopSteps.map(({ name, label }) => row(name, <span>{label}</span>))}
                        {row(
                            "growlanguage",
                            <span className="s-left">
                                <svg className="s-globe" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M12.02 0c6.614.011 11.98 5.383 11.98 12 0 6.623-5.376 12-12 12-6.623 0-12-5.377-12-12 0-6.617 5.367-11.989 11.981-12h.039zm3.694 16h-7.427c.639 4.266 2.242 7 3.713 7 1.472 0 3.075-2.734 3.714-7m6.535 0h-5.523c-.426 2.985-1.321 5.402-2.485 6.771 3.669-.76 6.671-3.35 8.008-6.771m-14.974 0h-5.524c1.338 3.421 4.34 6.011 8.009 6.771-1.164-1.369-2.059-3.786-2.485-6.771m-.123-7h-5.736c-.331 1.166-.741 3.389 0 6h5.736c-.188-1.814-.215-3.925 0-6m8.691 0h-7.685c-.195 1.8-.225 3.927 0 6h7.685c.196-1.811.224-3.93 0-6m6.742 0h-5.736c.062.592.308 3.019 0 6h5.736c.741-2.612.331-4.835 0-6m-12.825-7.771c-3.669.76-6.671 3.35-8.009 6.771h5.524c.426-2.985 1.321-5.403 2.485-6.771m5.954 6.771c-.639-4.266-2.242-7-3.714-7-1.471 0-3.074 2.734-3.713 7h7.427zm-1.473-6.771c1.164 1.368 2.059 3.786 2.485 6.771h5.523c-1.337-3.421-4.339-6.011-8.008-6.771" />
                                </svg>
                                English
                            </span>,
                        )}
                        <li>
                            <a href="#">
                                <span>Contact</span>
                            </a>
                        </li>
                    </ul>
                    <div className="s-buttons">
                        <a href="#" className="s-gold">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M15 15m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
                                <path d="M13 17.5v4.5l2 -1.5l2 1.5v-4.5" />
                                <path d="M10 19h-5a2 2 0 0 1 -2 -2v-10c0 -1.1 .9 -2 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -1 1.73" />
                                <path d="M6 9l12 0" />
                                <path d="M6 12l3 0" />
                                <path d="M6 15l2 0" />
                            </svg>
                            Warranty Center
                        </a>
                        <a href="#">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 18.5l-3 -1.5l-6 3v-13l6 -3l6 3l6 -3v7.5" />
                                <path d="M9 4v13" />
                                <path d="M15 7v5.5" />
                                <path d="M21.121 20.121a3 3 0 1 0 -4.242 0c.418 .419 1.125 1.045 2.121 1.879c1.051 -.89 1.759 -1.516 2.121 -1.879z" />
                                <path d="M19 18v.01" />
                            </svg>
                            Points of Sale
                        </a>
                        <a href="#">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 19h-6a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v4.5" />
                                <path d="M3 10h18" />
                                <path d="M16 19h6" />
                                <path d="M19 16l3 3l-3 3" />
                                <path d="M7.005 15h.005" />
                                <path d="M11 15h2" />
                            </svg>
                            Online Payment
                        </a>
                    </div>
                </div>
            </nav>
            {shopSteps.map(({ name, title, items }) => (
                <section key={name} className="step" aria-label={title} data-pg-target={`${name} growstep`} {...sidebar}>
                    {back(name, title)}
                    <div data-pg-sidebar-main="">
                        <ul className="s-list">
                            <Links items={items} />
                        </ul>
                    </div>
                </section>
            ))}
            <section className="step" aria-label="Select Language" data-pg-target="growlanguage growstep" {...sidebar}>
                {back("growlanguage", "Select Language")}
                <div data-pg-sidebar-main="">
                    <ul className="s-list">
                        {shopLanguages.map(([code, label]) => (
                            <li key={code}>
                                <a href="#" hrefLang={code} lang={code}>
                                    {label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </>
    );
}

/*
 * The whole screen, step by step. Every level shares fullall, so each
 * close shuts them all; a back row closes its own.
 *
 *   .full { --pg-sidebar-width: 100%; }
 */
const fullSteps = [
    { name: "fullsolutions", title: "Solutions", items: ["Farming", "Cargo", "Mapping", "Inspection", "Test flight"], current: "Mapping" },
    { name: "fullcompany", title: "Company", items: ["About us", "Offices", "Partners", "Trust center"] },
    { name: "fullpress", title: "Press", items: ["Newsroom", "Media kit", "Brand assets"] },
    { name: "fullcareer", title: "Career", items: ["Open roles", "Internships", "Life at the studio"] },
];

function FullMenu() {
    return (
        <>
            <nav className="full" aria-label="Menu" data-pg-target="full fullall" {...sidebar}>
                <div data-pg-sidebar-up="" className="k-head">
                    <a href="#" className="k-logo">
                        Skyfield
                    </a>
                    <div className="k-tools">
                        <button type="button" className="k-lang" data-pg-target-functions="open-fulllanguage">
                            <Globe /> English
                        </button>
                        <Close commands="close-fullall" />
                    </div>
                </div>
                <div data-pg-sidebar-main="">
                    <ul className="k-list">
                        {fullSteps.map(({ name, title }) => (
                            <Opener key={name} name={name} label={title} />
                        ))}
                        <Links items={["Support", "Contact"]} />
                    </ul>
                </div>
            </nav>
            {fullSteps.map((step) => (
                <Step key={step.name} className="full" group="fullall" {...step} />
            ))}
            <Step
                className="full"
                name="fulllanguage"
                group="fullall"
                title="Language"
                items={["English", "Türkçe", "Deutsch", "Français", "Español", "Italiano"]}
                current="English"
            />
        </>
    );
}

/*
 * A booking form, on a computer too. Its title stays, the form scrolls,
 * the total and the button stay; the terms open over it. Its shade
 * shares its name.
 *
 *   .book, .bookshade, .terms { --pg-target-stay-closed: false; }
 *   .book, .terms { --pg-sidebar-width: min(100%, 26rem); }
 *   .terms { --pg-sidebar-layer: 310; }
 */
const terms = [
    ["Payment", "A quarter of the price is paid when you book; the rest on the day, before the walk sets off."],
    ["Cancelling", "Cancel up to two days before and the whole payment comes back. Later than that, it is kept."],
    ["Weather", "If the weather stops the walk, we offer another day, or the whole payment back."],
    ["On the day", "Wear shoes you can walk in and bring water. We pick you up from your hotel half an hour before sunrise."],
    ["Children", "Children walk free up to six years old, and at half the price up to twelve."],
];

function Booking() {
    return (
        <>
            <aside className="book" aria-label="Booking" data-pg-target="book" {...sidebar}>
                <div data-pg-sidebar-up="" className="k-head">
                    <div className="k-title">
                        <strong>Book this tour</strong>
                        <small>Valley sunrise walk · 4 hours</small>
                    </div>
                    <Close commands="close-book close-terms" />
                </div>
                <form data-pg-sidebar-main="" className="k-form" onSubmit={(event) => event.preventDefault()}>
                    <label>
                        Date <input type="date" />
                    </label>
                    <div className="k-two">
                        <label>
                            Adults
                            <select defaultValue="2">
                                {["1", "2", "3", "4"].map((n) => (
                                    <option key={n}>{n}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Children
                            <select>
                                {["0", "1", "2"].map((n) => (
                                    <option key={n}>{n}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label>
                        Full name <input type="text" autoComplete="name" />
                    </label>
                    <label>
                        Email <input type="email" autoComplete="email" />
                    </label>
                    <label>
                        Phone <input type="tel" autoComplete="tel" />
                    </label>
                    <label>
                        Pick-up hotel <input type="text" />
                    </label>
                    <label>
                        A note for us <textarea rows={3} />
                    </label>
                    <label className="k-check">
                        <input type="checkbox" />
                        <span>
                            I have read the{" "}
                            <button type="button" className="k-link" data-pg-target-functions="open-terms">
                                terms of booking
                            </button>
                        </span>
                    </label>
                </form>
                <div data-pg-sidebar-down="" className="k-foot">
                    <div className="k-title">
                        <small>Total</small>
                        <strong>€240</strong>
                    </div>
                    <button type="button" className="k-primary">
                        Book now
                    </button>
                </div>
            </aside>
            <div
                className="bookshade"
                data-pg-target="book"
                data-pg-target-active="false"
                data-pg-target-functions="close-book close-terms"
                data-pg-sidebar-backdrop=""
            />
            <section className="terms" aria-label="Terms of booking" data-pg-target="terms" {...sidebar}>
                <div data-pg-sidebar-up="" className="k-head">
                    <button type="button" className="k-back" data-pg-target-functions="close-terms">
                        <BackArrow /> Terms of booking
                    </button>
                </div>
                <div data-pg-sidebar-main="" className="k-text">
                    {terms.map(([title, text]) => (
                        <Fragment key={title}>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </Fragment>
                    ))}
                </div>
                <div data-pg-sidebar-down="" className="k-foot">
                    <span />
                    <button type="button" className="k-primary" data-pg-target-functions="close-terms">
                        I understand
                    </button>
                </div>
            </section>
        </>
    );
}

/*
 * From the left, level by level. Every level shares leftall: the close
 * and the shade shut them all.
 *
 *   .leftnav { --pg-sidebar-from: left; }
 */
function LeftMenu() {
    return (
        <>
            <nav className="leftnav" aria-label="Shop" data-pg-target="left leftall" {...sidebar}>
                <div data-pg-sidebar-up="" className="k-head">
                    <span className="k-logo">Oakroom</span>
                    <Close commands="close-leftall" />
                </div>
                <div data-pg-sidebar-main="">
                    <ul className="k-list">
                        <Links items={["New in"]} />
                        <Opener name="leftrooms" label="Rooms" />
                        <Opener name="leftservices" label="Services" />
                        <Links items={["Stores", "Contact"]} />
                    </ul>
                </div>
            </nav>
            <div
                data-pg-target="left leftall"
                data-pg-target-active="false"
                data-pg-target-functions="close-leftall"
                data-pg-sidebar-backdrop=""
            />
            <Step className="leftnav" name="leftrooms" group="leftall" title="Rooms" items={["Dining room", "Office", "Garden"]}>
                <Links items={["Living room"]} />
                <Opener name="leftbedroom" label="Bedroom" />
            </Step>
            <Step
                className="leftnav"
                name="leftbedroom"
                group="leftall"
                title="Bedroom"
                items={["Beds", "Wardrobes", "Bedside tables", "Mattresses", "Bedding"]}
            />
            <Step
                className="leftnav"
                name="leftservices"
                group="leftall"
                title="Services"
                items={["Delivery", "Assembly", "Returns", "Gift cards"]}
            />
        </>
    );
}

/*
 * Dark, the whole screen: it only comes in, and its lines follow one
 * after another — each line's --i, the page's own CSS:
 *
 *   .dark {
 *       --pg-sidebar-width: 100%;
 *       --pg-sidebar-shift: 0;
 *       --pg-sidebar-fade: 0;
 *       --pg-sidebar-duration: 0.7s;
 *   }
 *   .d-item { opacity: 0; translate: 10% 0; transition: opacity 0.3s ease, translate 0.3s ease; }
 *   .dark[data-pg-target-active="true"] .d-item {
 *       opacity: 1;
 *       translate: 0 0;
 *       transition-delay: calc(0.2s + var(--i) * 0.07s);
 *   }
 */
const line = (i: number) => ({ "--i": i }) as CSSProperties;

function DarkMenu() {
    return (
        <nav className="dark" aria-label="Menu" data-pg-target="dark" {...sidebar}>
            <div data-pg-sidebar-up="" className="k-head">
                <span className="k-logo">Atelier North</span>
                <Close commands="close-dark" />
            </div>
            <div data-pg-sidebar-main="">
                <ul className="d-nav">
                    {["Projects", "Studio", "Services", "Journal", "Contact"].map((item, i) => (
                        <li key={item} className="d-item" style={line(i)}>
                            <a href="#">{item}</a>
                        </li>
                    ))}
                </ul>
                <div className="d-meta">
                    <span className="d-item" style={line(5)}>
                        12 Harbour Lane, Old Town
                    </span>
                    <a className="d-item" style={line(6)} href="#">
                        hello@example.com
                    </a>
                    <a className="d-item" style={line(7)} href="#">
                        Instagram · Behance
                    </a>
                </div>
            </div>
        </nav>
    );
}

/*
 * The language: from the top, the whole screen, in big type.
 *
 *   .lang { --pg-sidebar-from: top; --pg-sidebar-height: 100dvh; }
 */
function LanguagePanel() {
    return (
        <section className="lang" aria-label="Language" data-pg-target="lang" {...sidebar}>
            <div data-pg-sidebar-up="" className="k-head">
                <strong>Select language</strong>
                <Close commands="close-lang" />
            </div>
            <div data-pg-sidebar-main="">
                <ul className="k-list">
                    <Links items={["English", "Türkçe", "Deutsch", "Français", "Español", "Русский"]} current="English" />
                </ul>
            </div>
        </section>
    );
}

/* ---------------------------------------------------------------------
 * The example page, as the static one: ?lenis for Lenis, ?bar for
 * @plusguard/scrollbar, together or apart. They are read once the page is
 * on screen, and the page is drawn only then.
 * ------------------------------------------------------------------- */

function useQuery(): URLSearchParams | null {
    const [query, setQuery] = useState<URLSearchParams | null>(null);
    useEffect(() => setQuery(new URLSearchParams(location.search)), []);
    return query;
}

const keep = (query: URLSearchParams) => query.toString().replace(/=(&|$)/g, "$1");

function Switch({ query, name, on, children }: { query: URLSearchParams; name: string; on: boolean; children: ReactNode }) {
    const next = new URLSearchParams(query);
    if (on) next.set(name, "");
    else next.delete(name);
    return (
        <a href={`?${keep(next)}`} aria-current={query.has(name) === on ? "true" : undefined}>
            {children}
        </a>
    );
}

/*
 * ?bar: one bar for the page, and one in each panel beside its main floor.
 * In a site of your own write the strip in the JSX, as at the top of this
 * file; here the panels are the same with and without it, so the strips go
 * in once the page is drawn — the panels never render again — and come out
 * as it goes.
 */
function PanelBars() {
    useEffect(() => {
        const strip = (scrolls: string) => {
            const el = document.createElement("div");
            el.setAttribute("data-pg-scrollbar", scrolls);
            el.innerHTML = "<div data-pg-scrollbar-grip><div data-pg-scrollbar-thumb></div></div>";
            return el;
        };
        const added = [...document.querySelectorAll<HTMLElement>("[data-pg-sidebar-main]")].map((main) => {
            const panel = main.closest("[data-pg-sidebar]");
            main.id ||= `${panel?.getAttribute("data-pg-target")?.split(" ")[0]}-main`;
            const el = strip(`#${main.id}`);
            main.after(el);
            return el;
        });
        const stop = initScrollbar();
        return () => {
            stop();
            added.forEach((el) => el.remove());
        };
    }, []);
    return null;
}

const MENUS: { name: string; text: ReactNode }[] = [
    {
        name: "skyfield",
        text: "A header over the hero that frosts under the mouse and comes back as you scroll up. On a computer, a panel from the left: titles that change their links under the mouse, social links and the language at the bottom. On a phone, the whole screen, step by step.",
    },
    {
        name: "velmo",
        text: "A furniture shop, dark. On a computer, the whole screen in columns: a rail with the close, the categories, the products of the one under the mouse, and a picture that changes with them — the columns come in one after another. On a phone, the whole screen, step by step.",
    },
    {
        name: "tidewell",
        text: "A studio's menu, one for every size: the whole screen in two halves that drop from the top at their own pace — the left in 1s, the right in 0.5s. A round button that turns into a close; below 64rem only the right half.",
    },
    {
        name: "polyra",
        text: "A plastics maker's header with two menus under the mouse — Sheets and Pipes, each with its photo — and one shade darkening the page behind both, so going from one to the other does not blink it. A ▾ beside each for a tablet and the keyboard; the phone's sidebars below 64rem.",
    },
    {
        name: "merrow",
        text: "One menu, two ways: on a computer a dark column down the left, always there, the page beside it; on a phone the very same element is a drawer from the right, with contact cards. No new attribute — the page's CSS shows the sidebar from 64rem, where the package keeps it closed.",
    },
    {
        name: "greenrow",
        text: (
            <>
                A shop&apos;s category menu with no script on a computer: each panel inside its title&apos;s{" "}
                <code>&lt;li&gt;</code>, so <code>:hover</code> and <code>:focus-within</code> keep title and panel one
                place. The page&apos;s own underline gives way to the title under the mouse. On a phone, each category a
                sidebar step with its showcases.
            </>
        ),
    },
    {
        name: "veyla",
        text: "A glass header over the first picture; on a phone, a card that drops from under it instead of a drawer: one sidebar from the top, short of both sides, as tall as what is in it, growing from 95%. The header stays over its shade; a second one comes down as you scroll up.",
    },
    {
        name: "marlow",
        text: "A logo hanging like a tag over a header in two floors. Lists that open with CSS alone and wait a little: an empty strip under each title, visibility in the fade. A language list that closes as the mouse leaves. On a phone, steps with a grey head and a language screen from the top.",
    },
    {
        name: "pantra",
        text: "A shop's header in three floors: service links; search, account, orders and cart, whose boxes open under the mouse with CSS alone; categories with panels. On a phone the bar stays, the search scrolls away, and the drawer from the left keeps sign in, orders and cart in its down floor, always in sight.",
    },
];

/* The custom menus are plain HTML pages beside the static example — at
   /menus/<name>/ when that folder is served — opened with this page's
   Lenis and scrollbar choice. */
export function CustomMenus({ query }: { query: URLSearchParams }) {
    const choice = keep(query);
    return (
        <ul className="demo">
            {MENUS.map(({ name, text }) => (
                <li key={name}>
                    <div>
                        <code>{name}</code>
                        <p>{text}</p>
                    </div>
                    <a className="btn" href={`/menus/${name}/${choice ? `?${choice}` : ""}`} target="_blank" rel="noopener">
                        Open ↗
                    </a>
                </li>
            ))}
        </ul>
    );
}

export default function Example() {
    const query = useQuery();
    if (!query) return null;
    const bar = query.has("bar");

    return (
        <>
            {/* autoToggle: Lenis stops by itself while a panel locks the page. */}
            {query.has("lenis") && <ReactLenis root options={{ autoRaf: true, autoToggle: true }} />}
            {bar && (
                <div data-pg-scrollbar="">
                    <div data-pg-scrollbar-grip>
                        <div data-pg-scrollbar-thumb />
                    </div>
                </div>
            )}

            <header className="bar">
                <button className="btn" data-pg-target-functions="open-grow">
                    ☰ Menu
                </button>
                <span className="brand">sidebar</span>
                <button className="btn" data-pg-target-functions="open-floors">
                    Floors
                </button>
            </header>

            <main>
                <h1>Sidebars, floor by floor.</h1>
                <p className="lead">
                    Every sidebar here is one panel — <code>data-pg-sidebar</code> — with other settings. Opening and
                    closing are left to <code>@plusguard/target-functions</code>; this package only says where the panel
                    is, how it comes, and how its floors are laid.
                </p>

                <div className="row" aria-label="Scrolling">
                    <Switch query={query} name="lenis" on={false}>
                        The browser&apos;s own scroll
                    </Switch>
                    <Switch query={query} name="lenis" on>
                        With Lenis
                    </Switch>
                </div>
                <div className="row" aria-label="Scrollbar">
                    <Switch query={query} name="bar" on={false}>
                        The browser&apos;s own bar
                    </Switch>
                    <Switch query={query} name="bar" on>
                        With @plusguard/scrollbar
                    </Switch>
                </div>

                <h2>Three floors: up, main, down</h2>
                <p className="lead">
                    A panel is the screen&apos;s height and has three floors. <code>-up</code> stays at the top,{" "}
                    <code>-down</code> stays at the bottom, and only <code>-main</code>, between them, scrolls. Up and
                    down are as tall as what is in them; main takes the rest.
                </p>
                <Floors />
                <h3 className="sub">Why floors</h3>
                <ul className="tips">
                    <li>
                        <strong>What you need is always in reach.</strong> The close, the back row, the title, the total
                        and its button never scroll away — no one scrolls a long menu to find the way out, or a long form
                        to find &quot;Book now&quot;.
                    </li>
                    <li>
                        <strong>One skeleton for every kind.</strong> A menu, a cart, a filter, a booking form, a
                        language picker — the same three floors. A kind is where you put things and a few variables, so
                        there is nothing new to learn, for a person or for a model writing it.
                    </li>
                    <li>
                        <strong>A floor left out takes no room.</strong> Only <code>-main</code>: all of it scrolls.{" "}
                        <code>-up</code> + <code>-main</code>: the top stays. Add <code>-down</code>: the bottom stays
                        too. Something that should scroll with the list goes inside <code>-main</code>.
                    </li>
                    <li>
                        <strong>Nothing measured.</strong> The floors are a grid: no fixed heights, no script working out
                        what is left for the list. A longer title or a second button just takes its room.
                    </li>
                    <li>
                        <strong>The scroll stays inside.</strong> Main scrolls on its own; the page behind does not move
                        — the panel&apos;s scroll lock, and <code>data-lenis-prevent</code> under Lenis. With{" "}
                        <code>?bar</code>, <code>@plusguard/scrollbar</code>&apos;s bar runs along main alone, never over
                        up or down.
                    </li>
                    <li>
                        <strong>The bottom stays on a phone.</strong> The panel is <code>100dvh</code> tall: as the
                        browser&apos;s address bar comes and goes, the bottom floor stays on the screen.
                    </li>
                </ul>

                <h2>Kinds</h2>
                <p className="lead">
                    A phone&apos;s menu has no place on a computer: from 64rem on, a sidebar stays closed —{" "}
                    <code>--pg-target-stay-closed: true</code>. No button opens it there, and one open as the window
                    widens really closes: the page is free again and its backdrop goes. A sidebar that belongs on a
                    computer too sets it to <code>false</code> — here the booking form. The switch sets it for every
                    sidebar on this page.
                </p>
                <Kinds />

                <h2>Custom menus</h2>
                <p className="lead">
                    Whole systems, each on its own page — a header, the phone&apos;s menu and the computer&apos;s,
                    together. Widen and narrow the window: the right one opens at each size, the other stays closed. Each
                    opens in a new tab, with this page&apos;s Lenis and scrollbar choice.
                </p>
                <CustomMenus query={query} />

                <h2>Things to notice</h2>
                <ul className="tips">
                    <li>Open one and scroll: the page behind stays where it is — with Lenis too.</li>
                    <li>Escape closes the one opened last: a step before its menu.</li>
                    <li>Below 64rem, open a menu and widen the window: it closes, and the page scrolls again.</li>
                    <li>
                        With <code>?bar</code> and a mouse, the bar in a panel runs between its top and bottom floors.
                    </li>
                    <li>Ask your system for reduced motion: they show and go, nothing travels.</li>
                </ul>

                <div className="filler">↓ the page goes on, to have something to keep still</div>
            </main>

            <Sidebars />
            {bar && <PanelBars />}
        </>
    );
}
