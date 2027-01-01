// Stationary Brasschaat Earth. See assets/earth/ATTRIBUTION.md for NASA credits.
declare global {
    interface Window {
        EarthSolar?: {
            latitude: number;
            longitude: number;
            sun: (now: Date) => { vector: number[]; longitude: number; declination: number };
            blend: (dot: number) => number;
        };
    }
}

const size = 512;
const radius = size / 2;
const coordinate = (pixel: number) => (pixel + 0.5 - radius) / radius;

// The projection is fixed. Only the sun vector changes between frames.
const prepareRenderer = (context: CanvasRenderingContext2D, day: ImageData, night: ImageData) => {
    const solar = window.EarthSolar!;
    const output = context.createImageData(size, size);
    const depths = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
        const yy = coordinate(y);
        for (let x = 0; x < size; x++) {
            const xx = coordinate(x);
            const z = 1 - xx * xx - yy * yy;
            depths[y * size + x] = z < 0 ? -1 : Math.sqrt(z);
        }
    }

    return (now: Date) => {
        const vector = solar.sun(now).vector;
        const pixels = output.data;
        const a = day.data;
        const b = night.data;
        for (let y = 0; y < size; y++) {
            const yy = -coordinate(y);
            for (let x = 0; x < size; x++) {
                const p = y * size + x;
                if (depths[p] < 0) continue;
                const j = p * 4;
                const dot = coordinate(x) * vector[0] + yy * vector[1] + depths[p] * vector[2];
                const mix = solar.blend(dot);
                pixels[j] = a[j] * mix + b[j] * (1 - mix);
                pixels[j + 1] = a[j + 1] * mix + b[j + 1] * (1 - mix);
                pixels[j + 2] = a[j + 2] * mix + b[j + 2] * (1 - mix);
                pixels[j + 3] = 255;
            }
        }
        context.putImageData(output, 0, 0);
    };
};

export const Earth = () => {
    const element = document.createElement("div");
    element.id = "earth-backdrop";
    element.setAttribute("aria-hidden", "true");
    const image = document.createElement("img");
    image.id = "earth-still";
    image.alt = "";
    element.appendChild(image);
    const canvas = document.createElement("canvas");
    canvas.id = "earth-surface";
    canvas.width = canvas.height = size;
    element.appendChild(canvas);

    let draw: ((now: Date) => void) | undefined;
    let pending: HTMLImageElement | undefined;
    let timeout: number;
    let current: Date;
    let mode: "solar" | "still" | "off" = "solar";
    let visible = false;

    const cancel = () => {
        window.clearTimeout(timeout);
        if (!pending) return;
        pending.onload = pending.onerror = null;
        pending.removeAttribute("src");
        pending = undefined;
    };

    const load = (map: string, ready: (source: HTMLImageElement) => void) => {
        const incoming = new Image();
        pending = incoming;
        incoming.onload = () => {
            window.clearTimeout(timeout);
            pending = undefined;
            incoming.onload = incoming.onerror = null;
            try { ready(incoming); }
            catch { fallback(); }
        };
        incoming.onerror = fallback;
        timeout = window.setTimeout(fallback, 10000);
        incoming.src = "assets/earth/" + map + ".jpg";
    };

    const fallback = () => {
        cancel();
        draw = undefined;
        canvas.style.display = "none";
        element.style.display = "none";
        if (mode === "solar") {
            mode = "still";
            show();
        } else {
            mode = "off";
        }
    };

    const show = () => {
        if (!visible || pending || mode === "off") return;
        if (mode === "still") {
            if (image.src) element.style.display = "block";
            else load("day", source => {
                image.src = source.src;
                image.style.display = element.style.display = "block";
            });
            return;
        }
        try {
            if (draw) {
                draw(current);
                canvas.style.display = element.style.display = "block";
                return;
            }
            const context = canvas.getContext("2d");
            if (!context || typeof Float32Array === "undefined" || !window.EarthSolar) {
                fallback();
                return;
            }
            const read = (source: HTMLImageElement) => {
                context.drawImage(source, 0, 0, size, size);
                return context.getImageData(0, 0, size, size);
            };
            load("day", source => {
                const day = read(source);
                load("night", night => {
                    draw = prepareRenderer(context, day, read(night));
                    show();
                });
            });
        } catch { fallback(); }
    };

    return {
        element,
        show: (now: Date) => {
            current = now;
            visible = true;
            show();
        },
        hide: () => {
            visible = false;
            cancel();
            element.style.display = "none";
        },
        onMinute: (now: Date) => {
            current = now;
            if (visible && draw) {
                try { draw(now); }
                catch { fallback(); }
            }
        }
    };
};
