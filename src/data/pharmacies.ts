export type PharmacyStatus = 'open' | 'closed' | 'onDuty';

export type GeoPoint = {
  latitude: number;
  longitude: number;
};

export const weekDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type WeekDay = (typeof weekDays)[number];

export type DayHours = {
  closed: boolean;
  open: string;
  close: string;
};

export type WeeklySchedule = Record<WeekDay, DayHours>;

export type Pharmacy = {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  location: GeoPoint;
  status: PharmacyStatus;
  schedule: WeeklySchedule;
  distanceKm?: number;
};

export function defaultWeeklySchedule(): WeeklySchedule {
  return {
    mon: { closed: false, open: '08:30', close: '19:00' },
    tue: { closed: false, open: '08:30', close: '19:00' },
    wed: { closed: false, open: '08:30', close: '19:00' },
    thu: { closed: false, open: '08:30', close: '19:00' },
    fri: { closed: false, open: '08:30', close: '19:00' },
    sat: { closed: false, open: '08:30', close: '19:00' },
    sun: { closed: true, open: '09:00', close: '13:00' },
  };
}

export function normalizeSchedule(schedule?: Partial<WeeklySchedule> | null): WeeklySchedule {
  const fallback = defaultWeeklySchedule();

  if (!schedule) {
    return fallback;
  }

  return weekDays.reduce<WeeklySchedule>((normalized, day) => {
    const hours = schedule[day];
    normalized[day] = hours && typeof hours.open === 'string' && typeof hours.close === 'string'
      ? { closed: !!hours.closed, open: hours.open, close: hours.close }
      : fallback[day];
    return normalized;
  }, {} as WeeklySchedule);
}

export function weekDayForDate(date: Date): WeekDay {
  return weekDays[(date.getDay() + 6) % 7];
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function isOpenAt(schedule: WeeklySchedule, date: Date): boolean {
  const hours = schedule[weekDayForDate(date)];

  if (hours.closed) {
    return false;
  }

  const now = date.getHours() * 60 + date.getMinutes();
  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);

  if (close <= open) {
    return now >= open || now < close;
  }

  return now >= open && now < close;
}

export function effectiveStatus(pharmacy: Pick<Pharmacy, 'status' | 'schedule'>, now = new Date()): PharmacyStatus {
  if (pharmacy.status === 'onDuty') {
    return 'onDuty';
  }

  return isOpenAt(pharmacy.schedule, now) ? 'open' : 'closed';
}

export function todayHours(schedule: WeeklySchedule, now = new Date()): DayHours {
  return schedule[weekDayForDate(now)];
}

export function distanceKmBetween(from: GeoPoint, to: GeoPoint): number {
  const earthRadiusKm = 6371;
  const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;
  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const demoPharmacies: Pharmacy[] = [
  {
    id: 'demo-1',
    name: 'Pharmacie du Centre',
    address: '12 Avenue Habib Bourguiba',
    city: 'Tunis',
    phone: '+216 71 000 000',
    location: { latitude: 36.8009, longitude: 10.1857 },
    status: 'open',
    schedule: {
      ...defaultWeeklySchedule(),
      sun: { closed: false, open: '09:00', close: '13:00' },
    },
    distanceKm: 0.4,
  },
  {
    id: 'demo-2',
    name: 'Pharmacie El Amen',
    address: '48 Rue de Marseille',
    city: 'Tunis',
    phone: '+216 71 111 111',
    location: { latitude: 36.7931, longitude: 10.1775 },
    status: 'onDuty',
    schedule: defaultWeeklySchedule(),
    distanceKm: 1.1,
  },
  {
    id: 'demo-3',
    name: 'Pharmacie Les Jasmins',
    address: '9 Rue des Jasmins',
    city: 'Ariana',
    phone: '+216 70 222 222',
    location: { latitude: 36.8625, longitude: 10.1956 },
    status: 'closed',
    schedule: {
      ...defaultWeeklySchedule(),
      sat: { closed: false, open: '08:30', close: '13:00' },
      sun: { closed: true, open: '09:00', close: '13:00' },
    },
    distanceKm: 3.8,
  },
];
