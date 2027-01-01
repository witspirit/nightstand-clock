import type { Background } from "./preferences.ts";
import { Dial } from "./dial.ts";
import type { DialOptions } from "./dial.ts";

interface DisplayPart {
    element: HTMLElement;
    onMinute?: (now: Date) => void;
    onDay?: (now: Date) => void;
}

type Readouts = { time?: DisplayPart; date?: DisplayPart };
type Arrangement = (host: HTMLElement, readouts: Readouts) => (DisplayPart | undefined)[];

const classic: Arrangement = (host, { time, date }) => [time, date];

const split: Arrangement = (host, { time, date }) => {
    host.className = "split";
    return [time, date];
};

const layouts = { classic, split };

export interface LayoutOptions extends DialOptions {
    layout?: keyof typeof layouts;
    readouts?: { time?: boolean; date?: boolean };
}

export const ClockFace = (options: LayoutOptions, factories?: typeof import("./readouts.ts")) => {
    const dial = Dial(options);
    const host = document.createElement("div");
    host.id = "digital-container";
    dial.element.appendChild(host);

    const enabled = options.readouts || {};
    const arrange = layouts[options.layout || "classic"];
    const selection = arrange(host, {
        time: factories && enabled.time !== false ? factories.DigitalTime() : undefined,
        date: factories && enabled.date !== false ? factories.DayDate() : undefined
    });

    const parts: DisplayPart[] = [];
    selection.forEach(part => {
        if (!part) return;
        host.appendChild(part.element);
        parts.push(part);
    });
    // The main clock follows the backdrop. A preview can pin a specific layout.
    const setBackground = (background: Background) => {
        if (options.layout) return;
        const name = background === "orbital" ? "split" : "";
        if (host.className !== name) host.className = name;
    };
    return { dial, parts, setBackground };
};
