import ExcelJS from 'exceljs';
import { Collaborator, VacationRecord, RequestType } from '../types';
import { getAdjustedBusinessDays } from './dateUtils';

export interface GeneralBoardExportOptions {
  collaborators: Collaborator[];
  records: VacationRecord[];
  filters: {
    search?: string;
    unit?: string;
    state?: string;
  };
  userName?: string;
  logoUrl?: string;
}

const FGV_NAVY = '003B71';
const FGV_BLUE = '0055A4';
const FGV_ACCENT = '0072CE';
const FGV_SUBTITLE = 'BDD7EE';
const FGV_LIGHT_BG = 'EBF3FA';
const FGV_TOTAL_BG = 'D9E6F2';
const ZEBRA_BG = 'F7FAFD';
const WHITE = 'FFFFFF';
const BORDER_GRAY = 'CBD5E1';
const TEXT_DARK = '1E293B';
const TEXT_MUTED = '475569';

const SUCCESS_TEXT = '047857';
const SUCCESS_BG = 'ECFDF5';
const DANGER_TEXT = 'B91C1C';
const DANGER_BG = 'FEF2F2';
const WARN_TEXT = 'B45309';
const WARN_BG = 'FFFBEB';
const NEUTRAL_BG = 'F1F5F9';

const getRequestTypeLabel = (type: RequestType): string => {
  switch (type) {
    case RequestType.SALDO_INICIAL:
      return 'SALDO INICIAL';
    case RequestType.AGENDADAS:
      return 'FÉRIAS AGENDADAS RH';
    case RequestType.COMPENSACAO:
      return 'COMPENSAÇÃO';
    case RequestType.DESCONTO:
      return 'DESCONTO DE FÉRIAS';
    default:
      return String(type).toUpperCase();
  }
};

const parseIsoDate = (dateStr?: string): Date | string => {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return dateStr;
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
};

const loadLogoAsPngBase64 = (logoUrl?: string): Promise<string | null> => {
  if (!logoUrl || logoUrl.includes('picsum.photos')) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 2500);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        const targetH = 120;
        const ratio = img.width && img.height ? img.width / img.height : 1;
        canvas.height = targetH;
        canvas.width = Math.max(120, Math.round(targetH * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };

    img.src = logoUrl;
  });
};

const applyBanner = (
  workbook: ExcelJS.Workbook,
  worksheet: ExcelJS.Worksheet,
  lastColLetter: string,
  subtitle: string,
  metaLine: string,
  logoId: number | null
) => {
  const startBannerCol = logoId !== null ? 'B' : 'A';

  if (logoId !== null) {
    worksheet.mergeCells('A1:A3');
    const logoCell = worksheet.getCell('A1');
    logoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WHITE } };
    logoCell.border = {
      top: { style: 'medium', color: { argb: FGV_NAVY } },
      left: { style: 'medium', color: { argb: FGV_NAVY } },
      bottom: { style: 'medium', color: { argb: FGV_NAVY } },
      right: { style: 'thin', color: { argb: FGV_ACCENT } }
    };
    worksheet.addImage(logoId, {
      tl: { col: 0.15, row: 0.25 },
      ext: { width: 105, height: 54 }
    });
  }

  worksheet.mergeCells(`${startBannerCol}1:${lastColLetter}1`);
  worksheet.mergeCells(`${startBannerCol}2:${lastColLetter}2`);
  worksheet.mergeCells(`${startBannerCol}3:${lastColLetter}3`);

  const titleCell = worksheet.getCell(`${startBannerCol}1`);
  titleCell.value = 'FGV  |  CONTROLE DE SALDO DE FÉRIAS';
  titleCell.font = { name: 'Calibri', bold: true, size: 15, color: { argb: WHITE } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_NAVY } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  const subCell = worksheet.getCell(`${startBannerCol}2`);
  subCell.value = subtitle;
  subCell.font = { name: 'Calibri', bold: true, size: 11, color: { argb: FGV_SUBTITLE } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_NAVY } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  const metaCell = worksheet.getCell(`${startBannerCol}3`);
  metaCell.value = metaLine;
  metaCell.font = { name: 'Calibri', italic: true, size: 9, color: { argb: 'E2E8F0' } };
  metaCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_BLUE } };
  metaCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  worksheet.getRow(1).height = 24;
  worksheet.getRow(2).height = 20;
  worksheet.getRow(3).height = 18;
  worksheet.getRow(4).height = 8;
};

export async function exportGeneralBoardToFgvExcel({
  collaborators,
  records,
  filters,
  userName,
  logoUrl
}: GeneralBoardExportOptions): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = userName || 'Sistema Saldo de Férias FGV';
  workbook.created = new Date();
  workbook.company = 'FGV';

  const logoBase64 = await loadLogoAsPngBase64(logoUrl);
  const logoId = logoBase64
    ? workbook.addImage({ base64: logoBase64, extension: 'png' })
    : null;

  const searchTerm = (filters.search || '').trim().toLowerCase();
  const unitFilter = filters.unit || '';
  const stateFilter = filters.state || '';

  const filterParts: string[] = [];
  if (unitFilter) filterParts.push(`Unidade: ${unitFilter}`);
  if (stateFilter) filterParts.push(`Estado: ${stateFilter}`);
  if (searchTerm) filterParts.push(`Busca: "${filters.search?.trim()}"`);
  const filterDescription = filterParts.length > 0 ? filterParts.join(' | ') : 'Todos os colaboradores e lançamentos';

  const generatedAt = new Date().toLocaleString('pt-BR');
  const metaLine = `Gerado em ${generatedAt}${userName ? `  •  Por: ${userName}` : ''}  •  Escopo: ${filterDescription}`;

  // Filter collaborators for Tab 1
  const filteredCollaborators = collaborators
    .filter((collab) => {
      const matchesSearch = !searchTerm || collab.name.toLowerCase().includes(searchTerm);
      const matchesUnit = !unitFilter || collab.unit === unitFilter;
      const matchesState = !stateFilter || collab.state === stateFilter;
      return matchesSearch && matchesUnit && matchesState;
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  // Build collaborator summaries
  const summaryRows = filteredCollaborators.map((collab) => {
    const collabRecords = records.filter((r) => r.collaboratorId === collab.id);

    const initial = collabRecords
      .filter((r) => r.type === RequestType.SALDO_INICIAL)
      .reduce((sum, r) => sum + getAdjustedBusinessDays(r.type, r.businessDays, r.calendarDays), 0);

    const scheduled = collabRecords
      .filter((r) => r.type === RequestType.AGENDADAS)
      .reduce((sum, r) => sum + Math.abs(getAdjustedBusinessDays(r.type, r.businessDays, r.calendarDays)), 0);

    const compensation = collabRecords
      .filter((r) => r.type === RequestType.COMPENSACAO)
      .reduce((sum, r) => sum + Math.abs(getAdjustedBusinessDays(r.type, r.businessDays, r.calendarDays)), 0);

    const discounts = collabRecords
      .filter((r) => r.type === RequestType.DESCONTO)
      .reduce((sum, r) => sum + Math.abs(getAdjustedBusinessDays(r.type, r.businessDays, r.calendarDays)), 0);

    const balance = initial + scheduled + compensation - discounts;

    return {
      collab,
      initial,
      scheduled,
      compensation,
      discounts,
      balance,
      recordsCount: collabRecords.length
    };
  });

  // =========================================================================
  // ABA 1: RESUMO POR COLABORADOR
  // =========================================================================
  const wsSummary = workbook.addWorksheet('Resumo por Colaborador', {
    views: [{ showGridLines: true, state: 'frozen', ySplit: 7 }],
    pageSetup: {
      orientation: 'landscape',
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0
    }
  });

  wsSummary.columns = [
    { width: 36 }, // A: Colaborador
    { width: 26 }, // B: Função / Cargo
    { width: 15 }, // C: Unidade
    { width: 10 }, // D: Estado
    { width: 15 }, // E: Saldo Inicial
    { width: 20 }, // F: Férias Agendadas RH
    { width: 16 }, // G: Compensação
    { width: 15 }, // H: Descontos
    { width: 18 }, // I: Saldo Disponível
    { width: 17 }, // J: Qtd. Lançamentos
    { width: 21 }  // K: Situação do Saldo
  ];

  applyBanner(
    workbook,
    wsSummary,
    'K',
    'QUADRO GERAL  •  RESUMO DE SALDO POR COLABORADOR',
    metaLine,
    logoId
  );

  // KPI Highlight Strip (Row 5)
  const totalCollabs = summaryRows.length;
  const totalInitial = summaryRows.reduce((acc, r) => acc + r.initial, 0);
  const totalScheduled = summaryRows.reduce((acc, r) => acc + r.scheduled, 0);
  const totalCompensation = summaryRows.reduce((acc, r) => acc + r.compensation, 0);
  const totalDiscounts = summaryRows.reduce((acc, r) => acc + r.discounts, 0);
  const totalBalance = summaryRows.reduce((acc, r) => acc + r.balance, 0);

  const kpiRow = wsSummary.getRow(5);
  kpiRow.height = 24;
  wsSummary.mergeCells('A5:D5');
  kpiRow.getCell('A').value = `COLABORADORES LISTADOS: ${totalCollabs}`;
  kpiRow.getCell('E').value = `INICIAL: ${totalInitial}d`;
  kpiRow.getCell('F').value = `AGENDADAS RH: ${totalScheduled}d`;
  kpiRow.getCell('G').value = `COMPENS.: ${totalCompensation}d`;
  kpiRow.getCell('H').value = `DESCONTOS: ${totalDiscounts}d`;
  wsSummary.mergeCells('I5:K5');
  kpiRow.getCell('I').value = `SALDO LÍQUIDO CONSOLIDADO: ${totalBalance} DIAS ÚTEIS`;

  for (let col = 1; col <= 11; col++) {
    const cell = kpiRow.getCell(col);
    cell.font = {
      name: 'Calibri',
      bold: true,
      size: 10,
      color: { argb: col >= 9 ? WHITE : FGV_NAVY }
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: col >= 9 ? FGV_BLUE : FGV_LIGHT_BG }
    };
    cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'left' : 'center', indent: col === 1 ? 1 : 0 };
    cell.border = {
      top: { style: 'thin', color: { argb: FGV_ACCENT } },
      bottom: { style: 'thin', color: { argb: FGV_ACCENT } },
      left: { style: 'thin', color: { argb: BORDER_GRAY } },
      right: { style: 'thin', color: { argb: BORDER_GRAY } }
    };
  }
  wsSummary.getRow(6).height = 8;

  // Table Header (Row 7)
  const summaryHeaders = [
    'Colaborador',
    'Função / Cargo',
    'Unidade',
    'Estado',
    'Saldo Inicial',
    'Férias Agendadas RH',
    'Compensação',
    'Descontos',
    'Saldo Disponível',
    'Qtd. Lançamentos',
    'Situação do Saldo'
  ];

  const summaryHeaderRow = wsSummary.getRow(7);
  summaryHeaderRow.height = 28;
  summaryHeaderRow.values = summaryHeaders;
  summaryHeaderRow.eachCell((cell, colNumber) => {
    cell.font = { name: 'Calibri', bold: true, size: 10, color: { argb: WHITE } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_NAVY } };
    cell.alignment = {
      vertical: 'middle',
      horizontal: colNumber <= 2 ? 'left' : colNumber >= 5 && colNumber <= 9 ? 'right' : 'center',
      wrapText: true
    };
    cell.border = {
      top: { style: 'thin', color: { argb: FGV_NAVY } },
      bottom: { style: 'medium', color: { argb: FGV_ACCENT } },
      left: { style: 'thin', color: { argb: FGV_BLUE } },
      right: { style: 'thin', color: { argb: FGV_BLUE } }
    };
  });
  wsSummary.autoFilter = { from: 'A7', to: 'K7' };

  // Data rows
  const firstSummaryDataRow = 8;
  summaryRows.forEach((item, idx) => {
    const rowNum = firstSummaryDataRow + idx;
    const isEven = idx % 2 === 1;
    const rowBg = isEven ? ZEBRA_BG : WHITE;

    const statusLabel =
      item.balance < 0
        ? 'SALDO NEGATIVO'
        : item.balance > 30
        ? 'ACÚMULO (> 30D)'
        : item.balance === 0
        ? 'ZERADO'
        : 'REGULAR';

    const row = wsSummary.getRow(rowNum);
    row.height = 22;
    row.values = [
      item.collab.name,
      item.collab.role || '-',
      item.collab.unit || '-',
      item.collab.state || '-',
      item.initial,
      item.scheduled,
      item.compensation,
      item.discounts,
      { formula: `E${rowNum}+F${rowNum}+G${rowNum}-H${rowNum}`, result: item.balance },
      item.recordsCount,
      statusLabel
    ];

    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, color: { argb: TEXT_DARK } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
      cell.border = {
        top: { style: 'thin', color: { argb: BORDER_GRAY } },
        bottom: { style: 'thin', color: { argb: BORDER_GRAY } },
        left: { style: 'thin', color: { argb: BORDER_GRAY } },
        right: { style: 'thin', color: { argb: BORDER_GRAY } }
      };

      if (colNumber === 1) {
        cell.font = { name: 'Calibri', bold: true, size: 10, color: { argb: FGV_NAVY } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else if (colNumber === 2) {
        cell.font = { name: 'Calibri', size: 9.5, color: { argb: TEXT_MUTED } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else if (colNumber === 3 || colNumber === 4) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber >= 5 && colNumber <= 9) {
        cell.numFmt = '#,##0';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
        if (colNumber === 8 && item.discounts > 0) {
          cell.font = { name: 'Calibri', bold: true, size: 10, color: { argb: DANGER_TEXT } };
        }
        if (colNumber === 9) {
          const balColor =
            item.balance < 0 ? DANGER_TEXT : item.balance > 30 ? WARN_TEXT : item.balance > 0 ? SUCCESS_TEXT : TEXT_MUTED;
          cell.font = { name: 'Calibri', bold: true, size: 10.5, color: { argb: balColor } };
        }
      } else if (colNumber === 10) {
        cell.numFmt = '#,##0';
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber === 11) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        if (item.balance < 0) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: DANGER_BG } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: DANGER_TEXT } };
        } else if (item.balance > 30) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WARN_BG } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: WARN_TEXT } };
        } else if (item.balance === 0) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NEUTRAL_BG } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: TEXT_MUTED } };
        } else {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUCCESS_BG } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: SUCCESS_TEXT } };
        }
      }
    });
  });

  // Totals row for Tab 1
  const lastSummaryDataRow = firstSummaryDataRow + summaryRows.length - 1;
  const summaryTotalRowNum = firstSummaryDataRow + summaryRows.length;
  const summaryTotalRow = wsSummary.getRow(summaryTotalRowNum);
  summaryTotalRow.height = 26;
  wsSummary.mergeCells(`A${summaryTotalRowNum}:D${summaryTotalRowNum}`);
  summaryTotalRow.getCell('A').value = 'TOTAL GERAL CONSOLIDADO';

  if (summaryRows.length > 0) {
    summaryTotalRow.getCell('E').value = { formula: `SUM(E${firstSummaryDataRow}:E${lastSummaryDataRow})`, result: totalInitial };
    summaryTotalRow.getCell('F').value = { formula: `SUM(F${firstSummaryDataRow}:F${lastSummaryDataRow})`, result: totalScheduled };
    summaryTotalRow.getCell('G').value = { formula: `SUM(G${firstSummaryDataRow}:G${lastSummaryDataRow})`, result: totalCompensation };
    summaryTotalRow.getCell('H').value = { formula: `SUM(H${firstSummaryDataRow}:H${lastSummaryDataRow})`, result: totalDiscounts };
    summaryTotalRow.getCell('I').value = { formula: `SUM(I${firstSummaryDataRow}:I${lastSummaryDataRow})`, result: totalBalance };
    summaryTotalRow.getCell('J').value = {
      formula: `SUM(J${firstSummaryDataRow}:J${lastSummaryDataRow})`,
      result: summaryRows.reduce((a, b) => a + b.recordsCount, 0)
    };
  } else {
    summaryTotalRow.getCell('E').value = 0;
    summaryTotalRow.getCell('F').value = 0;
    summaryTotalRow.getCell('G').value = 0;
    summaryTotalRow.getCell('H').value = 0;
    summaryTotalRow.getCell('I').value = 0;
    summaryTotalRow.getCell('J').value = 0;
  }
  summaryTotalRow.getCell('K').value = `${totalCollabs} COLABORADORES`;

  for (let col = 1; col <= 11; col++) {
    const cell = summaryTotalRow.getCell(col);
    cell.font = { name: 'Calibri', bold: true, size: 10.5, color: { argb: FGV_NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_TOTAL_BG } };
    cell.border = {
      top: { style: 'medium', color: { argb: FGV_NAVY } },
      bottom: { style: 'double', color: { argb: FGV_NAVY } },
      left: { style: 'thin', color: { argb: BORDER_GRAY } },
      right: { style: 'thin', color: { argb: BORDER_GRAY } }
    };
    if (col === 1) {
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    } else if (col >= 5 && col <= 9) {
      cell.numFmt = '#,##0';
      cell.alignment = { vertical: 'middle', horizontal: 'right' };
    } else if (col === 10) {
      cell.numFmt = '#,##0';
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    } else {
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    }
  }

  // =========================================================================
  // ABA 2: TODOS OS LANÇAMENTOS
  // =========================================================================
  const wsRecords = workbook.addWorksheet('Todos os Lançamentos', {
    views: [{ showGridLines: true, state: 'frozen', ySplit: 5 }],
    pageSetup: {
      orientation: 'landscape',
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0
    }
  });

  wsRecords.columns = [
    { width: 34 }, // A: Colaborador
    { width: 24 }, // B: Função / Cargo
    { width: 14 }, // C: Unidade
    { width: 10 }, // D: Estado
    { width: 24 }, // E: Tipo de Solicitação
    { width: 15 }, // F: Data de Início
    { width: 15 }, // G: Data de Fim
    { width: 14 }, // H: Dias Corridos
    { width: 14 }, // I: Dias Úteis
    { width: 12 }, // J: Feriados
    { width: 40 }, // K: Observação
    { width: 24 }, // L: Anexo
    { width: 28 }  // M: Registrado por
  ];

  applyBanner(
    workbook,
    wsRecords,
    'M',
    'QUADRO GERAL  •  HISTÓRICO COMPLETO DE LANÇAMENTOS',
    metaLine,
    logoId
  );

  const recordsHeaders = [
    'Colaborador',
    'Função / Cargo',
    'Unidade',
    'Estado',
    'Tipo de Solicitação',
    'Data de Início',
    'Data de Fim',
    'Dias Corridos',
    'Dias Úteis',
    'Feriados',
    'Observação',
    'Documento Anexo',
    'Registrado por'
  ];

  const recordsHeaderRow = wsRecords.getRow(5);
  recordsHeaderRow.height = 28;
  recordsHeaderRow.values = recordsHeaders;
  recordsHeaderRow.eachCell((cell, colNumber) => {
    cell.font = { name: 'Calibri', bold: true, size: 10, color: { argb: WHITE } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_NAVY } };
    cell.alignment = {
      vertical: 'middle',
      horizontal: colNumber <= 2 || colNumber >= 11 ? 'left' : colNumber >= 8 && colNumber <= 10 ? 'right' : 'center',
      wrapText: true
    };
    cell.border = {
      top: { style: 'thin', color: { argb: FGV_NAVY } },
      bottom: { style: 'medium', color: { argb: FGV_ACCENT } },
      left: { style: 'thin', color: { argb: FGV_BLUE } },
      right: { style: 'thin', color: { argb: FGV_BLUE } }
    };
  });
  wsRecords.autoFilter = { from: 'A5', to: 'M5' };

  const filteredRecords = records
    .map((record) => {
      const collab = collaborators.find((c) => c.id === record.collaboratorId);
      return {
        record,
        collabName: collab?.name || 'N/A',
        collabRole: collab?.role || '-',
        collabUnit: collab?.unit || record.unit || '-',
        collabState: collab?.state || record.state || '-'
      };
    })
    .filter((item) => {
      const matchesSearch = !searchTerm || item.collabName.toLowerCase().includes(searchTerm);
      const matchesUnit = !unitFilter || item.collabUnit === unitFilter;
      const matchesState = !stateFilter || item.collabState === stateFilter;
      return matchesSearch && matchesUnit && matchesState;
    })
    .sort((a, b) => {
      if (a.record.type === RequestType.SALDO_INICIAL && b.record.type !== RequestType.SALDO_INICIAL) return 1;
      if (b.record.type === RequestType.SALDO_INICIAL && a.record.type !== RequestType.SALDO_INICIAL) return -1;

      const timeA = a.record.timestampCriacao ? new Date(a.record.timestampCriacao).getTime() : 0;
      const timeB = b.record.timestampCriacao ? new Date(b.record.timestampCriacao).getTime() : 0;
      if (timeB !== timeA) return timeB - timeA;

      return new Date(b.record.startDate).getTime() - new Date(a.record.startDate).getTime();
    });

  const firstRecordsDataRow = 6;
  filteredRecords.forEach(({ record, collabName, collabRole, collabUnit, collabState }, idx) => {
    const rowNum = firstRecordsDataRow + idx;
    const isEven = idx % 2 === 1;
    const rowBg = isEven ? ZEBRA_BG : WHITE;
    const adjustedBusinessDays = getAdjustedBusinessDays(record.type, record.businessDays, record.calendarDays);

    const registeredBy = record.usuarioCriacao
      ? record.timestampCriacao
        ? `${record.usuarioCriacao} (${new Date(record.timestampCriacao).toLocaleDateString('pt-BR')})`
        : record.usuarioCriacao
      : '-';

    const row = wsRecords.getRow(rowNum);
    row.height = 22;
    row.values = [
      collabName,
      collabRole,
      collabUnit,
      collabState,
      getRequestTypeLabel(record.type),
      parseIsoDate(record.startDate),
      parseIsoDate(record.endDate),
      record.calendarDays || 0,
      adjustedBusinessDays || 0,
      record.holidaysCount || 0,
      record.observation || '-',
      record.attachmentName || '-',
      registeredBy
    ];

    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, color: { argb: TEXT_DARK } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
      cell.border = {
        top: { style: 'thin', color: { argb: BORDER_GRAY } },
        bottom: { style: 'thin', color: { argb: BORDER_GRAY } },
        left: { style: 'thin', color: { argb: BORDER_GRAY } },
        right: { style: 'thin', color: { argb: BORDER_GRAY } }
      };

      if (colNumber === 1) {
        cell.font = { name: 'Calibri', bold: true, size: 10, color: { argb: FGV_NAVY } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else if (colNumber === 2) {
        cell.font = { name: 'Calibri', size: 9.5, color: { argb: TEXT_MUTED } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else if (colNumber === 3 || colNumber === 4) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else if (colNumber === 5) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        if (record.type === RequestType.DESCONTO) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: DANGER_BG } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: DANGER_TEXT } };
        } else if (record.type === RequestType.SALDO_INICIAL) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_LIGHT_BG } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: FGV_NAVY } };
        } else if (record.type === RequestType.AGENDADAS) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'EEF2FF' } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: '3730A3' } };
        } else if (record.type === RequestType.COMPENSACAO) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F5F3FF' } };
          cell.font = { name: 'Calibri', bold: true, size: 9, color: { argb: '5B21B6' } };
        }
      } else if (colNumber === 6 || colNumber === 7) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        if (cell.value instanceof Date) {
          cell.numFmt = 'dd/mm/yyyy';
        }
      } else if (colNumber >= 8 && colNumber <= 10) {
        cell.numFmt = '#,##0';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
        if (colNumber === 9) {
          cell.font = {
            name: 'Calibri',
            bold: true,
            size: 10,
            color: { argb: record.type === RequestType.DESCONTO ? DANGER_TEXT : FGV_NAVY }
          };
        }
      } else if (colNumber === 11) {
        cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        cell.font = { name: 'Calibri', size: 9.5, color: { argb: TEXT_MUTED } };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
        cell.font = { name: 'Calibri', size: 9.5, color: { argb: TEXT_MUTED } };
      }
    });
  });

  // Footer summary row for Tab 2
  const lastRecordsDataRow = firstRecordsDataRow + filteredRecords.length - 1;
  const recordsTotalRowNum = firstRecordsDataRow + filteredRecords.length;
  const recordsTotalRow = wsRecords.getRow(recordsTotalRowNum);
  recordsTotalRow.height = 26;
  wsRecords.mergeCells(`A${recordsTotalRowNum}:G${recordsTotalRowNum}`);
  recordsTotalRow.getCell('A').value = `TOTAL DE LANÇAMENTOS REGISTRADOS: ${filteredRecords.length}`;

  if (filteredRecords.length > 0) {
    recordsTotalRow.getCell('H').value = {
      formula: `SUM(H${firstRecordsDataRow}:H${lastRecordsDataRow})`,
      result: filteredRecords.reduce((s, r) => s + (r.record.calendarDays || 0), 0)
    };
    recordsTotalRow.getCell('I').value = '-';
    recordsTotalRow.getCell('J').value = {
      formula: `SUM(J${firstRecordsDataRow}:J${lastRecordsDataRow})`,
      result: filteredRecords.reduce((s, r) => s + (r.record.holidaysCount || 0), 0)
    };
  } else {
    recordsTotalRow.getCell('H').value = 0;
    recordsTotalRow.getCell('I').value = '-';
    recordsTotalRow.getCell('J').value = 0;
  }
  wsRecords.mergeCells(`K${recordsTotalRowNum}:M${recordsTotalRowNum}`);
  recordsTotalRow.getCell('K').value = 'Consulte a aba "Resumo por Colaborador" para o saldo líquido consolidado.';

  for (let col = 1; col <= 13; col++) {
    const cell = recordsTotalRow.getCell(col);
    cell.font = { name: 'Calibri', bold: true, size: 10, color: { argb: FGV_NAVY } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: FGV_TOTAL_BG } };
    cell.border = {
      top: { style: 'medium', color: { argb: FGV_NAVY } },
      bottom: { style: 'double', color: { argb: FGV_NAVY } },
      left: { style: 'thin', color: { argb: BORDER_GRAY } },
      right: { style: 'thin', color: { argb: BORDER_GRAY } }
    };
    if (col === 1 || col >= 11) {
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: col === 1 ? 1 : 0 };
      if (col >= 11) {
        cell.font = { name: 'Calibri', italic: true, size: 9.5, color: { argb: TEXT_MUTED } };
      }
    } else if (col === 8 || col === 10) {
      cell.numFmt = '#,##0';
      cell.alignment = { vertical: 'middle', horizontal: 'right' };
    } else {
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    }
  }

  // Generate and download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  anchor.href = url;
  anchor.download = `FGV_Controle_Saldo_Ferias_${dateStr}.xlsx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(url);
}
