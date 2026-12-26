type ReadoutProps = { element: HTMLElement };

interface ClockComponent {
    onMinute?(now: Date): void;
    onDay?(now: Date): void;
}

function twoDigits(value: number): string {
    return value < 10 ? "0" + value : String(value);
}

function DigitalTime({ element }: ReadoutProps): ClockComponent {
    return {
        onMinute(now) {
            element.textContent = twoDigits(now.getHours()) + ":" + twoDigits(now.getMinutes());
        }
    };
}

function DayDate({ element }: ReadoutProps): ClockComponent {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return {
        onDay(now) {
            const text = days[now.getDay()] + ", " + months[now.getMonth()] + " " + now.getDate();
            if (element.textContent !== text) element.textContent = text;
        }
    };
}

function bindReadouts(container: HTMLElement) {
    const components: ClockComponent[] = [];
    const time = container.querySelector<HTMLElement>("#digital-time");
    const date = container.querySelector<HTMLElement>("#digital-date");
    if (time) components.push(DigitalTime({ element: time }));
    if (date) components.push(DayDate({ element: date }));

    let lastMinute: number | undefined;
    let lastDay: number | undefined;

    // Compare local display values. After a clock correction or sleep, skip missed ticks.
    return function updateReadouts(now: Date) {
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
}
