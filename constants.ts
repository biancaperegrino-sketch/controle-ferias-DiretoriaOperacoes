
import { Holiday, HolidayType, Collaborator, RequestType, VacationRecord } from './types';

export const INITIAL_HOLIDAYS: Holiday[] = [
  { id: '1', name: 'Confraternização Universal', date: '2024-01-01', type: HolidayType.NACIONAL },
  { id: '2', name: 'Tiradentes', date: '2024-04-21', type: HolidayType.NACIONAL },
  { id: '3', name: 'Dia do Trabalho', date: '2024-05-01', type: HolidayType.NACIONAL },
  { id: '4', name: 'Independência do Brasil', date: '2024-09-07', type: HolidayType.NACIONAL },
  { id: '5', name: 'Nossa Senhora Aparecida', date: '2024-10-12', type: HolidayType.NACIONAL },
  { id: '6', name: 'Finados', date: '2024-11-02', type: HolidayType.NACIONAL },
  { id: '7', name: 'Proclamação da República', date: '2024-11-15', type: HolidayType.NACIONAL },
  { id: '8', name: 'Natal', date: '2024-12-25', type: HolidayType.NACIONAL },
  { id: '9', name: 'Revolução Constitucionalista', date: '2024-07-09', type: HolidayType.ESTADUAL, state: 'SP' },
];

export const INITIAL_COLLABORATORS: Collaborator[] = [
  { id: 'c1', name: 'Alice Silva', role: 'Desenvolvedora Senior', unit: 'SEDE', state: 'SP' },
  { id: 'c2', name: 'Bruno Santos', role: 'Gerente de RH', unit: 'SEDE', state: 'RS' },
];

export const BRAZILIAN_STATES = [
  'RJ', 'SP', 'DF'
];

export const HOLIDAYS_2027: Holiday[] = [
  // Feriados Nacionais 2027
  { id: '2027-nac-01-01', name: 'Confraternização Universal', date: '2027-01-01', type: HolidayType.NACIONAL },
  { id: '2027-nac-03-26', name: 'Paixão de Cristo (Sexta-feira Santa)', date: '2027-03-26', type: HolidayType.NACIONAL },
  { id: '2027-nac-04-21', name: 'Tiradentes / Fundação de Brasília', date: '2027-04-21', type: HolidayType.NACIONAL },
  { id: '2027-nac-05-01', name: 'Dia do Trabalho', date: '2027-05-01', type: HolidayType.NACIONAL },
  { id: '2027-nac-09-07', name: 'Independência do Brasil', date: '2027-09-07', type: HolidayType.NACIONAL },
  { id: '2027-nac-10-12', name: 'Nossa Senhora Aparecida', date: '2027-10-12', type: HolidayType.NACIONAL },
  { id: '2027-nac-11-02', name: 'Finados', date: '2027-11-02', type: HolidayType.NACIONAL },
  { id: '2027-nac-11-15', name: 'Proclamação da República', date: '2027-11-15', type: HolidayType.NACIONAL },
  { id: '2027-nac-11-20', name: 'Dia Nacional de Zumbi e da Consciência Negra', date: '2027-11-20', type: HolidayType.NACIONAL },
  { id: '2027-nac-12-25', name: 'Natal', date: '2027-12-25', type: HolidayType.NACIONAL },
  // Feriados Estaduais / Distritais 2027 (RJ, SP, DF)
  { id: '2027-est-rj-02-09', name: 'Carnaval (Terça-feira)', date: '2027-02-09', type: HolidayType.ESTADUAL, state: 'RJ' },
  { id: '2027-est-rj-04-23', name: 'Dia de São Jorge', date: '2027-04-23', type: HolidayType.ESTADUAL, state: 'RJ' },
  { id: '2027-est-sp-07-09', name: 'Revolução Constitucionalista de 1932', date: '2027-07-09', type: HolidayType.ESTADUAL, state: 'SP' },
  { id: '2027-est-df-11-30', name: 'Dia do Evangélico', date: '2027-11-30', type: HolidayType.ESTADUAL, state: 'DF' },
];

export const HOLIDAYS_2027: Holiday[] = [
  // Feriados Nacionais 2027
  { id: '2027-nac-01-01', name: 'Confraternização Universal', date: '2027-01-01', type: HolidayType.NACIONAL },
  { id: '2027-nac-03-26', name: 'Paixão de Cristo (Sexta-feira Santa)', date: '2027-03-26', type: HolidayType.NACIONAL },
  { id: '2027-nac-04-21', name: 'Tiradentes / Fundação de Brasília', date: '2027-04-21', type: HolidayType.NACIONAL },
  { id: '2027-nac-05-01', name: 'Dia do Trabalho', date: '2027-05-01', type: HolidayType.NACIONAL },
  { id: '2027-nac-09-07', name: 'Independência do Brasil', date: '2027-09-07', type: HolidayType.NACIONAL },
  { id: '2027-nac-10-12', name: 'Nossa Senhora Aparecida', date: '2027-10-12', type: HolidayType.NACIONAL },
  { id: '2027-nac-11-02', name: 'Finados', date: '2027-11-02', type: HolidayType.NACIONAL },
  { id: '2027-nac-11-15', name: 'Proclamação da República', date: '2027-11-15', type: HolidayType.NACIONAL },
  { id: '2027-nac-11-20', name: 'Dia Nacional de Zumbi e da Consciência Negra', date: '2027-11-20', type: HolidayType.NACIONAL },
  { id: '2027-nac-12-25', name: 'Natal', date: '2027-12-25', type: HolidayType.NACIONAL },
  // Feriados Estaduais / Distritais 2027 (RJ, SP, DF)
  { id: '2027-est-rj-02-09', name: 'Carnaval (Terça-feira)', date: '2027-02-09', type: HolidayType.ESTADUAL, state: 'RJ' },
  { id: '2027-est-rj-04-23', name: 'Dia de São Jorge', date: '2027-04-23', type: HolidayType.ESTADUAL, state: 'RJ' },
  { id: '2027-est-sp-07-09', name: 'Revolução Constitucionalista de 1932', date: '2027-07-09', type: HolidayType.ESTADUAL, state: 'SP' },
  { id: '2027-est-df-11-30', name: 'Dia do Evangélico', date: '2027-11-30', type: HolidayType.ESTADUAL, state: 'DF' },
];

export const INITIAL_RECORDS: VacationRecord[] = [
  {
    id: 'r1',
    collaboratorId: 'c1',
    type: RequestType.SALDO_INICIAL,
    startDate: '2024-01-01',
    endDate: '2024-01-01',
    calendarDays: 1,
    businessDays: 30, // Manual override for initial balance
    holidaysCount: 0,
    unit: 'SEDE',
    state: 'SP'
  }
];
