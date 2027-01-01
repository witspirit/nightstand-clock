// One static SVG path, clipped to the dial or scaled to cover the viewport.
export const Starfield = () => {
    const element = document.createElement("div");
    element.id = "starfield";
    element.setAttribute("aria-hidden", "true");
    const prepare = () => {
        let path = "";
        for (let i = 1; i <= 230; i++) {
            const angle = i * 2.4;
            const radius = Math.sqrt((i * 73) % 231) * 31;
            path += "M" + Math.round(radius * Math.cos(angle)) + " " + Math.round(radius * Math.sin(angle)) + "h0.1";
        }
        // Fill the corners outside the original circular field too.
        for (let i = 1; i <= 160; i++) {
            const x = (i * 379) % 1000 - 500;
            const y = (i * i * 47) % 1000 - 500;
            if (x * x + y * y > 470 * 470) path += "M" + x + " " + y + "h0.1";
        }
        element.innerHTML = `
        <svg viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice"
             width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="space">
                    <stop stop-color="#08111f"/>
                    <stop offset=".76" stop-color="#102138"/>
                    <stop offset="1" stop-color="#020612"/>
                </radialGradient>
            </defs>
            <rect x="-500" y="-500" width="1000" height="1000" fill="url(#space)"/>
            <path d="${path}" stroke="#b3daff" stroke-width="2" stroke-linecap="round" opacity=".48"/>
        </svg>`;
    };

    return {
        element,
        show: (fullScreen: boolean) => {
            if (!element.firstChild) prepare();
            element.className = fullScreen ? "full-screen" : "";
            element.style.display = "block";
        },
        hide: () => { element.style.display = "none"; }
    };
};
