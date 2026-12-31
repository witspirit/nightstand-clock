type RGB = [number, number, number];
export type ColorStop = [number, RGB];

const defaults: ColorStop[] = [
    [0, [10, 10, 30]],
    [4, [15, 15, 40]],
    [6, [80, 50, 60]],
    [8, [135, 206, 235]],
    [12, [100, 180, 255]],
    [16, [135, 206, 235]],
    [18, [200, 100, 50]],
    [20, [40, 30, 60]],
    [24, [10, 10, 30]]
];

const channel = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
const copy = (stops: ColorStop[]): ColorStop[] => stops.map(([hour, rgb]) =>
    [hour, [rgb[0], rgb[1], rgb[2]]]);

const normalize = (stops: ColorStop[]): ColorStop[] | undefined => {
    if (!Array.isArray(stops) || stops.length < 2) return;
    const result: ColorStop[] = [];
    for (let i = 0; i < stops.length; i++) {
        const stop = stops[i];
        if (!stop || typeof stop[0] !== "number" || !stop[1] || stop[1].length !== 3) return;
        const rgb = stop[1];
        result.push([Math.max(0, Math.min(24, stop[0])), [channel(rgb[0]), channel(rgb[1]), channel(rgb[2])]]);
    }
    return result.sort((a, b) => a[0] - b[0]);
};

const colorAt = (stops: ColorStop[], hour: number) => {
    let start = stops[0];
    let end = stops[stops.length - 1];
    for (let i = 1; i < stops.length; i++) {
        if (hour >= stops[i - 1][0] && hour <= stops[i][0]) {
            start = stops[i - 1];
            end = stops[i];
            break;
        }
    }
    const span = end[0] - start[0];
    const factor = span ? (hour - start[0]) / span : 0;
    const rgb = start[1].map((value, i) => Math.round(value + factor * (end[1][i] - value)));
    return "rgb(" + rgb.join(",") + ")";
};

export const Gradient = (element: HTMLElement, initial?: ColorStop[]) => {
    let stops = initial && normalize(initial) || defaults;
    return {
        onMinute: (now: Date) => {
            const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
            element.style.setProperty("--bg-color", colorAt(stops, hour));
        },
        getColorStops: () => copy(stops),
        getDefaultColorStops: () => copy(defaults),
        setColorStops: (next: ColorStop[]) => {
            const normalized = normalize(next);
            if (!normalized) return false;
            stops = normalized;
            return true;
        }
    };
};
