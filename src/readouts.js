// Generated from components/readouts.ts by npm run build.
var mountClockReadouts = (function () {
    var twoDigits = function twoDigits(value) {
        return value < 10 ? "0" + value : String(value);
    };
    var DigitalTime = function DigitalTime() {
        var element = document.createElement("div");
        element.id = "digital-time";
        element.textContent = "--:--";
        return {
            element: element,
            onMinute: function onMinute(now) {
                element.textContent = twoDigits(now.getHours()) + ":" + twoDigits(now.getMinutes());
            }
        };
    };
    var DayDate = function DayDate() {
        var element = document.createElement("div");
        element.id = "digital-date";
        element.textContent = "--";
        var days = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ];
        var months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec"
        ];
        return {
            element: element,
            onDay: function onDay(now) {
                var text = days[now.getDay()] + ", " + months[now.getMonth()] + " " + now.getDate();
                if (element.textContent !== text) element.textContent = text;
            }
        };
    };
    var mountReadouts = function mountReadouts(host) {
        var _ref = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, _ref_time = _ref.time, time = _ref_time === void 0 ? true : _ref_time, _ref_date = _ref.date, date = _ref_date === void 0 ? true : _ref_date;
        var components = [];
        if (time) components.push(DigitalTime());
        if (date) components.push(DayDate());
        // The host belongs to this layout. A reinitialization replaces its previous children.
        host.textContent = "";
        components.forEach(function(component) {
            return host.appendChild(component.element);
        });
        var lastMinute;
        var lastDay;
        // Compare local display values. After a clock correction or sleep, skip missed ticks.
        return function(now) {
            var minute = now.getHours() * 60 + now.getMinutes();
            var day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
            if (minute === lastMinute && day === lastDay) return;
            for(var i = 0; i < components.length; i++){
                var component = components[i];
                if (minute !== lastMinute && component.onMinute) component.onMinute(now);
                if (day !== lastDay && component.onDay) component.onDay(now);
            }
            lastMinute = minute;
            lastDay = day;
        };
    };
    return mountReadouts;
})();
