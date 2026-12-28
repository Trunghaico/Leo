export const ACTIVITY_TYPES = {
  bottle: {
    id: 'bottle',
    label: 'Bú sữa',
    shortLabel: 'Bú sữa',
    color: '#2596be',
    bgLight: '#e0f2fe',
    hasTimer: false,
    hasAmount: true,
  },
  pump: {
    id: 'pump',
    label: 'Hút sữa',
    shortLabel: 'Hút sữa',
    color: '#7c5dfa',
    bgLight: '#ede9fe',
    hasTimer: true,
    hasSide: true,
    hasAmount: true,
  },
  sleep: {
    id: 'sleep',
    label: 'Ngủ',
    shortLabel: 'Ngủ',
    color: '#6b9a5b',
    bgLight: '#dcfce7',
    hasTimer: true,
  },
  diaper: {
    id: 'diaper',
    label: 'Thay tã',
    shortLabel: 'Thay tã',
    color: '#e5a93c',
    bgLight: '#fef3c7',
    hasTimer: false,
  },
  solid: {
    id: 'solid',
    label: 'Ăn dặm',
    shortLabel: 'Ăn dặm',
    color: '#ea733c',
    bgLight: '#ffedd5',
    hasTimer: false,
  },
  bath: {
    id: 'bath',
    label: 'Tắm',
    shortLabel: 'Tắm',
    color: '#0ea5e9',
    bgLight: '#e0f2fe',
    hasTimer: true,
  },
  medicine: {
    id: 'medicine',
    label: 'Thuốc',
    shortLabel: 'Thuốc',
    color: '#ef4444',
    bgLight: '#fee2e2',
    hasTimer: false,
  },
  temperature: {
    id: 'temperature',
    label: 'Nhiệt độ',
    shortLabel: 'Nhiệt độ',
    color: '#f97316',
    bgLight: '#ffedd5',
    hasTimer: false,
  },
  note: {
    id: 'note',
    label: 'Ghi chú',
    shortLabel: 'Ghi chú',
    color: '#64748b',
    bgLight: '#f1f5f9',
    hasTimer: false,
  },
};

export const ACTIVITY_ORDER = [
  'bottle',
  'pump',
  'sleep',
  'diaper',
  'solid',
  'bath',
  'medicine',
  'temperature',
  'note',
];

const now = Date.now();
const min = 60 * 1000;
const hour = 60 * min;

export const DEFAULT_BABIES = [
  {
    id: 'baby-1',
    name: 'Bé Bông',
    birthDate: new Date(now - 122 * 24 * hour).toISOString().split('T')[0],
    gender: 'girl',
    avatar: '👶',
  },
];

export const DEFAULT_ACTIVITIES = [
  {
    id: 'act-1',
    babyId: 'baby-1',
    type: 'bottle',
    startTime: now - 15 * min,
    endTime: now - 15 * min,
    amount: 100,
    bottleType: 'breastmilk',
    notes: 'Leo bú sữa mẹ',
  },
  {
    id: 'act-2',
    babyId: 'baby-1',
    type: 'diaper',
    startTime: now - 45 * min,
    endTime: now - 45 * min,
    diaperType: 'wet',
    notes: 'Tã ướt nhẹ',
  },
  {
    id: 'act-3',
    babyId: 'baby-1',
    type: 'bottle',
    startTime: now - 2 * hour - 10 * min,
    endTime: now - 2 * hour,
    amount: 120,
    bottleType: 'formula',
    notes: 'Sữa công thức pha 40°C',
  },
  {
    id: 'act-4',
    babyId: 'baby-1',
    type: 'sleep',
    startTime: now - 4 * hour,
    endTime: now - 2 * hour - 30 * min,
    notes: 'Ngủ trưa sâu giấc',
  },
  {
    id: 'act-5',
    babyId: 'baby-1',
    type: 'pump',
    startTime: now - 5 * hour,
    endTime: now - 4 * hour - 40 * min,
    side: 'both',
    amount: 140,
    notes: 'Hút cữ trưa',
  },
  {
    id: 'act-6',
    babyId: 'baby-1',
    type: 'diaper',
    startTime: now - 5 * hour - 30 * min,
    endTime: now - 5 * hour - 30 * min,
    diaperType: 'both',
    notes: '',
  },
  {
    id: 'act-7',
    babyId: 'baby-1',
    type: 'medicine',
    startTime: now - 6 * hour,
    endTime: now - 6 * hour,
    medicineName: 'Vitamin D3',
    dosage: '1 giọt',
    notes: 'Uống buổi sáng',
  },
];

export const DEFAULT_GROWTH = [
  {
    id: 'gr-1',
    babyId: 'baby-1',
    date: new Date(now - 90 * 24 * hour).toISOString().split('T')[0],
    weight: 4.2,
    height: 54.0,
    head: 36.5,
  },
  {
    id: 'gr-2',
    babyId: 'baby-1',
    date: new Date(now - 60 * 24 * hour).toISOString().split('T')[0],
    weight: 5.1,
    height: 57.5,
    head: 38.0,
  },
  {
    id: 'gr-3',
    babyId: 'baby-1',
    date: new Date(now - 30 * 24 * hour).toISOString().split('T')[0],
    weight: 5.9,
    height: 60.5,
    head: 39.5,
  },
  {
    id: 'gr-4',
    babyId: 'baby-1',
    date: new Date(now).toISOString().split('T')[0],
    weight: 6.6,
    height: 63.0,
    head: 40.8,
  },
];

export const DEFAULT_REMINDERS = [
  {
    id: 'rem-1',
    babyId: 'baby-1',
    type: 'bottle',
    title: 'Cữ sữa tiếp theo',
    intervalHours: 3,
    enabled: true,
    time: '14:30',
  },
  {
    id: 'rem-2',
    babyId: 'baby-1',
    type: 'medicine',
    title: 'Uống Vitamin D3',
    intervalHours: 24,
    enabled: true,
    time: '08:00',
  },
];

export function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(ms) {
  if (!ms || ms < 0) return '0p';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}g ${m}p`;
  if (m > 0) return `${m}p ${s}s`;
  return `${s}s`;
}

export function formatTimeAgo(ts) {
  if (!ts) return 'Chưa có';
  const diff = Date.now() - ts;
  if (diff < 60 * 1000) return 'Vừa xong';
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}p trước`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  if (h < 24) return remM > 0 ? `${h}g ${remM}p trước` : `${h}g trước`;
  const d = Math.floor(h / 24);
  return `${d} ngày trước`;
}

export function calculateAge(birthDateStr) {
  if (!birthDateStr) return '';
  const birth = new Date(birthDateStr);
  const today = new Date();
  const diffDays = Math.floor((today - birth) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'Sắp sinh';
  const months = Math.floor(diffDays / 30.4375);
  const days = Math.floor(diffDays % 30.4375);
  const weeks = Math.floor(diffDays / 7);
  return `${months} tháng ${days} ngày (Tuần ${weeks})`;
}

