export const DayDate = () => {
    const element = document.createElement("div");
    element.id = "digital-date";
    element.textContent = "--";

    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return {
        element,
        onDay: (now: Date) => {
            const text = days[now.getDay()] + ", " + months[now.getMonth()] + " " + now.getDate();
            if (element.textContent !== text) element.textContent = text;
        }
    };
};
