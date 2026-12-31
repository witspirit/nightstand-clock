export interface DialOptions {
    animateHands?: boolean;
    onHandResync?: (event: { reason: string; timestamp: number; iso: string }) => void;
}

export const Dial = ({ animateHands = true, onHandResync }: DialOptions = {}) => {
    const element = document.createElement("div");
    element.id = "clock-face";
    const ticks = document.createElement("div");
    ticks.id = "ticks";
    element.appendChild(ticks);

    for (let i = 0; i < 60; i++) {
        const tick = document.createElement("div");
        tick.className = "tick " + (i % 5 === 0 ? "tick-hour" : "tick-minute");
        tick.style.transform = tick.style.webkitTransform = "rotate(" + i * 6 + "deg)";
        ticks.appendChild(tick);
    }

    const hand = (name: string, period: number) => {
        const node = document.createElement("div");
        node.id = name + "-hand";
        node.className = "hand";
        element.appendChild(node);
        const style = node.style;
        style.animationDuration = style.webkitAnimationDuration = period + "ms";
        return { style, period };
    };
    const hands = [hand("hour", 43200000), hand("minute", 3600000), hand("second", 60000)];
    const center = document.createElement("div");
    center.id = "center-dot";
    element.appendChild(center);

    const pause = () => {
        hands.forEach(({ style }) => {
            style.animationPlayState = style.webkitAnimationPlayState = "paused";
        });
    };

    const sync = (now: Date, reason?: string) => {
        if (animateHands && !reason) return;
        const elapsed = ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000
            + now.getMilliseconds();

        // Reset all three animation timelines together, with a single layout flush.
        if (reason) {
            hands.forEach(({ style }) => {
                style.animationName = style.webkitAnimationName = "none";
            });
            if (animateHands) void element.offsetWidth;
        }
        hands.forEach(({ style, period }) => {
            const offset = elapsed % period;
            if (animateHands) {
                style.animationDelay = style.webkitAnimationDelay = -offset + "ms";
                style.animationName = style.webkitAnimationName = "hand-rotate";
                style.animationPlayState = style.webkitAnimationPlayState = "running";
            } else {
                style.transform = style.webkitTransform = "rotate(" + offset * 360 / period + "deg)";
            }
        });
        if (animateHands && reason && onHandResync) {
            try {
                onHandResync({ reason, timestamp: now.getTime(), iso: now.toISOString() });
            } catch (error) {
                console.error("Error in hand resync callback:", error);
            }
        }
    };

    return {
        element,
        pause,
        setAnimated: (enabled: boolean) => { animateHands = enabled; },
        sync
    };
};
