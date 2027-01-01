import type { EarthView } from "./preferences.ts";
import { PlaneEarth } from "./plane-earth.ts";

const radius = 62;
const radians = Math.PI / 180;

// Looking down the North Pole, +x points away from the Sun and +z
// points at us. For declination d the horizon satisfies
// -x cos(d) + z sin(d) = 0, hence x = sin(d) sqrt(r² - y²).
const daylightPath = (declination: number) => {
    const width = Math.sin(declination * radians) * radius;
    const limb = "M0 " + -radius + " A" + radius + " " + radius + " 0 0 0 0 " + radius;
    const edge = Math.abs(width) < 0.001 ? "L0 " + -radius :
        "A" + Math.abs(width) + " " + radius + " 0 0 " + (width < 0 ? 1 : 0) + " 0 " + -radius;
    return limb + edge + "Z";
};

const PolarEarth = (globe: Element) => {
    // Build through the HTML parser for Safari 9. Both textures turn under
    // the same fixed illumination mask. Solid fills remain if a map fails.
    const texture = (name: string) => `
        <image id="polar-${name}" x="${-radius}" y="${-radius}" width="${2 * radius}" height="${2 * radius}"
               visibility="hidden"/>`;
    const latitude = window.EarthSolar ? window.EarthSolar.latitude : 51.293;
    const template = document.createElement("div");
    template.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg">
            <defs>
                <clipPath id="polar-disc"><circle r="${radius}"/></clipPath>
                <clipPath id="polar-daylight"><path id="polar-boundary"/></clipPath>
            </defs>
            <circle r="${radius}" fill="#071938"/>
            <g clip-path="url(#polar-disc)">
                ${texture("night")}
                <g clip-path="url(#polar-daylight)">
                    <circle r="${radius}" fill="#277cb6"/>
                    ${texture("day")}
                </g>
            </g>
            <circle r="${radius}" fill="none" stroke="#6ccaff" stroke-width="1.7"/>
            <circle id="brasschaat" cx="${-radius * Math.cos(latitude * radians)}" r="5"
                    fill="#ffcd56" stroke="#3b2306" stroke-width="2"/>
        </svg>`;
    const svg = template.firstElementChild!;
    while (svg.firstChild) globe.appendChild(svg.firstChild);

    const boundary = globe.querySelector("#polar-boundary")!;
    const pin = globe.querySelector("#brasschaat")!;
    const load = (name: string) => {
        const image = globe.querySelector("#polar-" + name)!;
        image.addEventListener("load", () => image.setAttribute("visibility", "visible"));
        image.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "assets/earth/polar-" + name + ".jpg");
        return image;
    };
    const day = load("day");
    const night = load("night");
    return (now: Date) => {
        const solar = window.EarthSolar;
        const sun = solar && solar.sun(now);
        // Fallback to mean solar time and an equinox if solar math is missing.
        const longitude = sun ? sun.longitude : 180 - (now.getUTCHours() * 60 + now.getUTCMinutes()) / 4;
        const spin = "rotate(" + (longitude - (solar ? solar.longitude : 4.494)) + ")";
        day.setAttribute("transform", spin);
        night.setAttribute("transform", spin);
        pin.setAttribute("transform", spin);
        boundary.setAttribute("d", daylightPath(sun ? sun.declination : 0));
    };
};

export const OrbitalEarth = (host: HTMLElement, orbit: number) => {
    const globe = host.querySelector<SVGGElement>("#orbital-earth")!;
    let polar: ReturnType<typeof PolarEarth> | undefined;
    let plane: ReturnType<typeof PlaneEarth>;
    return (now: Date, view: EarthView, angle: number) => {
        if (view === "plane" && window.EarthSolar) {
            if (!plane) plane = PlaneEarth(host, orbit, radius);
            if (plane) {
                globe.style.display = "none";
                plane.draw(now, angle);
                return;
            }
        }
        if (plane) plane.hide();
        if (!polar) polar = PolarEarth(globe);
        globe.style.display = "";
        polar(now);
    };
};
