// The SVG orbit starts to the right of the Sun. Keep the same local axes
// here: x points away from the Sun, y down, z towards the observer.
const rad = Math.PI / 180;
const size = 192;
const half = size / 2;
const width = 720;
const height = 240;

// Rotation of the celestial pole about the Sun-Earth line. Both equinoxes
// have almost zero declination but the pole leans in opposite directions.
const axialRoll = (now: Date) => {
    const days = (now.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
    const anomaly = (357.529 + 0.98560028 * days) * rad;
    const longitude = (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly)
        + 0.020 * Math.sin(2 * anomaly)) * rad;
    return Math.atan(Math.tan(23.44 * rad) * Math.cos(longitude));
};

export const PlaneEarth = (host: HTMLElement, orbit: number, radius: number) => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.id = "plane-earth";
    canvas.width = canvas.height = size;
    canvas.style.position = "absolute";
    canvas.style.width = canvas.style.height = radius / 5 + "%";
    canvas.style.borderRadius = "50%";
    host.appendChild(canvas);

    const frame = context.createImageData(size, size);
    const pixels = frame.data;
    let day: ImageData | undefined;
    let night: ImageData | undefined;
    let current: Date;

    const paint = () => {
        const solar = window.EarthSolar!;
        const sun = solar.sun(current);
        const roll = axialRoll(current);
        const cr = Math.cos(roll), sr = Math.sin(roll);
        const cd = Math.cos(sun.declination * rad), sd = Math.sin(sun.declination * rad);
        const longitude = sun.longitude * rad;

        // Undo axial roll, then declination, to find each visible point's
        // latitude and longitude relative to the subsolar meridian.
        for (let row = 0; row < size; row++) {
            const y = (row + 0.5 - half) / half;
            for (let col = 0; col < size; col++) {
                const x = (col + 0.5 - half) / half;
                const depth = 1 - x * x - y * y;
                if (depth < 0) continue;
                const z = Math.sqrt(depth);
                const east = y * cr - z * sr;
                const up = y * sr + z * cr;
                const north = up * cd - x * sd;
                const noon = -x * cd - up * sd;
                const u = (longitude + Math.atan2(east, noon)) / (2 * Math.PI) + 1.5;
                const v = (Math.PI / 2 - Math.asin(Math.min(1, north))) / rad * 2;
                const src = 4 * (Math.floor(v) * width + Math.floor((u % 1) * width));
                const dst = 4 * (row * size + col);
                const lit = col < half;
                const map = lit ? day : night;
                pixels[dst] = map ? map.data[src] : lit ? 39 : 7;
                pixels[dst + 1] = map ? map.data[src + 1] : lit ? 124 : 25;
                pixels[dst + 2] = map ? map.data[src + 2] : lit ? 182 : 56;
                pixels[dst + 3] = 255;
            }
        }
        context.putImageData(frame, 0, 0);

        // Project Brasschaat through the forward rotation. Its distance
        // sunward of the diameter is exactly sin(local solar elevation).
        const latitude = solar.latitude * rad;
        const hour = solar.longitude * rad - longitude;
        const east = Math.cos(latitude) * Math.sin(hour);
        const noon = Math.cos(latitude) * Math.cos(hour);
        const up = Math.sin(latitude) * cd - noon * sd;
        const x = -sun.vector[2];
        const y = east * cr + up * sr;
        const scale = half / radius;
        context.beginPath();
        context.arc(half, half, half - 0.85 * scale, 0, 2 * Math.PI);
        context.lineWidth = 1.7 * scale;
        context.strokeStyle = "#6ccaff";
        context.stroke();
        context.beginPath();
        context.arc(half * (1 + x), half * (1 + y), 5 * scale, 0, 2 * Math.PI);
        context.fillStyle = "#ffcd56";
        context.fill();
        context.lineWidth = 2 * scale;
        context.strokeStyle = "#3b2306";
        context.stroke();
    };

    const load = (name: string) => {
        const image = new Image();
        image.onload = () => {
            const buffer = document.createElement("canvas");
            buffer.width = width;
            buffer.height = height;
            const source = buffer.getContext("2d");
            if (!source) return;
            try {
                source.drawImage(image, 0, 0);
                const map = source.getImageData(0, 0, width, height);
                if (name === "day") day = map;
                else night = map;
            } catch {
                return; // Keep the solid half if canvas readback is unavailable.
            }
            if (canvas.style.display !== "none" && host.style.display === "block") paint();
        };
        image.src = "assets/earth/plane-" + name + ".jpg";
    };
    load("day");
    load("night");
    return {
        hide: () => { canvas.style.display = "none"; },
        draw: (now: Date, angle: number) => {
            current = now;
            canvas.style.left = 50 + orbit / 10 * Math.cos(angle * rad) + "%";
            canvas.style.top = 50 + orbit / 10 * Math.sin(angle * rad) + "%";
            canvas.style.webkitTransform = canvas.style.transform = "translate(-50%, -50%) rotate(" + angle + "deg)";
            canvas.style.display = "block";
            paint();
        }
    };
};
