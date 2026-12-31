import { mountDisplay } from "./components/display.ts";
import type { DisplayOptions } from "./components/display.ts";
import type { ColorStop } from "./components/gradient.ts";

interface ClockOptions extends DisplayOptions {
    timeProvider?: () => Date;
    maintenanceIntervalMs?: number;
    driftJumpThresholdMs?: number;
}

declare global {
    interface Window {
        ClockReadouts?: typeof import("./components/readouts.ts");
        initNightstandClock: typeof initNightstandClock;
        __TEST_MODE__?: boolean;
    }
}

interface ClockContainer extends HTMLElement {
    disposeClock?: () => void;
}

const initNightstandClock = (containerId: string, options: ClockOptions = {}) => {
    const container = document.getElementById(containerId) as ClockContainer | null;
    if (!container) {
        console.error("Clock container not found:", containerId);
        return;
    }
    if (container.disposeClock) container.disposeClock();

    const display = mountDisplay(container, options);
    const { dial, gradient } = display;
    const sample = options.timeProvider || (() => new Date());
    const interval = options.maintenanceIntervalMs || 1000;
    const threshold = options.driftJumpThresholdMs || 4000;
    let timer: number | undefined;
    let previous: number | undefined;

    const update = (reason?: string) => {
        try {
            const now = sample();
            if (!reason && previous !== undefined) {
                const elapsed = now.getTime() - previous;
                if (elapsed < 0) reason = "clock-moved-backward";
                else if (elapsed > interval + threshold) reason = "clock-jump-forward";
            }
            previous = now.getTime();
            display.update(now, reason);
            if (timer === undefined) dial.pause();
        } catch (error) {
            console.error("Error in maintenance tick:", error);
        }
    };

    const pause = () => {
        window.clearInterval(timer);
        timer = undefined;
        display.pause();
        dial.pause();
    };
    const run = (reason: string) => {
        timer = window.setInterval(() => update(), interval);
        update(reason);
        display.resume();
    };
    const resume = () => {
        if (timer === undefined && !document.hidden) run("resume");
    };
    const visibility = () => {
        if (document.hidden) pause();
        else resume();
    };
    const start = () => {
        if (timer !== undefined) return;
        document.addEventListener("visibilitychange", visibility);
        window.addEventListener("pagehide", pause);
        window.addEventListener("pageshow", resume);
        if (!document.hidden) run("start");
    };
    const stop = () => {
        document.removeEventListener("visibilitychange", visibility);
        window.removeEventListener("pagehide", pause);
        window.removeEventListener("pageshow", resume);
        pause();
    };
    container.disposeClock = () => { stop(); display.remove(); };

    const setColorStops = (next: ColorStop[]) => {
        if (!gradient.setColorStops(next)) return false;
        update("palette-changed");
        return true;
    };
    return {
        start, stop,
        updateNow: () => update("manual-update"),
        setAnimatedHands: (enabled: boolean) => {
            dial.setAnimated(enabled);
            if (timer !== undefined) update("animation-mode-changed");
        },
        getColorStops: gradient.getColorStops,
        getDefaultColorStops: gradient.getDefaultColorStops,
        setColorStops,
        resetColorStops: () => setColorStops(gradient.getDefaultColorStops())
    };
};

window.initNightstandClock = initNightstandClock;
document.addEventListener("DOMContentLoaded", () => {
    if (window.__TEST_MODE__) return;
    const clock = initNightstandClock("clock-container", {
        layout: "classic",
        settings: true,
        background: "earth"
    });
    if (clock) clock.start();
});
