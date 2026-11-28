import ExcelJS from 'exceljs';
import type { EnquiryRecord } from '../src/types/cms';
import { escapeExcelCell } from '../src/utils/cmsHelpers';

export async function generateEnquiriesExcelBuffer(enquiries: EnquiryRecord[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = '360 Management CMS';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Corporate Enquiries', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  sheet.columns = [
    { header: 'Reference ID', key: 'referenceId', width: 22 },
    { header: 'Submitted Date (UTC)', key: 'submittedAt', width: 22 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Full Name', key: 'fullName', width: 24 },
    { header: 'Company Name', key: 'companyName', width: 26 },
    { header: 'Corporate Email', key: 'corporateEmail', width: 28 },
    { header: 'Phone Number', key: 'phoneNumber', width: 18 },
    { header: 'Requirement', key: 'interestedService', width: 24 },
    { header: 'Message', key: 'message', width: 48 },
    { header: 'Admin Notes', key: 'notes', width: 32 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE51B32' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
  headerRow.height = 28;

  for (const item of enquiries) {
    const formattedDate = item.submittedAtIso
      ? new Date(item.submittedAtIso).toISOString().replace('T', ' ').slice(0, 19)
      : '';

    const row = sheet.addRow({
      referenceId: escapeExcelCell(item.referenceId),
      submittedAt: formattedDate,
      status: escapeExcelCell(item.status.replace('_', ' ').toUpperCase()),
      fullName: escapeExcelCell(item.fullName),
      companyName: escapeExcelCell(item.companyName),
      corporateEmail: escapeExcelCell(item.corporateEmail),
      phoneNumber: escapeExcelCell(item.phoneNumber || '-'),
      interestedService: escapeExcelCell(item.interestedService),
      message: escapeExcelCell(item.message),
      notes: escapeExcelCell(item.notes || ''),
    });

    row.alignment = { vertical: 'top', wrapText: true };
  }

  sheet.autoFilter = {
    from: 'A1',
    to: 'J1',
  };

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
