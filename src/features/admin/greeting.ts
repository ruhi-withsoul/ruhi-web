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
