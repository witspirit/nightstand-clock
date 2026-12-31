import { dayStart, intensity, nightStart, readPreferences, savePreferences } from "./preferences.ts";
import type { Background, Brightness, Mode, NightSun, Profile } from "./preferences.ts";

interface SettingsProps {
    background: Background;
    onChange: (background: Background, brightness: Brightness, mode: Mode, nightSun: NightSun) => void;
}

export const Settings = ({ background, onChange }: SettingsProps) => {
    const settings = readPreferences(background);
    const element = document.createElement("div");
    element.innerHTML = `
    <button id="brightness-toggle" type="button" aria-label="Show clock settings"
        aria-controls="brightness-panel" aria-expanded="false"></button>
    <section id="brightness-panel" role="region" aria-label="Clock settings" hidden>
        <div class="brightness-heading">Clock settings <button id="brightness-close" type="button">Hide</button></div>
        <div class="setting-options" id="background-mode" role="group" aria-label="Background">
            <div>Background</div>
            <button type="button" data-background="earth" aria-pressed="true">Earth</button>
            <button type="button" data-background="gradient" aria-pressed="false">Gradient</button>
            <button type="button" data-background="orbital" aria-pressed="false">Orbital</button>
        </div>
        <div class="setting-options" id="brightness-mode" role="group" aria-label="Brightness profile">
            <div>Brightness profile</div>
            <button type="button" data-profile="auto" aria-pressed="true">Auto</button>
            <button type="button" data-profile="day" aria-pressed="false">Day</button>
            <button type="button" data-profile="night" aria-pressed="false">Night</button>
        </div>
        <p id="brightness-profile"></p>
        <label for="clock-brightness">Clock <span id="clock-brightness-value"></span></label>
        <input id="clock-brightness" type="range" min="0" max="100" step="1" value="12">
        <div id="earth-controls">
            <label for="earth-brightness"><b id="backdrop-name">Earth</b> <span id="earth-brightness-value"></span></label>
            <input id="earth-brightness" type="range" min="0" max="100" step="1" value="40">
            <div class="setting-options" id="night-sun" role="group" aria-label="Night Sun">
                <div>Night Sun</div>
                <button type="button" data-night-sun="orange" aria-pressed="true">Burnt orange</button>
                <button type="button" data-night-sun="ring" aria-pressed="false">Ember ring</button>
            </div>
            <p id="orbital-key">The gold dot marks Brasschaat, Belgium. Earth and Orbital share this brightness.</p>
        </div>
        <p>Auto: Day 08:00–20:00, Night 20:00–08:00 (local time). Select Day or Night to adjust and preview it.</p>
        <p id="brightness-storage">Settings save on this device. Tap the top-right corner to show or hide controls.</p>
    </section>`;

    const toggle = element.querySelector<HTMLButtonElement>("#brightness-toggle")!;
    const panel = element.querySelector<HTMLElement>("#brightness-panel")!;
    const storage = element.querySelector<HTMLElement>("#brightness-storage")!;
    const description = element.querySelector<HTMLElement>("#brightness-profile")!;
    const backdropName = element.querySelector<HTMLElement>("#backdrop-name")!;
    let active: Profile;

    const change = () => {
        render();
        if (!savePreferences(settings)) {
            storage.textContent = "Settings apply for this session; device storage is unavailable. Tap the top-right corner to hide controls.";
        }
    };

    const buttons = <T extends string>(selector: string, attribute: string, select: (value: T) => void) => {
        const group = element.querySelectorAll<HTMLButtonElement>(selector);
        for (let i = 0; i < group.length; i++) {
            const button = group[i];
            button.addEventListener("click", () => {
                if (button.getAttribute("aria-pressed") === "true") return;
                select(button.getAttribute(attribute) as T);
                change();
            });
        }
        return (value: T) => {
            for (let i = 0; i < group.length; i++) {
                const pressed = String(group[i].getAttribute(attribute) === value);
                if (group[i].getAttribute("aria-pressed") !== pressed) group[i].setAttribute("aria-pressed", pressed);
            }
        };
    };
    const markBackground = buttons<Background>("#background-mode button", "data-background", value => {
        settings.background = value;
    });
    const markNightSun = buttons<NightSun>("#night-sun button", "data-night-sun", value => {
        settings.nightSun = value;
    });
    const markMode = buttons<Mode>("#brightness-mode button", "data-profile", value => {
        settings.mode = value;
    });

    const slider = (layer: keyof Brightness) => {
        const input = element.querySelector<HTMLInputElement>("#" + layer + "-brightness")!;
        const label = element.querySelector<HTMLElement>("#" + layer + "-brightness-value")!;
        const update = () => {
            const profile = settings[active];
            const value = intensity(Number(input.value), profile[layer]);
            if (value === profile[layer]) return;
            profile[layer] = value;
            change();
        };
        input.addEventListener("input", update);
        input.addEventListener("change", update);
        return (value: number) => {
            if (input.value !== String(value)) input.value = String(value);
            if (label.textContent !== value + "%") label.textContent = value + "%";
        };
    };
    const clockSlider = slider("clock");
    const earthSlider = slider("earth");

    let automatic: Profile;
    const render = () => {
        active = settings.mode === "auto" ? automatic : settings.mode;
        const profile = settings[active];
        markBackground(settings.background);
        const name = settings.background === "orbital" ? "Orbital" : "Earth";
        if (backdropName.textContent !== name) backdropName.textContent = name;
        markMode(settings.mode);
        markNightSun(settings.nightSun);
        clockSlider(profile.clock);
        earthSlider(profile.earth);
        const text = "Adjusting " + active + " profile" +
            (settings.mode === "auto" ? " (Auto)" : " (manual override)");
        if (description.textContent !== text) description.textContent = text;
        onChange(settings.background, profile, settings.mode, settings.nightSun);
    };

    const show = (open: boolean) => {
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Hide clock settings" : "Show clock settings");
    };
    const close = () => { show(false); toggle.focus(); };
    const escape = (event: KeyboardEvent) => {
        if (!panel.hidden && (event.key === "Escape" || event.keyCode === 27)) close();
    };
    toggle.addEventListener("click", () => show(!!panel.hidden));
    element.querySelector("#brightness-close")!.addEventListener("click", close);

    return {
        element,
        onMinute: (now: Date) => {
            const minute = now.getHours() * 60 + now.getMinutes();
            const next = minute >= dayStart && minute < nightStart ? "day" : "night";
            if (automatic === next) return;
            automatic = next;
            if (!active || settings.mode === "auto") render();
        },
        start: () => document.addEventListener("keydown", escape),
        stop: () => document.removeEventListener("keydown", escape)
    };
};
