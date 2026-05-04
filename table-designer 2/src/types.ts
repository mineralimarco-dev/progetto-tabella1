export type BorderStyleType = 'solid' | 'dashed' | 'dotted' | 'none';

export interface BorderStyle {
  width: number;
  color: string;
  style: BorderStyleType;
}

export interface CellBorders {
  top: BorderStyle;
  right: BorderStyle;
  bottom: BorderStyle;
  left: BorderStyle;
}

export interface CellStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  textDecoration: 'none' | 'underline' | 'line-through';
  color: string;
  backgroundColor: string;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  verticalAlign: 'top' | 'middle' | 'bottom';
  padding: { top: number; right: number; bottom: number; left: number };
  borders: CellBorders;
  textOrientation: 'horizontal' | 'vertical-lr' | 'vertical-rl' | 'vertical-upright' | 'vertical-bt';
}

export interface Cell {
  id: string;
  content: string;
  rowspan: number;
  colspan: number;
  style: CellStyle;
}

export interface Row {
  id: string;
  height: number;
}

export interface Col {
  id: string;
  width: number;
}

export interface TableData {
  rows: Row[];
  cols: Col[];
  // Map of rowIdx -> colIdx -> Cell. Using indices makes it easier than IDs for spanning logic.
  // Covered cells are null.
  cells: (Cell | null)[][];
}

export interface SelectedRange {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}
