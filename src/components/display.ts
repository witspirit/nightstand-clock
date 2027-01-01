import { ClockFace } from "./layout.ts";
import type { LayoutOptions } from "./layout.ts";
import { Gradient } from "./gradient.ts";
import type { ColorStop } from "./gradient.ts";
import { Earth } from "./earth.ts";
import { Orbital } from "./orbital.ts";
import { Starfield } from "./starfield.ts";
import { Settings } from "./settings.ts";
import type { Background } from "./preferences.ts";

export interface DisplayOptions extends LayoutOptions {
    background?: Background;
    settings?: boolean;
    colorStops?: ColorStop[];
}

export const mountDisplay = (container: HTMLElement, options: DisplayOptions) => {
    const { dial, parts, setBackground } = ClockFace(options, window.ClockReadouts);
    const gradient = Gradient(document.body, options.colorStops);
    let background = options.background || (options.settings ? "earth" : "gradient");
    const stars = Starfield();
    let fullScreen = false;
    const orbital = options.settings || background === "orbital" ? Orbital({ face: dial.element }) : undefined;
    const backdrops: { name: Background; layer: ReturnType<typeof Earth> }[] = [];
    if (options.settings || background === "earth") backdrops.push({ name: "earth", layer: Earth() });
    if (orbital) backdrops.push({ name: "orbital", layer: orbital });
    let current: Date;
    let suspended = true;

    const showStars = () => {
        if (!suspended && (background === "orbital" || fullScreen)) stars.show(fullScreen);
        else stars.hide();
    };

    const showBackground = () => {
        setBackground(background);
        showStars();
        document.body.setAttribute("data-background", background);
        backdrops.forEach(({ name, layer }) => {
            if (background === name && !suspended) layer.show(current);
            else layer.hide();
        });
    };

    const settings = options.settings ? Settings({
        background,
        onChange: ({ background: next, mode, fullScreenStars }, brightness) => {
            if (orbital) orbital.setSun(mode, current);
            const opacity = String(brightness.clock / 100);
            if (container.style.opacity !== opacity) container.style.opacity = opacity;
            const backdropOpacity = String(brightness.earth / 100);
            if (stars.element.style.opacity !== backdropOpacity) stars.element.style.opacity = backdropOpacity;
            backdrops.forEach(({ layer }) => {
                if (layer.element.style.opacity !== backdropOpacity) layer.element.style.opacity = backdropOpacity;
            });
            const wasFullScreen = fullScreen;
            fullScreen = next !== "gradient" && fullScreenStars[next];
            if (background === next) {
                if (fullScreen !== wasFullScreen) showStars();
                return;
            }
            background = next;
            showBackground();
        }
    }) : undefined;

    if (!settings) container.style.opacity = "";
    container.textContent = "";
    container.appendChild(dial.element);
    const parent = container.parentNode!;
    parent.insertBefore(stars.element, container);
    backdrops.forEach(({ layer }) => parent.insertBefore(layer.element, container));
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
        backdrops.forEach(({ name, layer }) => {
            if (!suspended && background === name) layer.onMinute(now);
        });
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
            stars.hide();
            backdrops.forEach(({ layer }) => layer.hide());
            if (settings) settings.stop();
        },
        remove: () => {
            parent.removeChild(stars.element);
            backdrops.forEach(({ layer }) => parent.removeChild(layer.element));
            if (settings) parent.removeChild(settings.element);
        }
    };
};
