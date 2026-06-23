import React, { useState } from "react";
import { Eye, Edit2, Columns, RefreshCw, FileText, AlertCircle, Trash2 } from "lucide-react";
import { CollatedFile } from "../types";

interface DocumentPreviewProps {
  file: CollatedFile | null;
  onUpdateFile: (updated: CollatedFile) => void;
  onRemoveFile: (id: string) => void;
}

export function DocumentPreview({ file, onUpdateFile, onRemoveFile }: DocumentPreviewProps) {
  const [editingText, setEditingText] = useState("");
  const [activeTab, setActiveTab] = useState<"preview" | "edit">("preview");

  if (!file) {
    return (
      <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
        <FileText className="w-12 h-12 text-slate-350 stroke-[1.2] mb-3" />
        <h4 className="font-semibold text-slate-700 text-sm">No Document Selected</h4>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          Click on any file in the workspace queue to view, live-edit, adjust settings, and inspect parsed details before merging.
        </p>
      </div>
    );
  }

  // Handle Text/Word body changes
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    onUpdateFile({
      ...file,
      text,
      // If docx, we also represent text in basic preview HTML
      html: file.type === "docx" ? `<pre class="font-sans whitespace-pre-wrap">${text}</pre>` : file.html
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-100 flex flex-col h-full overflow-hidden min-h-[460px]">
      {/* File Header Details */}
      <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-blue-50 text-blue-600 p-2 rounded-lg font-mono text-xs font-semibold uppercase shrink-0">
            {file.type}
          </div>
          <div className="min-w-0">
            <h4 className="font-semibold text-slate-800 text-sm truncate" title={file.name}>
              {file.name}
            </h4>
            <p className="text-xs text-slate-400">
              {(file.size / 1024).toFixed(1)} KB • Type: <span className="capitalize">{file.type}</span>
            </p>
          </div>
        </div>

        {/* Edit controls for editable formats */}
        <div className="flex items-center gap-2">
          {(file.type === "docx" || file.type === "text") && (
            <div className="flex bg-slate-200/60 p-0.5 rounded-lg">
              <button
                type="button"
                id="btn-tab-preview"
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  activeTab === "preview" 
                    ? "bg-white text-slate-700 shadow-xs" 
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Doc View</span>
              </button>
              <button
                type="button"
                id="btn-tab-edit"
                onClick={() => setActiveTab("edit")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  activeTab === "edit" 
                    ? "bg-white text-slate-700 shadow-xs" 
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Wysiwyg Edit</span>
              </button>
            </div>
          )}

          <button
            type="button"
            id="btn-delete-preview"
            onClick={() => onRemoveFile(file.id)}
            title="Remove from project"
            className="p-1.5 rounded-lg border border-red-100 bg-red-50 hover:bg-red-100 text-red-650 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Preview Canvas */}
      <div className="flex-1 p-5 overflow-y-auto max-h-[500px]">
        {/* EDITING STATE */}
        {activeTab === "edit" && (file.type === "docx" || file.type === "text") ? (
          <div className="flex flex-col h-full gap-2.5">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-lg text-amber-700 text-xs border border-amber-150">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>You are editing the extracted text. This customized text is what will compile in the final PDF!</span>
            </div>
            <textarea
              id="raw-text-preview-editor"
              className="flex-1 w-full min-h-[300px] p-4 font-sans text-sm rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 outline-none resize-y text-slate-700 leading-relaxed"
              value={file.text || ""}
              onChange={handleTextChange}
              placeholder="Paste or write custom content to merge..."
            />
          </div>
        ) : (
          /* PREVIEW STATE */
          <div className="h-full">
            {/* PDF SPECIFIC CONTROLS */}
            {file.type === "pdf" && (
              <div className="space-y-4">
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <h5 className="font-semibold text-blue-900 text-xs mb-1 uppercase tracking-wider">COLLATE RANGE PREFERENCE</h5>
                  <p className="text-xs text-blue-700 mb-3">
                    Extract specific pages from this PDF to merge. Enter list of single pages or dashes e.g., <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-900 font-mono">1,3-5</code>. Or type <code className="bg-blue-100 px-1 py-0.5 rounded text-blue-900 font-mono">all</code>.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">PAGES TO EXTRACT</label>
                      <input
                        type="text"
                        id="pdf-range-input"
                        value={file.pdfSelectedRange || "all"}
                        onChange={(e) => onUpdateFile({ ...file, pdfSelectedRange: e.target.value })}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 bg-white"
                        placeholder="e.g. 1, 3, 5-8"
                      />
                    </div>
                    <div className="bg-white/80 p-3 rounded-lg border border-slate-100 flex justify-between items-center text-xs">
                      <span className="text-slate-500">Total detected pages:</span>
                      <span className="font-bold text-slate-800">{file.pdfPagesCount || 0} pages</span>
                    </div>
                  </div>
                </div>

                {/* PDF details summary */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-150">
                  <h5 className="font-semibold text-slate-700 text-xs mb-2">METADATA SUMMARY</h5>
                  <pre className="text-xs font-mono text-slate-600 leading-relaxed overflow-x-auto whitespace-pre-wrap bg-white p-3 rounded border border-slate-100">
                    {file.text || "No PDF properties indexed."}
                  </pre>
                </div>
              </div>
            )}

            {/* DOCX SECTION */}
            {file.type === "docx" && (
              <div className="font-sans text-sm text-slate-700 leading-relaxed space-y-4">
                <div 
                  className="prose prose-sm prose-slate max-w-none border border-slate-100 p-6 rounded-xl shadow-xs"
                  dangerouslySetInnerHTML={{ __html: file.html || "" }}
                />
              </div>
            )}

            {/* EXCEL SHEET SECTION */}
            {file.type === "xlsx" && (
              <div className="space-y-4">
                {file.xlsxSheets && file.xlsxSheets.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <label className="block text-[10px] font-bold text-slate-500">EXCEL SHEET FOCUS SELECTION</label>
                    <div className="flex flex-wrap gap-2">
                      {file.xlsxSheets.map((sheet) => (
                        <button
                          key={sheet}
                          type="button"
                          id={`sheet-tab-${sheet.replace(/\s+/g, '-')}`}
                          onClick={() => onUpdateFile({ ...file, xlsxSelectedSheet: sheet })}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                            file.xlsxSelectedSheet === sheet
                              ? "bg-slate-800 text-white border-transparent"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {sheet}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div 
                  className="prose prose-sm max-w-none border border-slate-100 rounded-xl p-5 overflow-auto shadow-xs bg-slate-50/30"
                  dangerouslySetInnerHTML={{ __html: file.html || "" }}
                />
              </div>
            )}

            {/* IMAGES SECTION */}
            {file.type === "image" && file.imagePreviewUrl && (
              <div className="flex flex-col items-center justify-center p-4 bg-slate-50 border rounded-xl overflow-hidden shadow-inner">
                <img
                  src={file.imagePreviewUrl}
                  alt={file.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[360px] object-contain rounded-lg shadow-md border"
                />
                <div className="w-full text-center mt-3 text-xs text-slate-400">
                  Image will resize dynamically to fit clean margins centrally on an A4/Letter size document page.
                </div>
              </div>
            )}

            {/* TEXT/MARKDOWN SECTION */}
            {file.type === "text" && (
              <div className="space-y-4">
                <div 
                  className="prose prose-sm max-w-none border border-slate-100 rounded-xl p-5 overflow-auto shadow-xs bg-slate-50/40"
                  dangerouslySetInnerHTML={{ __html: file.html || "" }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
