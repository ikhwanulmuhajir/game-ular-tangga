import { BoardConfig, SnakeOrLadder } from '../types';

export const BOARD_100_CONFIG: BoardConfig = {
  totalTiles: 100,
  columns: 10,
  rows: 10,
  ladders: [
    { start: 4, end: 14, type: 'ladder', description: 'Ekspedisi Krakatau: Naik 10 petak!' },
    { start: 9, end: 31, type: 'ladder', description: 'Dataran Tinggi Dieng: Naik pesat ke petak 31!' },
    { start: 20, end: 38, type: 'ladder', description: 'Pegunungan Bukit Barisan: Melesat ke petak 38!' },
    { start: 28, end: 84, type: 'ladder', description: 'Jalur Ekstrem Puncak Jaya: Melambung tinggi ke petak 84!' },
    { start: 40, end: 59, type: 'ladder', description: 'Penebalan Litosfer: Naik ke petak 59!' },
    { start: 51, end: 67, type: 'ladder', description: 'Lembah Hijau Baliem: Naik ke petak 67!' },
    { start: 63, end: 81, type: 'ladder', description: 'Geopark Ciletuh UNESCO: Naik ke petak 81!' },
    { start: 71, end: 91, type: 'ladder', description: 'Puncak Garis Khatulistiwa: Selangkah menuju garis akhir!' },
  ],
  snakes: [
    { start: 17, end: 7, type: 'snake', description: 'Terjebak Siklon Tropis Samudra: Turun ke petak 7!' },
    { start: 54, end: 34, type: 'snake', description: 'Patahan Sesar Tektonik Aktif: Meluncur turun ke petak 34!' },
    { start: 62, end: 19, type: 'snake', description: 'Aliran Lahar Dingin Merapi: Anjlok jauh ke petak 19!' },
    { start: 64, end: 60, type: 'snake', description: 'Arus Pusaran Palung Laut: Terbawa arus ke petak 60!' },
    { start: 87, end: 24, type: 'snake', description: 'Kekeringan Ekstrem Badai El Nino: Tersapu mundur ke petak 24!' },
    { start: 93, end: 73, type: 'snake', description: 'Tanah Longsor Tebing Terjal: Tergelincir ke petak 73!' },
    { start: 95, end: 75, type: 'snake', description: 'Guncangan Gempa Megathrust: Turun ke petak 75!' },
    { start: 99, end: 78, type: 'snake', description: 'Kabut Asap Vulkanik Puncak: Mundur ke petak 78!' },
  ],
  questionTiles: [3, 8, 12, 16, 22, 27, 33, 37, 42, 47, 53, 58, 65, 70, 76, 82, 88, 92, 97],
};

export const BOARD_50_CONFIG: BoardConfig = {
  totalTiles: 50,
  columns: 10,
  rows: 5,
  ladders: [
    { start: 4, end: 16, type: 'ladder', description: 'Tangga Lereng Vulkanik: Naik ke petak 16!' },
    { start: 12, end: 32, type: 'ladder', description: 'Angin Muson Pendorong: Naik ke petak 32!' },
    { start: 23, end: 44, type: 'ladder', description: 'Ketinggian Puncak Tropis: Melesat ke petak 44!' },
    { start: 29, end: 42, type: 'ladder', description: 'Jalur Ekspedisi Geografi: Naik ke petak 42!' },
  ],
  snakes: [
    { start: 18, end: 6, type: 'snake', description: 'Tergelincir Erosi Lereng: Turun ke petak 6!' },
    { start: 35, end: 17, type: 'snake', description: 'Gelombang Pasang Purnama: Turun ke petak 17!' },
    { start: 43, end: 25, type: 'snake', description: 'Sesar Geser Mendatar: Mundur ke petak 25!' },
    { start: 48, end: 30, type: 'snake', description: 'Kabut Lembah Pekat: Turun ke petak 30!' },
  ],
  questionTiles: [2, 7, 11, 15, 20, 24, 28, 33, 39, 45, 47],
};

/**
 * Convert tile number (1-based) to grid coordinates (col: 0..9, row: 0..rows-1)
 * row 0 is bottom, row rows-1 is top.
 */
export function getTileCoordinates(
  tile: number,
  totalTiles: number = 100,
  cols: number = 10
): { col: number; row: number; xPercent: number; yPercent: number } {
  const zeroIndexed = Math.max(0, Math.min(tile - 1, totalTiles - 1));
  const rowFromBottom = Math.floor(zeroIndexed / cols);
  const totalRows = totalTiles / cols;
  const rowFromTop = totalRows - 1 - rowFromBottom;

  let col: number;
  if (rowFromBottom % 2 === 0) {
    // Left to right
    col = zeroIndexed % cols;
  } else {
    // Right to left
    col = cols - 1 - (zeroIndexed % cols);
  }

  // Calculate percentages (center of each cell)
  const xPercent = (col + 0.5) * (100 / cols);
  const yPercent = (rowFromTop + 0.5) * (100 / totalRows);

  return { col, row: rowFromBottom, xPercent, yPercent };
}
