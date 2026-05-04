/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TableProvider } from './store/TableContext';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { TableEditor } from './components/TableEditor';
import { Toaster } from 'react-hot-toast';

export default function App() {
  return (
    <TableProvider>
      <div className="h-screen w-screen flex flex-col bg-[#F1F5F9] text-[#1E293B] overflow-hidden font-sans select-none">
        <Toaster position="top-center" />
        <Toolbar />
        <div className="flex-1 flex overflow-hidden">
          <TableEditor />
          <Sidebar />
        </div>
      </div>
    </TableProvider>
  );
}
