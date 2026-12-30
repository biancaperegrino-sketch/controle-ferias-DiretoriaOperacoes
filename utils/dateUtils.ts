import { Holiday } from '../types';

export const isWeekend = (date: Date): boolean => {
  const day = date.getDay();
  return day === 0 || day === 6; // 0 is Sunday, 6 is Saturday
};

const normalizeDateStr = (dateStr?: string): string => {
  if (!dateStr) return '';
  return dateStr.trim().slice(0, 10);
};

const toLocalIsoDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getHolidaysInRange = (
  start: Date,
  end: Date,
  holidays: Holiday[],
  state: string
): Holiday[] => {
  const normalizedState = (state || '').trim().toUpperCase();

  return holidays.filter(holiday => {
    const cleanDate = normalizeDateStr(holiday.date);
    if (!cleanDate) return false;
    const holidayDate = new Date(cleanDate + 'T00:00:00');
    if (isNaN(holidayDate.getTime()) || holidayDate < start || holidayDate > end) return false;

    const normalizedType = (holiday.type || '').trim().toLowerCase();
    const holidayState = (holiday.state || '').trim().toUpperCase();

    // National holidays apply to everyone
    if (normalizedType === 'nacional') return true;

    // State and municipal holidays apply if state matches
    if ((normalizedType === 'estadual' || normalizedType === 'municipal') && holidayState === normalizedState) {
      return true;
    }

    return false;
  });
};

export const calculateVacationMetrics = (
  startDate: string,
  endDate: string,
  state: string,
  holidays: Holiday[]
) => {
  if (!startDate || !endDate) {
    return { calendarDays: 0, businessDays: 0, holidaysCount: 0 };
  }

  const start = new Date(normalizeDateStr(startDate) + 'T00:00:00');
  const end = new Date(normalizeDateStr(endDate) + 'T00:00:00');
  
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
    return { calendarDays: 0, businessDays: 0, holidaysCount: 0 };
  }

  // Calendar days: inclusive
  // Fórmula: dias_corridos = (data_fim - data_inicio) + 1
  const calendarDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // Get holidays in range
  const holidaysInRange = getHolidaysInRange(start, end, holidays, state);
  const holidayDateSet = new Set(holidaysInRange.map(h => normalizeDateStr(h.date)));
  
  // Business days: exclude weekends and holidays
  // Excluir da contagem: sábados, domingos, feriados nacionais, estaduais e municipais do estado do colaborador
  let businessDays = 0;
  const current = new Date(start);
  while (current <= end) {
    const dateStr = toLocalIsoDate(current);
    const isHoliday = holidayDateSet.has(dateStr);
    
    if (!isWeekend(current) && !isHoliday) {
      businessDays++;
    }
    current.setDate(current.getDate() + 1);
  }

  return {
    calendarDays,
    businessDays,
    holidaysCount: holidaysInRange.length
  };
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

export const getAdjustedBusinessDays = (type: string, businessDays: number, calendarDays: number): number => {
  if (type === 'Férias Agendadas no RH') {
    if (calendarDays === 20) return 15;
    if (calendarDays === 30) return 22;
  }
  return businessDays;
};
