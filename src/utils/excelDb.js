import * as XLSX from 'xlsx';

export function buildWorkbook(state) {
  const wb = XLSX.utils.book_new();

  const babiesSheet = XLSX.utils.json_to_sheet(state.babies || []);
  const activitiesSheet = XLSX.utils.json_to_sheet(state.activities || []);
  const growthSheet = XLSX.utils.json_to_sheet(state.growth || []);
  const remindersSheet = XLSX.utils.json_to_sheet(state.reminders || []);

  XLSX.utils.book_append_sheet(wb, babiesSheet, 'HoSoBe');
  XLSX.utils.book_append_sheet(wb, activitiesSheet, 'HoatDong');
  XLSX.utils.book_append_sheet(wb, growthSheet, 'TangTruong');
  XLSX.utils.book_append_sheet(wb, remindersSheet, 'NhacNho');

  return wb;
}

export function exportExcelFile(state) {
  const wb = buildWorkbook(state);
  const dateStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `leo-un-sua-database-${dateStr}.xlsx`);
}

export function parseExcelBuffer(buffer) {
  const wb = XLSX.read(buffer, { type: 'array' });
  const toJson = (name) =>
    wb.Sheets[name] ? XLSX.utils.sheet_to_json(wb.Sheets[name]) : [];

  const babies = toJson('HoSoBe');
  const activities = toJson('HoatDong');
  const growth = toJson('TangTruong');
  const reminders = toJson('NhacNho');

  if (!babies.length) {
    throw new Error('File Excel không có dữ liệu HoSoBe hợp lệ.');
  }

  return {
    babies,
    activeBabyId: babies[0].id,
    activities,
    growth,
    reminders,
  };
}

export async function pickAndLinkExcelFile(state) {
  if (!window.showSaveFilePicker) {
    throw new Error('Trình duyệt không hỗ trợ ghi trực tiếp file. Vui lòng dùng nút Tải file Excel.');
  }
  const handle = await window.showSaveFilePicker({
    suggestedName: 'leo-un-sua-database.xlsx',
    types: [
      {
        description: 'Excel Database (.xlsx)',
        accept: {
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        },
      },
    ],
  });
  await writeStateToHandle(handle, state);
  return handle;
}

export async function writeStateToHandle(handle, state) {
  const wb = buildWorkbook(state);
  const data = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const writable = await handle.createWritable();
  await writable.write(new Blob([data], { type: 'application/octet-stream' }));
  await writable.close();
}

