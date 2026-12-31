import { dayStart, nightStart } from "./preferences.ts";
import type { Mode, NightSun } from "./preferences.ts";

const radians = Math.PI / 180;
const earthOrbit = 363;
const moonOrbit = 68;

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

const solarRotation = (now: Date) => {
    const solar = window.EarthSolar;
    if (solar) return solar.sun(now).longitude - solar.longitude;
    // Mean solar time at Brasschaat if the optional solar script is missing.
    return 180 - (now.getUTCHours() * 60 + now.getUTCMinutes()) / 4 - 4.494;
};

// A fixed scatter of stars in one path, built only on first selection.
const stars = () => {
    let path = "";
    for (let i = 1; i <= 230; i++) {
        const angle = i * 2.4;
        const radius = Math.sqrt((i * 73) % 231) * 31;
        path += "M" + Math.round(radius * Math.cos(angle)) + " " + Math.round(radius * Math.sin(angle)) + "h0.1";
    }
    return path;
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
    let previousStyle: NightSun;

    return (now: Date, mode: Mode, style: NightSun) => {
        const night = nightFraction(now, mode);
        if (night === previous && (night === 0 || style === previousStyle)) return;
        previous = night;
        previousStyle = style;
        const ring = style === "ring";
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
            stops[i].setAttribute("stop-color", blend(day[i], ring ? "#241419" : orange[i]));
        }
        glow.setAttribute("opacity", String(1 - night * (ring ? 1 : 0.86)));
        sun.setAttribute("stroke", blend("#ffb430", ring ? "#b35522" : "#bb4d1f"));
        sun.setAttribute("stroke-width", String(2 + (ring ? night : 0)));
        face.style.setProperty("--sun-core", blend("#fff3bd", ring ? "#e07c38" : "#d68442"));
        face.style.setProperty("--sun-rim", blend("#ffac38", ring ? "#a8461b" : "#af501e"));
    };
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
            <radialGradient id="ocean" cx=".26" cy=".42" r=".75">
                <stop stop-color="#43d2ef"/>
                <stop offset=".64" stop-color="#1679cd"/>
                <stop offset="1" stop-color="#073586"/>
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
        <path d="${stars()}" stroke="#b3daff" stroke-width="2" stroke-linecap="round" opacity=".48"/>
        <g fill="none" stroke="#7199c5">
            <circle r="${earthOrbit}" stroke-width="1.5" opacity=".58"/>
            <circle r="${earthOrbit}" stroke-width="9" stroke-dasharray="2 ${Math.PI * earthOrbit / 6 - 2}" opacity=".9"/>
        </g>
        <circle id="orbital-glow" r="158" fill="url(#corona)"/>
        <circle id="orbital-sun" r="44" fill="url(#sunlight)"/>
        <g id="orbital-year">
            <g transform="translate(${earthOrbit} 0)">
                <circle r="${moonOrbit}" fill="none" stroke="#a8cbeb" stroke-width="1.5" opacity=".52"/>
                <circle id="orbital-earth" r="44" fill="url(#ocean)"/>
                <g id="orbital-land" fill="#85ce96">
                    <path d="M-41 -15L-39 -19 -36 -10 -37 3 -36 14 -33 27A44 44 0 0 1 -41 -15Z
                        M-35 -8L-31 -8 -32 -3 -28 -5 -28 -1 -24 1 -25 6 -20 8 -19 5 -24 4 -23 0 -13 5 -14 11
                        -9 11 -6 12 2 9 7 12 10 9 18 3 23 10 19 13 21 19 18 20 21 24 16 30 17 33 10 40 3 42
                        7 43 -3 42 -4 40 -12 42 -19 36 -27 27 -28 32 -33 27 -33 19 -33 13 -31 11 -34 7 -31 4 -32 0 -35 -3Z
                        M18 -2L13 -5 10 -13 7 -12 3 -17 3 -24 -3 -28 -3 -22 -13 -23 -9 -29 -9 -31 -3 -38 -3 -40
                        3 -38 8 -38 7 -41 1 -41 -1 -43 -5 -43 10 -41 18 -34 21 -29 18 -23 18 -13 23 -7 19 -3Z
                        M-6 -43L-13 -41 -20 -39 -26 -35Z M-28 -5L-23 -5 -23 -3 -28 -2Z"/>
                    <path fill="#dcf6fa" d="M-14 -17L-8 -13 -2 -10 -3 -4 -6 -3 -11 -5 -13 -10Z"/>
                </g>
                <circle r="44" fill="url(#terminator)" stroke="#6ccaff" stroke-width="1.7"/>
                <circle id="brasschaat" cx="-27.5" r="6" fill="#ffcd56" stroke="#3b2306" stroke-width="2"/>
                <g id="orbital-moon">
                    <circle r="15" fill="#eee7da"/>
                    <path fill="#b5ac9f" d="M-12 -4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M-5 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"/>
                    <circle r="15" fill="url(#terminator)" stroke="#babec7"/>
                </g>
            </g>
        </g>
    </svg>`;

    const year = host.querySelector("#orbital-year")!;
    const land = host.querySelector("#orbital-land")!;
    const pin = host.querySelector("#brasschaat")!;
    const moon = host.querySelector("#orbital-moon")!;
    return (now: Date) => {
        const yearNumber = now.getUTCFullYear();
        const start = Date.UTC(yearNumber, 0, 1);
        const fraction = (now.getTime() - start) / (Date.UTC(yearNumber + 1, 0, 1) - start);
        year.setAttribute("transform", "rotate(" + (-90 - 360 * fraction) + ")");
        const spin = "rotate(" + solarRotation(now) + ")";
        land.setAttribute("transform", spin);
        pin.setAttribute("transform", spin);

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
    let mode: Mode = "auto";
    let style: NightSun = "orange";
    const onMinute = (now: Date) => {
        if (drawOrbits && drawSun) {
            drawOrbits(now);
            drawSun(now, mode, style);
        }
    };
    return {
        element,
        setSun: (nextMode: Mode, nextStyle: NightSun, now: Date) => {
            mode = nextMode;
            style = nextStyle;
            if (drawSun && element.style.display === "block") drawSun(now, mode, style);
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
