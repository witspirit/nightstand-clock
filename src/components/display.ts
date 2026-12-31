import { ClockFace } from "./layout.ts";
import type { LayoutOptions } from "./layout.ts";
import { Gradient } from "./gradient.ts";
import type { ColorStop } from "./gradient.ts";
import { Earth } from "./earth.ts";
import { Settings } from "./settings.ts";
import type { Background } from "./preferences.ts";

export interface DisplayOptions extends LayoutOptions {
    background?: Background;
    settings?: boolean;
    colorStops?: ColorStop[];
}

export const mountDisplay = (container: HTMLElement, options: DisplayOptions) => {
    const { dial, parts } = ClockFace(options, window.ClockReadouts);
    const gradient = Gradient(document.body, options.colorStops);
    let background = options.background || (options.settings ? "earth" : "gradient");
    const earth = options.settings || background === "earth" ? Earth() : undefined;
    let current: Date;
    let suspended = true;

    const showBackground = () => {
        document.body.setAttribute("data-background", background);
        if (!earth) return;
        if (background === "earth" && !suspended) earth.show(current);
        else earth.hide();
    };

    const settings = options.settings ? Settings({
        background,
        onChange: (next, brightness) => {
            const opacity = String(brightness.clock / 100);
            if (container.style.opacity !== opacity) container.style.opacity = opacity;
            const globeOpacity = String(brightness.earth / 100);
            if (earth && earth.element.style.opacity !== globeOpacity) earth.element.style.opacity = globeOpacity;
            if (background === next) return;
            background = next;
            showBackground();
        }
    }) : undefined;

    if (!settings) container.style.opacity = "";
    container.textContent = "";
    container.appendChild(dial.element);
    const parent = container.parentNode!;
    if (earth) parent.insertBefore(earth.element, container);
    if (settings) parent.appendChild(settings.element);

    let lastMinute: number | undefined;
    let lastDay: number | undefined;
    const update = (now: Date, reason?: string) => {
        current = now;
        dial.sync(now, reason);
        const minute = now.getHours() * 60 + now.getMinutes();
        const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
        if (minute !== lastMinute || day !== lastDay || reason === "palette-changed") gradient.onMinute(now);
        if (minute === lastMinute && day === lastDay) return;

        if (settings) settings.onMinute(now);
        if (earth) earth.onMinute(now);
        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (minute !== lastMinute && part.onMinute) part.onMinute(now);
            if (day !== lastDay && part.onDay) part.onDay(now);
        }
        lastMinute = minute;
        lastDay = day;
    };

    return {
        dial, gradient, update,
        resume: () => {
            if (!suspended) return;
            suspended = false;
            showBackground();
            if (settings) settings.start();
        },
        pause: () => {
            suspended = true;
            if (earth) earth.hide();
            if (settings) settings.stop();
        },
        remove: () => {
            if (earth) parent.removeChild(earth.element);
            if (settings) parent.removeChild(settings.element);
        }
    };
};
