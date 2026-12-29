interface ClockComponent {
    element: HTMLElement;
    onMinute?: (now: Date) => void;
    onDay?: (now: Date) => void;
}

type ReadoutOptions = { time?: boolean; date?: boolean };

const twoDigits = (value: number): string => value < 10 ? "0" + value : String(value);

const DigitalTime = (): ClockComponent => {
    const element = document.createElement("div");
    element.id = "digital-time";
    element.textContent = "--:--";

    return {
        element,
        onMinute: now => {
            element.textContent = twoDigits(now.getHours()) + ":" + twoDigits(now.getMinutes());
        }
    };
};

const DayDate = (): ClockComponent => {
    const element = document.createElement("div");
    element.id = "digital-date";
    element.textContent = "--";

    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return {
        element,
        onDay: now => {
            const text = days[now.getDay()] + ", " + months[now.getMonth()] + " " + now.getDate();
            if (element.textContent !== text) element.textContent = text;
        }
    };
};

const mountReadouts = (host: HTMLElement, { time = true, date = true }: ReadoutOptions = {}) => {
    const components: ClockComponent[] = [];
    if (time) components.push(DigitalTime());
    if (date) components.push(DayDate());

    // The host belongs to this layout. A reinitialization replaces its previous children.
    host.textContent = "";
    components.forEach(component => host.appendChild(component.element));

    let lastMinute: number | undefined;
    let lastDay: number | undefined;

    // Compare local display values. After a clock correction or sleep, skip missed ticks.
    return (now: Date): void => {
        const minute = now.getHours() * 60 + now.getMinutes();
        const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
        if (minute === lastMinute && day === lastDay) return;

        for (let i = 0; i < components.length; i++) {
            const component = components[i];
            if (minute !== lastMinute && component.onMinute) component.onMinute(now);
            if (day !== lastDay && component.onDay) component.onDay(now);
        }
        lastMinute = minute;
        lastDay = day;
    };
};
