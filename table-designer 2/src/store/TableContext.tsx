import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { TableData, Cell, SelectedRange, CellStyle, BorderStyle } from '../types';

export const DEFAULT_CELL_STYLE: CellStyle = {
  fontFamily: 'Inter, sans-serif',
  fontSize: 14,
  fontWeight: 'normal',
  fontStyle: 'normal',
  textDecoration: 'none',
  color: '#000000',
  backgroundColor: '#ffffff',
  textAlign: 'left',
  verticalAlign: 'top',
  padding: { top: 8, right: 8, bottom: 8, left: 8 },
  borders: {
    top: { width: 1, color: '#e5e7eb', style: 'solid' },
    right: { width: 1, color: '#e5e7eb', style: 'solid' },
    bottom: { width: 1, color: '#e5e7eb', style: 'solid' },
    left: { width: 1, color: '#e5e7eb', style: 'solid' },
  },
  textOrientation: 'horizontal',
};

const createEmptyCell = (): Cell => ({
  id: uuidv4(),
  content: '',
  rowspan: 1,
  colspan: 1,
  style: JSON.parse(JSON.stringify(DEFAULT_CELL_STYLE)),
});

const getInitialTable = (): TableData => {
  const rows = Array.from({ length: 4 }, () => ({ id: uuidv4(), height: 40 }));
  const cols = Array.from({ length: 4 }, () => ({ id: uuidv4(), width: 150 }));
  const cells = rows.map(() => cols.map(() => createEmptyCell()));
  return { rows, cols, cells }; 
};

interface TableContextType {
  table: TableData;
  selection: SelectedRange | null;
  history: TableData[];
  historyIndex: number;
  setSelection: (sel: SelectedRange | null) => void;
  updateCellContent: (row: number, col: number, content: string) => void;
  updateSelectionStyle: (updates: Partial<CellStyle>) => void;
  updateSelectionBorder: (sides: ('top'|'right'|'bottom'|'left'|'all')[], border: Partial<BorderStyle>) => void;
  addRow: (index: number) => void;
  removeRow: (index: number) => void;
  addColumn: (index: number) => void;
  removeColumn: (index: number) => void;
  setRowHeight: (index: number, height: number) => void;
  setColWidth: (index: number, width: number) => void;
  mergeCells: () => void;
  splitCells: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  loadTable: (data: TableData) => void;
  applyTheme: (themeName: string) => void;
}

export const TableContext = createContext<TableContextType | null>(null);

export const useTableData = () => {
  const ctx = useContext(TableContext);
  if (!ctx) throw new Error('useTableData must be used within TableProvider');
  return ctx;
};

export const TableProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<TableData[]>([getInitialTable()]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selection, setSelection] = useState<SelectedRange | null>(null);

  const table = history[historyIndex];

  const pushState = useCallback((newState: TableData) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newState);
    if (newHistory.length > 50) newHistory.shift(); // Keep last 50 states
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    // Auto-save logic
    try {
      localStorage.setItem('tableDesignerState', JSON.stringify(newState));
    } catch (e) {
       console.error("Could not save to local storage", e);
    }
  }, [history, historyIndex]);

  const updateCellContent = useCallback((r: number, c: number, content: string) => {
    const newTable = structuredClone(table);
    if (newTable.cells[r][c]) {
      newTable.cells[r][c]!.content = content;
      pushState(newTable);
    }
  }, [table, pushState]);

  const updateSelectionStyle = useCallback((updates: Partial<CellStyle>) => {
    if (!selection) return;
    const newTable = structuredClone(table);
    for (let r = selection.startRow; r <= selection.endRow; r++) {
      for (let c = selection.startCol; c <= selection.endCol; c++) {
        const cell = newTable.cells[r][c];
        if (cell) {
          cell.style = { ...cell.style, ...updates };
        }
      }
    }
    pushState(newTable);
  }, [selection, table, pushState]);

  const updateSelectionBorder = useCallback((sides: ('top'|'right'|'bottom'|'left'|'all')[], border: Partial<BorderStyle>) => {
      if (!selection) return;
      const newTable = structuredClone(table);
      for (let r = selection.startRow; r <= selection.endRow; r++) {
        for (let c = selection.startCol; c <= selection.endCol; c++) {
          const cell = newTable.cells[r][c];
          if (cell) {
             const newBorders = { ...cell.style.borders };
             if (sides.includes('all')) {
                newBorders.top = { ...newBorders.top, ...border };
                newBorders.right = { ...newBorders.right, ...border };
                newBorders.bottom = { ...newBorders.bottom, ...border };
                newBorders.left = { ...newBorders.left, ...border };
             } else {
                 sides.forEach(s => {
                    if (s !== 'all') {
                        newBorders[s] = { ...newBorders[s], ...border };
                    }
                 });
             }
             cell.style.borders = newBorders;
          }
        }
      }
      pushState(newTable);
  }, [selection, table, pushState]);

  const addRow = useCallback((index: number) => {
    const newTable = structuredClone(table);
    newTable.rows.splice(index, 0, { id: uuidv4(), height: 40 });
    const newCellsRow = newTable.cols.map(() => createEmptyCell());
    newTable.cells.splice(index, 0, newCellsRow);
    // TODO: Handle spans correctly across row insertion
    pushState(newTable);
  }, [table, pushState]);

  const addColumn = useCallback((index: number) => {
    const newTable = structuredClone(table);
    newTable.cols.splice(index, 0, { id: uuidv4(), width: 150 });
    newTable.cells.forEach(row => {
      row.splice(index, 0, createEmptyCell());
    });
    // TODO: Handle spans correctly across col insertion
    pushState(newTable);
  }, [table, pushState]);

  const removeRow = useCallback((index: number) => {
    if (table.rows.length <= 1) return;
    const newTable = structuredClone(table);
    newTable.rows.splice(index, 1);
    newTable.cells.splice(index, 1);
    pushState(newTable);
    setSelection(null);
  }, [table, pushState]);

  const removeColumn = useCallback((index: number) => {
    if (table.cols.length <= 1) return;
    const newTable = structuredClone(table);
    newTable.cols.splice(index, 1);
    newTable.cells.forEach(row => {
      row.splice(index, 1);
    });
    pushState(newTable);
    setSelection(null);
  }, [table, pushState]);

  const setRowHeight = useCallback((index: number, height: number) => {
      const newTable = structuredClone(table);
      newTable.rows[index].height = Math.max(20, height);
      pushState(newTable);
  }, [table, pushState]);

  const setColWidth = useCallback((index: number, width: number) => {
      const newTable = structuredClone(table);
      newTable.cols[index].width = Math.max(20, width);
      pushState(newTable);
  }, [table, pushState]);

  const mergeCells = useCallback(() => {
    if (!selection) return;
    const { startRow, startCol, endRow, endCol } = selection;
    if (startRow === endRow && startCol === endCol) return;

    const newTable = structuredClone(table);
    const topCell = newTable.cells[startRow][startCol];
    if (!topCell) return; // If top cell is already null, cannot merge further easily

    let combinedContent = '';
    
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const cell = newTable.cells[r][c];
        if (cell) {
             if (cell.content.trim()) {
                 combinedContent += (combinedContent ? '\\n' : '') + cell.content;
             }
            if (r !== startRow || c !== startCol) {
                newTable.cells[r][c] = null;
            }
        }
      }
    }
    
    topCell.rowspan = endRow - startRow + 1;
    topCell.colspan = endCol - startCol + 1;
    topCell.content = combinedContent;
    
    pushState(newTable);
    setSelection({ startRow, startCol, endRow: startRow, endCol: startCol });
  }, [selection, table, pushState]);

  const splitCells = useCallback(() => {
    if (!selection) return;
    const { startRow, startCol } = selection;
    const newTable = structuredClone(table);
    const cell = newTable.cells[startRow][startCol];
    
    if (!cell || (cell.rowspan === 1 && cell.colspan === 1)) return;

    const { rowspan, colspan } = cell;

    for (let r = startRow; r < startRow + rowspan; r++) {
      for (let c = startCol; c < startCol + colspan; c++) {
        if (r !== startRow || c !== startCol) {
           newTable.cells[r][c] = createEmptyCell();
           // inherit styles from the parent cell
           newTable.cells[r][c]!.style = structuredClone(cell.style);
        }
      }
    }
    
    cell.rowspan = 1;
    cell.colspan = 1;
    pushState(newTable);
  }, [selection, table, pushState]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setSelection(null);
    }
  }, [historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setSelection(null);
    }
  }, [historyIndex, history]);

  const loadTable = useCallback((data: TableData) => {
     pushState(data);
  }, [pushState]);

  const applyTheme = useCallback((themeName: string) => {
    const newTable = structuredClone(table);
    const numRows = newTable.rows.length;
    const numCols = newTable.cols.length;

    for (let r = 0; r < numRows; r++) {
       for (let c = 0; c < numCols; c++) {
          const cell = newTable.cells[r][c];
          if (cell) {
             if (themeName === 'minimal') {
                cell.style.backgroundColor = '#ffffff';
                cell.style.color = '#000000';
                cell.style.borders = {
                    top: { width: 1, color: '#e5e7eb', style: 'solid' },
                    right: { width: 1, color: '#e5e7eb', style: 'solid' },
                    bottom: { width: 1, color: '#e5e7eb', style: r === 0 ? 'solid' : 'none' }, // subtle header
                    left: { width: 1, color: '#e5e7eb', style: 'none' },
                };
             } else if (themeName === 'business') {
                 if (r === 0) {
                    cell.style.backgroundColor = '#1e3a8a';
                    cell.style.color = '#ffffff';
                    cell.style.fontWeight = 'bold';
                 } else if (c === 0) {
                    cell.style.backgroundColor = '#eff6ff';
                    cell.style.color = '#1e40af';
                    cell.style.fontWeight = 'bold';
                 } else {
                    cell.style.backgroundColor = '#ffffff';
                    cell.style.color = '#374151';
                    cell.style.fontWeight = 'normal';
                 }
                 cell.style.borders = {
                    top: { width: 1, color: '#d1d5db', style: 'solid' },
                    right: { width: 1, color: '#d1d5db', style: 'solid' },
                    bottom: { width: 1, color: '#d1d5db', style: 'solid' },
                    left: { width: 1, color: '#d1d5db', style: 'solid' },
                 };
             } else if (themeName === 'dark') {
                  if (r === 0) {
                     cell.style.backgroundColor = '#111827';
                     cell.style.color = '#f9fafb';
                     cell.style.fontWeight = 'bold';
                  } else {
                     cell.style.backgroundColor = '#1f2937';
                     cell.style.color = '#e5e7eb';
                  }
                  const border = { width: 1, color: '#374151', style: 'solid' as const };
                  cell.style.borders = { top: border, right: border, bottom: border, left: border };
             } else if (themeName === 'presentation') {
                 cell.style.fontFamily = 'Helvetica, Arial, sans-serif';
                 if (r === 0) {
                    cell.style.backgroundColor = '#000000';
                    cell.style.color = '#ffffff';
                    cell.style.fontWeight = 'bold';
                    cell.style.fontSize = 16;
                    cell.style.padding = { top: 12, bottom: 12, left: 16, right: 16 };
                 } else {
                    cell.style.backgroundColor = r % 2 === 0 ? '#f9fafb' : '#ffffff';
                    cell.style.color = '#111827';
                    cell.style.fontSize = 14;
                    cell.style.padding = { top: 12, bottom: 12, left: 16, right: 16 };
                 }
                 const hBorder = { width: 1, color: '#d1d5db', style: 'solid' as const };
                 const emptyBorder = { width: 0, color: '#000', style: 'none' as const };
                 cell.style.borders = { top: hBorder, bottom: hBorder, right: emptyBorder, left: emptyBorder };
             }
          }
       }
    }
    pushState(newTable);
  }, [table, pushState]);

  // Try loading from localStorage on mount (handled via init effect)
  React.useEffect(() => {
    const saved = localStorage.getItem('tableDesignerState');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.rows && parsed.cols && parsed.cells) {
           setHistory([parsed]);
           setHistoryIndex(0);
        }
      } catch (e) {
          console.error("Failed to parse saved state", e);
      }
    }
  }, []);

  const value = {
    table,
    selection,
    history,
    historyIndex,
    setSelection,
    updateCellContent,
    updateSelectionStyle,
    updateSelectionBorder,
    addRow,
    removeRow,
    addColumn,
    removeColumn,
    setRowHeight,
    setColWidth,
    mergeCells,
    splitCells,
    undo,
    redo,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    loadTable,
    applyTheme,
  };

  return <TableContext.Provider value={value}>{children}</TableContext.Provider>;
};
