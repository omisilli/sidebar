/*
 * sidebar — the script half. Small: opening and closing are
 * @plusguard/target-functions'; the look is index.css. What is left is the
 * one thing CSS cannot do alone — choose its rules by a variable's value.
 *
 * A sidebar's side (--pg-sidebar-from: right · left · top · bottom) and,
 * for one from the top or bottom narrower than the screen, the edge it
 * keeps to (--pg-sidebar-align: start · center · end) are the page's CSS,
 * so a media query may change them: a filter from the bottom on a phone,
 * from the left on a computer. The script reads them and writes them as
 * data-pg-sidebar-from and data-pg-sidebar-align, which the stylesheet
 * selects on — at the start, as the window changes, and at each press
 * before target-functions opens anything, so a panel always comes from
 * where it now is.
 *
 * Without the script, every sidebar comes from the right.
 *
 * One more thing target-functions leaves to a press: a computer's menu
 * whose tabs change as the mouse passes over them. A trigger with
 * data-pg-sidebar-hover runs its commands when a mouse comes onto it, as
 * a press would — a link among them is not followed; its press still is.
 * Only a mouse: a finger or a pen presses, and the keyboard presses too.
 *
 * And its other half: data-pg-sidebar-leave="close-mega" on an element
 * runs those commands when the mouse leaves it — unless it goes onto
 * another element with the same value. A header's title and the menu under
 * it, both with it, are one place: the mouse crosses from one to the other
 * and the menu stays; it goes anywhere else, or out of the window, and the
 * menu closes — after --pg-sidebar-leave-delay (0.25s), so a mouse that
 * slips off and comes back, or outruns a menu still coming down, keeps it.
 * Escape leaves it too: target-functions keeps Escape for panels that lock
 * the page, and a menu like this does not.
 */

const SIDEBAR = "data-pg-sidebar";
const FROM = "data-pg-sidebar-from";
const ALIGN = "data-pg-sidebar-align";
const HOVER = "data-pg-sidebar-hover";
const LEAVE = "data-pg-sidebar-leave";
const TRIGGER = "data-pg-target-functions";
const SIDES = ["right", "left", "top", "bottom"];
const ALIGNS = ["start", "center", "end"];

/* Each sidebar's side and edge, from its CSS. A change is applied at once
   — the closed panel moves to its new side unseen — so opening it next
   runs from there. */
function sides(): void {
    document.querySelectorAll<HTMLElement>(`[${SIDEBAR}]`).forEach((el) => {
        const style = getComputedStyle(el);
        const from = style.getPropertyValue("--pg-sidebar-from").trim();
        const align = style.getPropertyValue("--pg-sidebar-align").trim();
        const side = SIDES.includes(from) ? from : "right";
        const edge = ALIGNS.includes(align) ? align : "end";
        if (el.getAttribute(FROM) === side && el.getAttribute(ALIGN) === edge) return;
        el.setAttribute(FROM, side);
        el.setAttribute(ALIGN, edge);
        void el.offsetWidth;
    });
}

/* A press of our own, which target-functions answers as it does a click.
   Cancelled first, so a link stays put. */
function press(trigger: HTMLElement): void {
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    const stay = (e: Event): void => {
        if (e === click) e.preventDefault();
    };
    addEventListener("click", stay, true);
    trigger.dispatchEvent(click);
    removeEventListener("click", stay, true);
}

/* Commands with no button of their own: pressed on a stand-in that
   carries them, for the moment of the press. */
function run(commands: string): void {
    const stand = document.createElement("span");
    stand.hidden = true;
    stand.setAttribute(TRIGGER, commands);
    document.body.append(stand);
    press(stand);
    stand.remove();
}

/* The leave elements el is in, by their commands — the innermost of each. */
function zonesOf(el: Element | null): Map<string, Element> {
    const zones = new Map<string, Element>();
    for (let zone = el?.closest(`[${LEAVE}]`) ?? null; zone; zone = zone.parentElement?.closest(`[${LEAVE}]`) ?? null) {
        const commands = zone.getAttribute(LEAVE);
        if (commands && !zones.has(commands)) zones.set(commands, zone);
    }
    return zones;
}

/* A leave element's wait, from its CSS: "0.25s", "250ms". */
function delayOf(zone: Element): number {
    const value = getComputedStyle(zone).getPropertyValue("--pg-sidebar-leave-delay").trim();
    if (!value) return 250;
    const ms = parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
    return Number.isFinite(ms) && ms > 0 ? ms : 0;
}

/**
 * Starts reading each sidebar's side. Call once, before
 * initTargetFunctions — so a sidebar an address opens (#menu) is already
 * on its side. Returns its cleanup.
 */
export function initSidebar(): () => void {
    let frame = 0;
    const onResize = (): void => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            sides();
        });
    };
    // Capture: before target-functions, which listens on the way back up.
    // Also picks up sidebars rendered after the start.
    const onPress = (): void => sides();

    // The leave elements the mouse is in, by their commands; those that
    // wait to run; and where the mouse is, for when they are due.
    let inside = new Map<string, Element>();
    const waiting = new Map<string, number>();
    let mouseX = -1;
    let mouseY = -1;

    // Due: run them — unless what the mouse is on now is theirs. A menu
    // still coming down may have slid under a mouse that did not move,
    // which the browser does not tell.
    const due = (commands: string, zone: Element): void => {
        waiting.delete(commands);
        const under = mouseX < 0 ? null : document.elementFromPoint(mouseX, mouseY);
        if (under && zonesOf(under).has(commands)) {
            inside.set(commands, zone);
            return;
        }
        run(commands);
    };

    // Where the mouse is now: the leave elements it has left wait, then
    // run; one it is back in stops waiting. Read at each move — what is
    // under the mouse, not the browser's over and out, which miss what
    // moved under a still mouse.
    const track = (under: Element | null): void => {
        const now = zonesOf(under);
        now.forEach((_, commands) => {
            clearTimeout(waiting.get(commands));
            waiting.delete(commands);
        });
        inside.forEach((zone, commands) => {
            if (now.has(commands)) return;
            const ms = delayOf(zone);
            if (!ms) run(commands);
            else waiting.set(commands, window.setTimeout(() => due(commands, zone), ms));
        });
        inside = now;
    };

    const onMove = (event: PointerEvent): void => {
        if (event.pointerType !== "mouse") return;
        mouseX = event.clientX;
        mouseY = event.clientY;
        track(event.target as Element | null);
    };

    // Out of the window: out of every leave element.
    const onOut = (event: PointerEvent): void => {
        if (event.pointerType !== "mouse" || event.relatedTarget) return;
        mouseX = mouseY = -1;
        track(null);
    };

    // A mouse onto a hover trigger: a press.
    const onOver = (event: PointerEvent): void => {
        if (event.pointerType !== "mouse") return;
        onMove(event);
        const trigger = (event.target as Element | null)?.closest<HTMLElement>(`[${HOVER}]`);
        if (!trigger || trigger.contains(event.relatedTarget as Node | null)) return;
        press(trigger);
    };

    // Escape: an open leave element is left, as the mouse would — unless
    // target-functions closed a dialog-like panel with it already. On the
    // window, so after target-functions on the document.
    const onKeydown = (event: KeyboardEvent): void => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        const open = document.querySelectorAll(`[${LEAVE}][data-pg-target-active="true"]`);
        const commands = new Set(Array.from(open, (el) => el.getAttribute(LEAVE) ?? "").filter(Boolean));
        commands.forEach((c) => {
            clearTimeout(waiting.get(c));
            waiting.delete(c);
            run(c);
        });
        if (commands.size) event.preventDefault();
    };

    sides();
    addEventListener("resize", onResize);
    addEventListener("keydown", onKeydown);
    document.addEventListener("click", onPress, true);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("pointermove", onMove, { passive: true });

    return () => {
        removeEventListener("resize", onResize);
        removeEventListener("keydown", onKeydown);
        document.removeEventListener("click", onPress, true);
        document.removeEventListener("pointerover", onOver);
        document.removeEventListener("pointerout", onOut);
        document.removeEventListener("pointermove", onMove);
        waiting.forEach((timer) => clearTimeout(timer));
        if (frame) cancelAnimationFrame(frame);
    };
}
