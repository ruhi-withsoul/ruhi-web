const kolkataHour = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  hourCycle: "h23",
});

/** "Good morning" / "Good afternoon" / "Good evening", by India's clock. */
export function greeting(now: Date): string {
  const hour = Number(kolkataHour.format(now));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const kolkataDay = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "Wednesday, 9 December", by India's clock: the desk's date line. */
export function deskDate(now: Date): string {
  const parts = Object.fromEntries(
    kolkataDay.formatToParts(now).map((part) => [part.type, part.value]),
  );
  return `${parts.weekday}, ${parts.day} ${parts.month}`;
}
