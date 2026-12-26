import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  RemoveFormatting,
  Underline,
} from 'lucide-react';
import { uploadMediaImage } from '../../services/adminService';

const FONTS = [
  { label: 'Default (Inter)', value: 'Inter, sans-serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Georgia (Serif)', value: 'Georgia, serif' },
  { label: 'Monospace', value: 'Courier New, monospace' },
];

const SIZES = [
  { label: 'Small', value: '2' },
  { label: 'Normal', value: '3' },
  { label: 'Medium', value: '4' },
  { label: 'Large', value: '5' },
];

export default function RichTextEditor({ value = '', onChange, placeholder }) {
  const editorRef = useRef(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command, arg = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, arg);
    onChange(editorRef.current.innerHTML);
  };

  const handleInsertImageFile = async (file) => {
    if (!file) return;
    setUploadingImg(true);
    const { url } = await uploadMediaImage(file, 'descriptions');
    setUploadingImg(false);
    if (url && editorRef.current) {
      editorRef.current.focus();
      document.execCommand(
        'insertHTML',
        false,
        `<img src="${url}" alt="Specification" style="max-width:100%;height:auto;border-radius:8px;margin:8px 0;" />`
      );
      onChange(editorRef.current.innerHTML);
    }
  };

  const handlePaste = async (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((item) => item.type.startsWith('image/'));
    if (imgItem) {
      e.preventDefault();
      const file = imgItem.getAsFile();
      if (file) await handleInsertImageFile(file);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-navy-600 focus-within:ring-2 focus-within:ring-navy-100">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-2">
        <select
          aria-label="Font family"
          defaultValue="Inter, sans-serif"
          onChange={(e) => exec('fontName', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none"
        >
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Font size"
          defaultValue="3"
          onChange={(e) => exec('fontSize', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none"
        >
          {SIZES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <div className="mx-1 h-4 w-px bg-slate-200" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec('bold');
          }}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Bold"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec('italic');
          }}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Italic"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec('underline');
          }}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Underline"
        >
          <Underline className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec('insertUnorderedList');
          }}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Bullet List"
        >
          <List className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec('insertOrderedList');
          }}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Numbered List"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>

        <label
          className="inline-flex items-center gap-1 rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Insert Image into Description"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          {uploadingImg && <span className="text-[10px] font-semibold">...</span>}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleInsertImageFile(file);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec('removeFormat');
          }}
          className="ml-auto rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer"
          title="Clear Formatting"
        >
          <RemoveFormatting className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Editable Content Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder || 'Write product description or bullet points...'}
        onPaste={handlePaste}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="rich-content min-h-[140px] max-h-64 overflow-y-auto px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none"
      />
    </div>
  );
}
