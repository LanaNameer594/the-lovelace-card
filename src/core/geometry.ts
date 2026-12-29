export const columns = 80;

export const rowLabels = [
    "12", "11", "0", "1", "2", "3",
    "4", "5", "6", "7", "8", "9"
] as const;

export type PunchRow = typeof rowLabels[number];

export const rows = rowLabels.length;

export const cardWidth = 900;
export const cardHeight = 397;

export const gridX = 30;
export const gridY = 65;

export const columnWidth = 10.5;
export const rowHeight = 22;

export const holeWidth = 5.6;
export const holeHeight = 16;

export const holeOffsetX = (columnWidth - holeWidth) / 2;
export const holeOffsetY = (rowHeight - holeHeight) / 2;