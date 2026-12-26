export function parseCustomSlotsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,;]+/)
        .map((s) => s.trim())
        .filter((s) => /^\d{1,2}:\d{2}$/.test(s))
        .map((s) => {
          const [h, m] = s.split(":");
          return `${h.padStart(2, "0")}:${m.padStart(2, "0")}`;
        })
    )
  ).sort();
}

export function generateEventTimeSlots(
  startTime?: string | null,
  endTime?: string | null,
  durationMins?: number | null,
  customSlots?: string[] | null
): string[] {
  if (customSlots && customSlots.length > 0) {
    return customSlots;
  }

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
