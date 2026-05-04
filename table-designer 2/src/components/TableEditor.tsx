import React, { useRef, useState, useEffect, MouseEvent } from 'react';
import { useTableData } from '../store/TableContext';
import { SelectedRange } from '../types';
import { cn } from '../lib/utils';

export const TableEditor: React.FC = () => {
    const { table, selection, setSelection, updateCellContent, setRowHeight, setColWidth } = useTableData();
    const tableRef = useRef<HTMLTableElement>(null);
    
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState<{r: number, c: number}|null>(null);

    const [editingCell, setEditingCell] = useState<{r: number, c: number}|null>(null);

    const handleMouseDown = (r: number, c: number, e: MouseEvent) => {
        if (editingCell?.r === r && editingCell?.c === c) return; // Don't interrupt edit
        
        setIsDragging(true);
        setDragStart({ r, c });
        setSelection({ startRow: r, startCol: c, endRow: r, endCol: c });
        setEditingCell(null);
    };

    const handleMouseEnter = (r: number, c: number) => {
        if (isDragging && dragStart) {
            setSelection({
                startRow: Math.min(dragStart.r, r),
                endRow: Math.max(dragStart.r, r),
                startCol: Math.min(dragStart.c, c),
                endCol: Math.max(dragStart.c, c)
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleDoubleClick = (r: number, c: number) => {
        setEditingCell({ r, c });
    };

    // Global mouse up to stop drag if mouse leaves table
    useEffect(() => {
        const handleGlobalMouseUp = () => setIsDragging(false);
        window.addEventListener('mouseup', handleGlobalMouseUp);
        return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
    }, []);

    const isCellSelected = (r: number, c: number) => {
        if (!selection) return false;
        return r >= selection.startRow && r <= selection.endRow && c >= selection.startCol && c <= selection.endCol;
    };

    return (
        <main className="flex-1 flex flex-col bg-slate-200 relative overflow-hidden">
            <div className="flex-1 p-16 flex justify-center overflow-auto selection:bg-indigo-100/50">
                <div className="bg-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] ring-1 ring-black/5 p-1 rounded-sm inline-block max-w-[90vw] overflow-auto h-fit">
                    <table 
                        id="exportable-table"
                        ref={tableRef}
                    style={{ 
                        borderCollapse: 'collapse', 
                        tableLayout: 'fixed',
                        width: table.cols.reduce((sum, col) => sum + ((col.width as any) === 'auto' ? 120 : Number(col.width)), 0)
                    }}
                    className="select-none"
                    onMouseLeave={() => setIsDragging(false)}
                >
                    <colgroup>
                        {table.cols.map((col) => (
                            <col key={col.id} style={{ width: col.width === 'auto' as any ? 120 : col.width }} />
                        ))}
                    </colgroup>
                    <tbody>
                        {table.rows.map((row, r) => (
                            <tr key={row.id} style={{ height: row.height === 'auto' as any ? 40 : row.height }}>
                                {table.cols.map((col, c) => {
                                    const cell = table.cells[r][c];
                                    if (!cell) return null;

                                    const selected = isCellSelected(r, c);
                                    const isEditing = editingCell?.r === r && editingCell?.c === c;

                                    // Build inline styles from properties
                                    const { style } = cell;
                                    
                                    const writingMode = (style.textOrientation === 'vertical-rl' || style.textOrientation === 'vertical-bt' || style.textOrientation === 'vertical-upright') 
                                        ? 'vertical-rl' 
                                        : style.textOrientation === 'vertical-lr' 
                                            ? 'vertical-lr' 
                                            : 'horizontal-tb';
                                            
                                    const cssTextOrientation = style.textOrientation === 'vertical-upright' ? 'upright' : 'mixed';
                                    const innerTransform = style.textOrientation === 'vertical-bt' ? 'rotate(180deg)' : 'none';

                                    const tdStyle: React.CSSProperties = {
                                        fontFamily: style.fontFamily,
                                        fontSize: style.fontSize,
                                        fontWeight: style.fontWeight,
                                        fontStyle: style.fontStyle,
                                        textDecoration: style.textDecoration,
                                        color: style.color,
                                        backgroundColor: style.backgroundColor,
                                        textAlign: style.textAlign,
                                        verticalAlign: style.verticalAlign,
                                        paddingTop: style.padding.top,
                                        paddingRight: style.padding.right,
                                        paddingBottom: style.padding.bottom,
                                        paddingLeft: style.padding.left,
                                        borderTop: `${style.borders.top.width}px ${style.borders.top.style} ${style.borders.top.color}`,
                                        borderRight: `${style.borders.right.width}px ${style.borders.right.style} ${style.borders.right.color}`,
                                        borderBottom: `${style.borders.bottom.width}px ${style.borders.bottom.style} ${style.borders.bottom.color}`,
                                        borderLeft: `${style.borders.left.width}px ${style.borders.left.style} ${style.borders.left.color}`,
                                        writingMode: writingMode,
                                        textOrientation: cssTextOrientation as any,
                                        position: 'relative'
                                    };

                                    return (
                                        <td 
                                            key={`${r}-${c}`}
                                            rowSpan={cell.rowspan}
                                            colSpan={cell.colspan}
                                            style={tdStyle}
                                            className={cn(
                                                "transition-shadow duration-100 outline-none",
                                                selected && !isEditing && "ring-2 ring-inset ring-blue-500 z-10",
                                                isEditing && "ring-2 ring-inset ring-blue-600 z-20"
                                            )}
                                            onMouseDown={(e) => handleMouseDown(r, c, e)}
                                            onMouseEnter={() => handleMouseEnter(r, c)}
                                            onMouseUp={handleMouseUp}
                                            onDoubleClick={() => handleDoubleClick(r, c)}
                                        >
                                            {/* Resize handles */}
                                            {selected && !isEditing && (
                                                <>
                                                    <div 
                                                        className="absolute right-[-4px] top-0 bottom-0 w-2 cursor-col-resize hover:bg-indigo-500/50 z-30"
                                                        onMouseDown={(e) => {
                                                            e.stopPropagation();
                                                            const targetColIdx = c + (cell.colspan - 1);
                                                            const startX = e.clientX;
                                                            const colWidth = table.cols[targetColIdx].width;
                                                            const startWidth = colWidth === 'auto' as any ? 120 : colWidth;
                                                            
                                                            const onMouseMove = (moveEvent: MouseEvent) => {
                                                                const newWidth = Math.max(20, startWidth + (moveEvent.clientX - startX));
                                                                // Apply directly to DOM for smooth visual update during drag
                                                                const colgroup = tableRef.current?.querySelector('colgroup');
                                                                if (colgroup && colgroup.children[targetColIdx]) {
                                                                    (colgroup.children[targetColIdx] as HTMLElement).style.width = `${newWidth}px`;
                                                                }
                                                            };
                                                            
                                                            const onMouseUp = (upEvent: MouseEvent) => {
                                                                window.removeEventListener('mousemove', onMouseMove);
                                                                window.removeEventListener('mouseup', onMouseUp);
                                                                // Commit to state
                                                                const finalWidth = Math.max(20, startWidth + upEvent.clientX - startX);
                                                                setColWidth(targetColIdx, finalWidth);
                                                            };
                                                            
                                                            window.addEventListener('mousemove', onMouseMove);
                                                            window.addEventListener('mouseup', onMouseUp);
                                                        }}
                                                    />
                                                    <div 
                                                        className="absolute bottom-[-4px] left-0 right-0 h-2 cursor-row-resize hover:bg-indigo-500/50 z-30"
                                                        onMouseDown={(e) => {
                                                            e.stopPropagation();
                                                            const targetRowIdx = r + (cell.rowspan - 1);
                                                            const startY = e.clientY;
                                                            const rowHeight = table.rows[targetRowIdx].height;
                                                            const startHeight = rowHeight === 'auto' as any ? 40 : rowHeight;
                                                            
                                                            const onMouseMove = (moveEvent: MouseEvent) => {
                                                                const newHeight = Math.max(20, startHeight + (moveEvent.clientY - startY));
                                                                const tr = tableRef.current?.rows[targetRowIdx];
                                                                if (tr) tr.style.height = `${newHeight}px`;
                                                            };
                                                            
                                                            const onMouseUp = (upEvent: MouseEvent) => {
                                                                window.removeEventListener('mousemove', onMouseMove);
                                                                window.removeEventListener('mouseup', onMouseUp);
                                                                const finalHeight = Math.max(20, startHeight + upEvent.clientY - startY);
                                                                setRowHeight(targetRowIdx, finalHeight);
                                                            };
                                                            
                                                            window.addEventListener('mousemove', onMouseMove);
                                                            window.addEventListener('mouseup', onMouseUp);
                                                        }}
                                                    />
                                                </>
                                            )}
                                            
                                            <div
                                                contentEditable={isEditing}
                                                suppressContentEditableWarning
                                                onBlur={(e) => {
                                                    updateCellContent(r, c, e.currentTarget.innerText);
                                                    setEditingCell(null);
                                                }}
                                                // @ts-ignore
                                                ref={(el) => { if (el && isEditing) el.focus(); }}
                                                className="outline-none min-h-[1em] whitespace-pre-wrap break-words"
                                                style={{ 
                                                    pointerEvents: isEditing ? 'auto' : 'none',
                                                    transform: innerTransform,
                                                    display: innerTransform !== 'none' ? 'inline-block' : 'block'
                                                }}
                                            >
                                                {cell.content}
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            </div>
        </main>
    );
};
