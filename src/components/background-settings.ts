import type { StarOptions } from "./preferences.ts";

interface BackgroundSettingsProps {
    background: keyof StarOptions;
    stars: StarOptions;
    onChange: () => void;
}

export const BackgroundSettings = ({ background, stars, onChange }: BackgroundSettingsProps) => {
    const orbital = background === "orbital";
    const name = orbital ? "Orbital" : "Earth";
    const element = document.createElement("div");
    element.id = background + "-options";
    element.innerHTML = `
        <div class="setting-options star-options" role="group" aria-label="${name} stars">
            <div>${name} stars</div>
            <button type="button">${orbital ? "Dial only" : "Off"}</button>
            <button type="button">Full screen</button>
        </div>
        ${orbital ? '<p id="orbital-key">The gold dot marks Brasschaat, Belgium.</p>' : ""}`;

    const buttons = element.querySelectorAll("button");
    const render = () => {
        buttons[0].setAttribute("aria-pressed", String(!stars[background]));
        buttons[1].setAttribute("aria-pressed", String(stars[background]));
    };
    const select = (fullScreen: boolean) => {
        if (fullScreen === stars[background]) return;
        stars[background] = fullScreen;
        render();
        onChange();
    };
    buttons[0].addEventListener("click", () => select(false));
    buttons[1].addEventListener("click", () => select(true));
    render();
    return element;
};
