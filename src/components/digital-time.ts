const twoDigits = (value: number): string => value < 10 ? "0" + value : String(value);

export const DigitalTime = () => {
    const element = document.createElement("div");
    element.id = "digital-time";
    element.textContent = "--:--";

    return {
        element,
        onMinute: (now: Date) => {
            element.textContent = twoDigits(now.getHours()) + ":" + twoDigits(now.getMinutes());
        }
    };
};
