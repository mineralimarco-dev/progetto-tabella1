import React, { useState } from 'react';
import { useTableData } from '../store/TableContext';
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline, LayoutGrid, Rows, Columns, PlusSquare, MinusSquare, Copy, ClipboardPaste } from 'lucide-react';
import { cn } from '../lib/utils';
import { BorderStyleType, CellStyle } from '../types';
import toast from 'react-hot-toast';

export const Sidebar: React.FC = () => {
    const { 
        table, selection, updateSelectionStyle, updateSelectionBorder, 
        mergeCells, splitCells, addRow, removeRow, addColumn, removeColumn,
        applyTheme, setRowHeight, setColWidth
    } = useTableData();

    const [copiedStyle, setCopiedStyle] = useState<CellStyle | null>(null);

    if (!selection) {
        return (
            <aside className="w-80 bg-white border-l border-slate-200 shrink-0 flex flex-col">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Table Properties</h3>
                </div>
                <div className="p-5 overflow-y-auto flex-1 space-y-6">
                    <p className="text-slate-500 text-sm mb-6">Select a cell to customize its properties.</p>
                    
                    <div className="space-y-3">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Themes</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button onClick={() => applyTheme('minimal')} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700">Minimal</button>
                            <button onClick={() => applyTheme('business')} className="px-3 py-2 text-sm bg-indigo-50 border border-indigo-200 text-indigo-700 rounded font-bold hover:bg-indigo-100">Business</button>
                            <button onClick={() => applyTheme('dark')} className="px-3 py-2 text-sm bg-slate-900 border border-slate-900 text-white rounded hover:bg-slate-800">Dark</button>
                            <button onClick={() => applyTheme('presentation')} className="px-3 py-2 text-sm bg-black text-white rounded hover:bg-slate-800 font-bold tracking-tight">Presentation</button>
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Table Structure</label>
                        <div className="flex flex-col gap-2">
                            <button onClick={() => addRow(table.rows.length)} className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700"><Rows size={16}/> Add Row at Bottom</button>
                            <button onClick={() => addColumn(table.cols.length)} className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700"><Columns size={16}/> Add Col at Right</button>
                        </div>
                    </div>
                </div>
            </aside>
        )
    }

    const { startRow, startCol } = selection;
    const activeCell = table.cells[startRow][startCol];
    // Use active cell values as defaults for the UI
    const defaultStyle = activeCell?.style;

    const handleStyleChange = (updates: Partial<CellStyle>) => {
        updateSelectionStyle(updates);
    };

    return (
        <aside className="w-80 bg-white border-l border-slate-200 shrink-0 flex flex-col z-10 relative">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-shrink-0 justify-between items-center">
                <div>
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Table Properties</h3>
                </div>
                <div className="flex gap-1 text-slate-400 text-[10px] items-center">
                    <button 
                       onClick={() => {
                           if (defaultStyle) {
                               setCopiedStyle(structuredClone(defaultStyle));
                               toast.success('Style copied');
                           }
                       }}
                       className="p-1.5 hover:text-slate-600 hover:bg-slate-100 rounded" 
                       title="Copy Style"
                    >
                        <Copy size={14} />
                    </button>
                    <button 
                       onClick={() => {
                           if (copiedStyle) {
                               handleStyleChange(copiedStyle);
                               toast.success('Style pasted');
                           }
                       }}
                       disabled={!copiedStyle}
                       className="p-1.5 hover:text-slate-600 hover:bg-slate-100 rounded disabled:opacity-30" 
                       title="Paste Style"
                    >
                        <ClipboardPaste size={14} />
                    </button>
                </div>
            </div>
            
            <div className="p-5 overflow-y-auto flex-1 space-y-6">
                {/* Typography */}
                <div className="space-y-3">
                   <h4 className="text-[11px] font-bold text-slate-500 uppercase">Typography</h4>
                   
                   <div className="mb-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                       <select 
                           value={defaultStyle?.fontFamily || 'Inter, sans-serif'} 
                           onChange={(e) => handleStyleChange({ fontFamily: e.target.value })}
                           className="w-full bg-transparent text-sm focus:outline-none"
                        >
                           <option value="Inter, sans-serif">Inter</option>
                           <option value="Helvetica, Arial, sans-serif">Helvetica</option>
                           <option value="Times New Roman, serif">Times New Roman</option>
                           <option value="Georgia, serif">Georgia</option>
                           <option value="Courier New, monospace">Courier New</option>
                       </select>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-3 mb-3">
                       <div className="space-y-1">
                           <span className="text-[10px] text-slate-400">Size (px)</span>
                           <input 
                               type="number" min="8" max="72"
                               value={defaultStyle?.fontSize || 14} 
                               onChange={(e) => handleStyleChange({ fontSize: parseInt(e.target.value) })}
                               className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
                           />
                       </div>
                       <div className="space-y-1">
                           <span className="text-[10px] text-slate-400">Color</span>
                           <div className="flex bg-slate-50 border border-slate-200 rounded overflow-hidden focus-within:border-indigo-500">
                               <input 
                                   type="color" 
                                   value={defaultStyle?.color || '#000000'}
                                   onChange={(e) => handleStyleChange({ color: e.target.value })}
                                   className="w-6 h-6 m-1 rounded border border-slate-300 p-0 cursor-pointer"
                               />
                               <input 
                                    type="text" 
                                    value={defaultStyle?.color || '#000000'}
                                    onChange={(e) => handleStyleChange({ color: e.target.value })}
                                    className="w-full text-xs px-1 outline-none uppercase bg-transparent"
                                />
                           </div>
                       </div>
                   </div>

                   <div className="flex gap-1 border border-slate-200 rounded p-1 inline-flex bg-slate-50">
                       <button 
                          onClick={() => handleStyleChange({ fontWeight: defaultStyle?.fontWeight === 'bold' ? 'normal' : 'bold' })}
                          className={cn("p-1.5 text-slate-500 hover:text-slate-700 rounded transition-colors", defaultStyle?.fontWeight === 'bold' && 'border-indigo-500 bg-indigo-50 text-indigo-700')}
                        ><Bold size={14}/></button>
                       <button 
                          onClick={() => handleStyleChange({ fontStyle: defaultStyle?.fontStyle === 'italic' ? 'normal' : 'italic' })}
                          className={cn("p-1.5 text-slate-500 hover:text-slate-700 rounded transition-colors", defaultStyle?.fontStyle === 'italic' && 'border-indigo-500 bg-indigo-50 text-indigo-700')}
                        ><Italic size={14}/></button>
                       <button 
                          onClick={() => handleStyleChange({ textDecoration: defaultStyle?.textDecoration === 'underline' ? 'none' : 'underline' })}
                          className={cn("p-1.5 text-slate-500 hover:text-slate-700 rounded transition-colors", defaultStyle?.textDecoration === 'underline' && 'border-indigo-500 bg-indigo-50 text-indigo-700')}
                        ><Underline size={14}/></button>
                   </div>
                </div>

                {/* Alignment */}
                <div className="space-y-3">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase">Alignment</h4>
                    
                    <div className="flex gap-4 mb-3">
                        <div>
                            <div className="text-[10px] text-slate-400 mb-1">Horizontal</div>
                            <div className="flex gap-1 border border-slate-200 rounded p-1 bg-slate-50 w-fit">
                            {[{v: 'left', icon: AlignLeft}, {v: 'center', icon: AlignCenter}, {v: 'right', icon: AlignRight}, {v: 'justify', icon: AlignJustify}].map(item => (
                                <button 
                                        key={item.v}
                                        onClick={() => handleStyleChange({ textAlign: item.v as any })}
                                        className={cn("p-1.5 rounded transition-colors text-slate-500 hover:text-slate-700", defaultStyle?.textAlign === item.v && 'bg-white border hover:border-slate-300 border-slate-200 text-slate-900 shadow-sm')}
                                    >
                                        <item.icon size={14}/>
                                    </button>
                            ))}
                            </div>
                        </div>

                        <div>
                            <div className="text-[10px] text-slate-400 mb-1">Vertical</div>
                            <div className="flex gap-1 border border-slate-200 rounded p-1 bg-slate-50 w-fit">
                                {['top', 'middle', 'bottom'].map(v => (
                                    <button 
                                        key={v}
                                        onClick={() => handleStyleChange({ verticalAlign: v as any })}
                                        className={cn("px-2 py-1.5 rounded text-[11px] transition-colors text-slate-500 hover:text-slate-700", defaultStyle?.verticalAlign === v && 'bg-white border border-slate-200 text-slate-900 shadow-sm')}
                                    >
                                        {v.charAt(0).toUpperCase() + v.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mb-2">
                         <div className="text-[10px] text-slate-400 mb-1">Text Orientation</div>
                         <div className="grid grid-cols-2 gap-1 border border-slate-200 rounded p-1 bg-slate-50 w-full">
                             {[
                                 {v: 'horizontal', label: 'Horizontal'}, 
                                 {v: 'vertical-rl', label: 'Top-Down'}, 
                                 {v: 'vertical-bt', label: 'Bot-Up'},
                                 {v: 'vertical-upright', label: 'Stacked'}
                              ].map(item => (
                                 <button 
                                     key={item.v}
                                     onClick={() => handleStyleChange({ textOrientation: item.v as any })}
                                     className={cn("px-2 py-1.5 rounded text-[10px] transition-colors text-slate-500 hover:text-slate-700", defaultStyle?.textOrientation === item.v && 'bg-white border border-slate-200 text-slate-900 shadow-sm')}
                                 >
                                     {item.label}
                                 </button>
                             ))}
                         </div>
                    </div>
                </div>

                {/* dimensions */}
                <div className="space-y-3">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase">Dimensions & Spacing</h4>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 block">Row Height (px)</label>
                            <input 
                                type="number" min="20" max="500"
                                value={table.rows[startRow]?.height || 40}
                                onChange={(e) => setRowHeight(startRow, e.target.value ? parseInt(e.target.value) : 40)}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 block">Col Width (px)</label>
                            <input 
                                type="number" min="20" max="800"
                                value={table.cols[startCol]?.width || 120} 
                                onChange={(e) => setColWidth(startCol, e.target.value ? parseInt(e.target.value) : 120)}
                                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-1">
                        <div className="text-[10px] text-slate-500 flex justify-between">
                             <span>Padding (px)</span>
                             <span className="text-slate-400 text-[9px] uppercase">T R B L</span>
                        </div>
                        <div className="flex border border-slate-200 bg-slate-50 rounded overflow-hidden">
                            <input type="number" min="0" value={defaultStyle?.padding.top} onChange={(e) => handleStyleChange({ padding: { ...defaultStyle!.padding, top: parseInt(e.target.value) } })} className="w-1/4 min-w-0 border-r border-slate-200 bg-transparent px-1 py-1 text-center text-sm outline-none focus:bg-white" />
                            <input type="number" min="0" value={defaultStyle?.padding.right} onChange={(e) => handleStyleChange({ padding: { ...defaultStyle!.padding, right: parseInt(e.target.value) } })} className="w-1/4 min-w-0 border-r border-slate-200 bg-transparent px-1 py-1 text-center text-sm outline-none focus:bg-white" />
                            <input type="number" min="0" value={defaultStyle?.padding.bottom} onChange={(e) => handleStyleChange({ padding: { ...defaultStyle!.padding, bottom: parseInt(e.target.value) } })} className="w-1/4 min-w-0 border-r border-slate-200 bg-transparent px-1 py-1 text-center text-sm outline-none focus:bg-white" />
                            <input type="number" min="0" value={defaultStyle?.padding.left} onChange={(e) => handleStyleChange({ padding: { ...defaultStyle!.padding, left: parseInt(e.target.value) } })} className="w-1/4 min-w-0 bg-transparent px-1 py-1 text-center text-sm outline-none focus:bg-white" />
                        </div>
                    </div>
                </div>

                {/* Background */}
                <div className="space-y-3">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase">Appearance</h4>
                    <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 block">Background Color</label>
                        <div className="flex bg-slate-50 border border-slate-200 rounded overflow-hidden focus-within:border-indigo-500 w-2/3">
                            <input 
                                type="color" 
                                value={defaultStyle?.backgroundColor || '#ffffff'}
                                onChange={(e) => handleStyleChange({ backgroundColor: e.target.value })}
                                className="w-6 h-6 m-1 rounded border border-slate-300 p-0 cursor-pointer"
                            />
                            <input 
                                 type="text" 
                                 value={defaultStyle?.backgroundColor || '#ffffff'}
                                 onChange={(e) => handleStyleChange({ backgroundColor: e.target.value })}
                                 className="w-full text-xs px-2 outline-none uppercase bg-transparent"
                             />
                        </div>
                    </div>
                </div>

                {/* Borders */}
                <div className="space-y-3">
                   <h4 className="text-[11px] font-bold text-slate-500 uppercase">Borders</h4>
                   <div className="grid grid-cols-2 gap-3 mb-3">
                       <div className="space-y-1">
                           <label className="text-[10px] text-slate-400 block">Width (px)</label>
                           <input type="number" min="0" max="10" defaultValue={1} id="border-width" className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500" />
                       </div>
                       <div className="space-y-1">
                           <label className="text-[10px] text-slate-400 block">Color</label>
                           <input type="color" defaultValue="#e5e7eb" id="border-color" className="w-full h-7 border border-slate-200 rounded bg-slate-50 p-0 cursor-pointer" />
                       </div>
                   </div>
                   
                   <div className="flex border border-slate-200 bg-slate-50 rounded overflow-hidden mb-3 text-[11px]">
                       {['solid', 'dashed', 'dotted', 'none'].map(style => (
                           <button 
                              key={style}
                              onClick={() => {
                                 const w = parseFloat((document.getElementById('border-width') as HTMLInputElement).value);
                                 const c = (document.getElementById('border-color') as HTMLInputElement).value;
                                 updateSelectionBorder(['all'], { width: w, color: c, style: style as BorderStyleType });
                              }}
                              className="flex-1 py-1.5 border-r border-slate-200 last:border-0 hover:bg-slate-100/50 capitalize focus:bg-white focus:font-bold"
                            >{style}</button>
                       ))}
                   </div>
                   <div className="text-[10px] text-slate-400 mb-1">Apply to specific sides:</div>
                   <div className="flex gap-2">
                       {['top', 'right', 'bottom', 'left'].map(side => (
                           <button 
                                key={side}
                                onClick={() => {
                                    const w = parseFloat((document.getElementById('border-width') as HTMLInputElement).value);
                                    const c = (document.getElementById('border-color') as HTMLInputElement).value;
                                    updateSelectionBorder([side as any], { width: w, color: c, style: 'solid' }); // defaulting click to solid for side
                                 }}
                                 className="px-2 py-1 bg-white border border-slate-200 rounded hover:bg-slate-50 text-[10px] capitalize transition-colors"
                            >{side}</button>
                       ))}
                   </div>
                </div>
                
                {/* Structure Tools */}
                <div className="space-y-3">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase">Structure</h4>
                    <div className="flex flex-col gap-2">
                        <button onClick={mergeCells} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700 transition-colors"><LayoutGrid size={14}/> Merge Cells</button>
                        <button onClick={splitCells} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700 transition-colors"><LayoutGrid size={14}/> Split Cells</button>
                    </div>
                </div>
                
                {/* Row/Col Operations */}
                <div>
                   <div className="grid grid-cols-2 gap-2 mt-2">
                       <button onClick={() => addRow(startRow)} className="flex items-center gap-1 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700"><PlusSquare size={12}/> Add Row</button>
                       <button onClick={() => removeRow(startRow)} className="flex items-center gap-1 px-2 py-1.5 text-xs bg-white border border-red-200 text-red-600 rounded hover:bg-red-50"><MinusSquare size={12}/> Del Row</button>
                       <button onClick={() => addColumn(startCol)} className="flex items-center gap-1 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-700"><PlusSquare size={12}/> Add Col</button>
                       <button onClick={() => removeColumn(startCol)} className="flex items-center gap-1 px-2 py-1.5 text-xs bg-white border border-red-200 text-red-600 rounded hover:bg-red-50"><MinusSquare size={12}/> Del Col</button>
                   </div>
                </div>
            </div>
        </aside>
    );
}
