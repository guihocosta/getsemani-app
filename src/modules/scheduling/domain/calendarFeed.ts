import type { AllocationStatus } from "@prisma/client";

export type CalendarFeedItem = {
  allocationId: string;
  date: Date;
  durationMin: number;
  ministry: string;
  role: string;
  status: AllocationStatus;
};

const MAX_LINE_BYTES = 75;

function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

// Dobra em 75 bytes (RFC 5545 3.1) andando por caractere, para nao partir um
// acento ou emoji. A continuacao comeca com espaco, que conta no limite.
function fold(line: string): string {
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    if (bytes + size > MAX_LINE_BYTES) {
      parts.push(current);
      current = " ";
      bytes = 1;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n");
}

function utcStamp(d: Date): string {
  return d.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

// Texto iCalendar das escalas de uma pessoa. O UID vem da alocacao, nunca da
// data: Occurrence.date muda (AD-013), e o evento precisa ser atualizado, nao duplicado.
export function buildCalendarFeed(params: {
  items: CalendarFeedItem[];
  address?: string;
  now: Date;
}): string {
  const address = params.address?.trim();

  const events = params.items.flatMap((item) => {
    const pending = item.status === "PENDING";
    const end = new Date(item.date.getTime() + item.durationMin * 60_000);
    return [
      "BEGIN:VEVENT",
      `UID:${item.allocationId}@getsemani-app`,
      `DTSTAMP:${utcStamp(params.now)}`,
      `DTSTART:${utcStamp(item.date)}`,
      `DTEND:${utcStamp(end)}`,
      `SUMMARY:${escapeText(`${item.ministry} · ${item.role}${pending ? " (a confirmar)" : ""}`)}`,
      `STATUS:${pending ? "TENTATIVE" : "CONFIRMED"}`,
      ...(address ? [`LOCATION:${escapeText(address)}`] : []),
      "END:VEVENT",
    ];
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Getsemani//Escalas//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Escalas Getsêmani",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
    ...events,
    "END:VCALENDAR",
  ]
    .map((line) => `${fold(line)}\r\n`)
    .join("");
}
