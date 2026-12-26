export function generateEventTimeSlots(
  startTime?: string | null,
  endTime?: string | null,
  durationMins?: number | null
): string[] {
  const startStr = startTime || "09:00";
  const endStr = endTime || "17:00";
  const step = Number(durationMins || 15);
  if (step <= 0) return [];

  const [sh, sm] = startStr.split(":").map(Number);
  const [eh, em] = endStr.split(":").map(Number);
  if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return [];

  let current = sh * 60 + sm;
  const end = eh * 60 + em;
  const slots: string[] = [];

  while (current + step <= end && slots.length < 120) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    current += step;
  }

  return slots;
}
