import { OrbitalEarth } from "./orbital-earth.ts";
import { dayStart, nightStart } from "./preferences.ts";
import type { EarthView, Mode } from "./preferences.ts";

const radians = Math.PI / 180;
const earthOrbit = 346;
const moonOrbit = 85;

// Geocentric Moon minus Sun longitude, in degrees. Linear J2000 arguments
// and leading periodic terms from Meeus, Astronomical Algorithms, ch. 25/47.
const elongation = (now: Date) => {
    const days = (now.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
    const d = 297.8502 + 12.19074912 * days;
    const moon = 134.9634 + 13.06499295 * days;
    const sun = 357.5291 + 0.98560028 * days;
    const sin = (degrees: number) => Math.sin(degrees * radians);
    return (d + 6.289 * sin(moon) + 1.274 * sin(2 * d - moon) + 0.658 * sin(2 * d)
        + 0.214 * sin(2 * moon) - 2.101 * sin(sun)) % 360;
};

// Auto follows local wall time so a resume or clock correction lands directly
// on the right color. Manual profiles always preview the full day or night.
const nightFraction = (now: Date, mode: Mode) => {
    if (mode !== "auto") return mode === "night" ? 1 : 0;
    const minute = now.getHours() * 60 + now.getMinutes();
    const minutesInsideDay = Math.min(minute - dayStart, nightStart - minute);
    return Math.max(0, Math.min(1, (15 - minutesInsideDay) / 30));
};

const sunRenderer = (host: HTMLElement, face: HTMLElement) => {
    const glow = host.querySelector("#orbital-glow")!;
    const sun = host.querySelector("#orbital-sun")!;
    const stops = host.querySelectorAll("#sunlight stop");
    const day = ["#fffad2", "#ffcc47", "#ff8826", "#fa501b"];
    const orange = ["#bd602a", "#a14519", "#813114", "#682210"];
    let previous: number;

    return (now: Date, mode: Mode) => {
        const night = nightFraction(now, mode);
        if (night === previous) return;
        previous = night;
        const blend = (from: string, to: string) => {
            if (night === 0) return from;
            if (night === 1) return to;
            const channels = [1, 3, 5].map(i => {
                const a = parseInt(from.slice(i, i + 2), 16);
                const b = parseInt(to.slice(i, i + 2), 16);
                return Math.round(a + (b - a) * night);
            });
            return "rgb(" + channels.join(",") + ")";
        };
        for (let i = 0; i < stops.length; i++) {
            stops[i].setAttribute("stop-color", blend(day[i], orange[i]));
        }
        glow.setAttribute("opacity", String(1 - night * 0.86));
        sun.setAttribute("stroke", blend("#ffb430", "#bb4d1f"));
        face.style.setProperty("--sun-core", blend("#fff3bd", "#d68442"));
        face.style.setProperty("--sun-rim", blend("#ffac38", "#af501e"));
    };
};

// The original 230 stars stay fixed inside the dial.
const stars = () => {
    let path = "";
    for (let i = 1; i <= 230; i++) {
        const angle = i * 2.4;
        const radius = Math.sqrt((i * 73) % 231) * 31;
        path += "M" + Math.round(radius * Math.cos(angle)) + " " + Math.round(radius * Math.sin(angle)) + "h0.1";
    }
    return path;
};

const scene = (host: HTMLElement) => {
    // All coordinates are relative to the pivot. The Earth group starts at
    // three o'clock with the Sun to its left. Only the land and pin spin.
    host.innerHTML = `
    <svg viewBox="-500 -500 1000 1000" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="space">
                <stop stop-color="#08111f"/>
                <stop offset=".76" stop-color="#102138"/>
                <stop offset="1" stop-color="#020612"/>
            </radialGradient>
            <radialGradient id="corona">
                <stop stop-color="#ffae32"/>
                <stop offset=".28" stop-color="#ff8f1b" stop-opacity=".63"/>
                <stop offset=".48" stop-color="#eb6519" stop-opacity=".19"/>
                <stop offset="1" stop-color="#c64d12" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="sunlight" cx=".42" cy=".4" r=".61">
                <stop/>
                <stop offset=".59"/>
                <stop offset=".88"/>
                <stop offset="1"/>
            </radialGradient>
            <linearGradient id="terminator">
                <stop stop-color="#f8ffff" stop-opacity=".35"/>
                <stop offset=".32" stop-color="#061331" stop-opacity="0"/>
                <stop offset=".48" stop-color="#061331" stop-opacity=".28"/>
                <stop offset=".56" stop-color="#040d29" stop-opacity=".81"/>
                <stop offset="1" stop-color="#04091a" stop-opacity=".9"/>
            </linearGradient>
        </defs>
        <circle r="500" fill="url(#space)"/>
        <path id="starfield" d="${stars()}" stroke="#b3daff" stroke-width="2" stroke-linecap="round" opacity=".48"/>
        <g fill="none" stroke="#7199c5">
            <circle r="${earthOrbit}" stroke-width="1.5" opacity=".58"/>
            <circle r="${earthOrbit}" stroke-width="9" stroke-dasharray="2 ${Math.PI * earthOrbit / 6 - 2}" opacity=".9"/>
        </g>
        <circle id="orbital-glow" r="158" fill="url(#corona)"/>
        <circle id="orbital-sun" r="44" stroke-width="2" fill="url(#sunlight)"/>
        <g id="orbital-year">
            <g transform="translate(${earthOrbit} 0)">
                <circle r="${moonOrbit}" fill="none" stroke="#a8cbeb" stroke-width="1.5" opacity=".52"/>
                <g id="orbital-earth"></g>
                <g id="orbital-moon">
                    <circle r="15" fill="#eee7da"/>
                    <path fill="#b5ac9f" d="M-12 -4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M-5 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"/>
                    <circle r="15" fill="url(#terminator)" stroke="#babec7"/>
                </g>
            </g>
        </g>
    </svg>`;

    const year = host.querySelector("#orbital-year")!;
    const drawEarth = OrbitalEarth(host, earthOrbit);
    const moon = host.querySelector("#orbital-moon")!;
    return (now: Date, view: EarthView) => {
        const yearNumber = now.getUTCFullYear();
        const start = Date.UTC(yearNumber, 0, 1);
        const fraction = (now.getTime() - start) / (Date.UTC(yearNumber + 1, 0, 1) - start);
        const angle = -90 - 360 * fraction;
        year.setAttribute("transform", "rotate(" + angle + ")");
        drawEarth(now, view, angle);

        // North-up view: waxing runs counterclockwise from the sunward side.
        const phase = elongation(now) * radians;
        const x = -moonOrbit * Math.cos(phase);
        const y = moonOrbit * Math.sin(phase);
        const tilt = Math.atan2(y, earthOrbit + x) / radians;
        moon.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + tilt + ")");
    };
};

export const Orbital = ({ face }: { face: HTMLElement }) => {
    const element = document.createElement("div");
    element.id = "orbital-backdrop";
    element.setAttribute("aria-hidden", "true");
    let drawOrbits: ReturnType<typeof scene> | undefined;
    let drawSun: ReturnType<typeof sunRenderer> | undefined;
    let view: EarthView = "polar";
    let mode: Mode = "auto";
    const onMinute = (now: Date) => {
        if (drawOrbits && drawSun) {
            drawOrbits(now, view);
            drawSun(now, mode);
        }
    };
    return {
        element,
        configure: (nextMode: Mode, nextView: EarthView, now: Date) => {
            const changed = view !== nextView;
            view = nextView;
            mode = nextMode;
            if (element.style.display !== "block") return;
            if (changed && drawOrbits) drawOrbits(now, view);
            if (drawSun) drawSun(now, mode);
        },
        show: (now: Date) => {
            if (!drawOrbits) {
                drawOrbits = scene(element);
                drawSun = sunRenderer(element, face);
            }
            onMinute(now);
            element.style.display = "block";
        },
        hide: () => { element.style.display = "none"; },
        onMinute
    };
};
