import React, { useRef } from 'react';
import { useTableData } from '../store/TableContext';
import { Undo, Redo, Download, Copy, FileJson, Image, Upload } from 'lucide-react';
import { exportToImage, exportToPdf, exportToHtml, copyToClipboard } from '../lib/exportUtils';
import toast from 'react-hot-toast';

export const Toolbar: React.FC = () => {
    const { undo, redo, canUndo, canRedo, table, loadTable } = useTableData();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                if (data.rows && data.cols && data.cells) {
                    loadTable(data);
                    toast.success('Project loaded successfully');
                } else {
                    toast.error('Invalid project file format');
                }
            } catch (err) {
                toast.error('Failed to parse JSON file');
            }
        };
        reader.readAsText(file);
        
        // Reset input
        e.target.value = '';
    };

    return (
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 shrink-0">
            <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
                    <div className="w-4 h-3 border-2 border-white"></div>
                </div>
                <span className="font-bold text-lg tracking-tight">Tabula<span className="text-indigo-600 italic">Pro</span></span>
                
                <div className="h-4 w-px bg-slate-300 mx-2"></div>
                
                <div className="flex gap-1">
                    <button 
                        onClick={undo} 
                        disabled={!canUndo}
                        className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 transition-colors" 
                        title="Undo"
                    ><Undo size={16}/></button>
                    <button 
                        onClick={redo} 
                        disabled={!canRedo}
                        className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 transition-colors" 
                        title="Redo"
                    ><Redo size={16}/></button>
                </div>
            </div>

            <div className="flex items-center space-x-3">
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded transition-colors flex items-center gap-1.5"
                    title="Import JSON Project"
                >
                    <Upload size={14} /> Import
                </button>
                <input type="file" ref={fileInputRef} onChange={handleImportJson} accept=".json" className="hidden" />

                <button 
                    onClick={() => {
                        toast.promise(copyToClipboard('exportable-table'), {
                            loading: 'Copying...',
                            success: 'Copied image to clipboard!',
                            error: 'Failed to copy'
                        });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded transition-colors flex items-center gap-1.5"
                >
                    <Copy size={14} /> Copy Image
                </button>

                <div className="relative group">
                    <button className="px-4 py-1.5 text-xs font-bold bg-indigo-600 text-white rounded shadow-sm hover:bg-indigo-700 transition-colors flex items-center gap-1.5">
                        <Download size={14} /> Export Table
                    </button>
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 py-1 font-sans">
                        <button onClick={() => exportToImage('exportable-table', 'png', 'table-export')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2">
                           <Image size={14} /> PNG Image
                        </button>
                        <button onClick={() => exportToImage('exportable-table', 'jpeg', 'table-export')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2">
                           <Image size={14} /> JPEG Image
                        </button>
                        <button onClick={() => exportToImage('exportable-table', 'svg', 'table-export')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2">
                           <Image size={14} /> SVG Vector
                        </button>
                        <button onClick={() => exportToPdf('exportable-table', 'table-export')} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2">
                           <Download size={14} /> PDF Document
                        </button>
                        <hr className="my-1 border-slate-200" />
                        <button onClick={() => exportToHtml(table)} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2">
                           <FileJson size={14} /> JSON Data
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

const LayoutGridIcon = ({ className, size }: { className?: string; size?: number }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M3 9h18" />
        <path d="M3 15h18" />
        <path d="M9 3v18" />
        <path d="M15 3v18" />
    </svg>
);
