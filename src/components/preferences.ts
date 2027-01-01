export type Background = "earth" | "gradient" | "orbital";
export type Profile = "day" | "night";
export type Mode = Profile | "auto";
export type StarOptions = { earth: boolean; orbital: boolean };
export type Brightness = { clock: number; earth: number };

export interface Preferences {
    background: Background;
    mode: Mode;
    fullScreenStars: StarOptions;
    day: Brightness;
    night: Brightness;
}

export const dayStart = 8 * 60;
export const nightStart = 20 * 60;

const key = "nightstand-brightness-v1";

export const intensity = (value: number, fallback: number) =>
    typeof value === "number" && isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback;

export const readPreferences = (background: Background): Preferences => {
    const settings: Preferences = {
        background,
        mode: "auto",
        fullScreenStars: { earth: false, orbital: false },
        day: { clock: 100, earth: 100 },
        night: { clock: 12, earth: 40 }
    };
    try {
        const saved = JSON.parse(window.localStorage.getItem(key) || "null");
        if (!saved || typeof saved !== "object") return settings;
        if (saved.background === "earth" || saved.background === "gradient" || saved.background === "orbital") settings.background = saved.background;
        if (saved.mode === "auto" || saved.mode === "day" || saved.mode === "night") settings.mode = saved.mode;
        if (saved.fullScreenStars) {
            settings.fullScreenStars.earth = saved.fullScreenStars.earth === true;
            settings.fullScreenStars.orbital = saved.fullScreenStars.orbital === true;
        }
        const names: Profile[] = ["day", "night"];
        names.forEach(name => {
            const profile = saved[name];
            if (!profile || typeof profile !== "object") return;
            settings[name].clock = intensity(profile.clock, settings[name].clock);
            settings[name].earth = intensity(profile.earth, settings[name].earth);
        });
    } catch {
        // Malformed data or unavailable storage leaves the defaults in place.
    }
    return settings;
};

export const savePreferences = (settings: Preferences) => {
    try {
        window.localStorage.setItem(key, JSON.stringify(settings));
        return true;
    } catch {
        // Private mode can allow reads while rejecting writes.
        return false;
    }
};
