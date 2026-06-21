import { Bold, Heading2, Image, Italic, Link, List, ListOrdered, Quote } from 'lucide-react';
import { useEffect, useRef } from 'react';

const tools = [
  { command: 'bold', icon: Bold, label: 'Bold' },
  { command: 'italic', icon: Italic, label: 'Italic' },
  { command: 'formatBlock', value: 'H2', icon: Heading2, label: 'Heading' },
  { command: 'insertUnorderedList', icon: List, label: 'Bullet list' },
  { command: 'insertOrderedList', icon: ListOrdered, label: 'Numbered list' },
  { command: 'formatBlock', value: 'BLOCKQUOTE', icon: Quote, label: 'Quote' }
];

export default function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const runCommand = (tool) => {
    document.execCommand(tool.command, false, tool.value || null);
    editorRef.current?.focus();
    onChange(editorRef.current?.innerHTML || '');
  };

  const addLink = () => {
    const url = window.prompt('URL');
    if (!url) return;
    document.execCommand('createLink', false, url);
    onChange(editorRef.current?.innerHTML || '');
  };

  const addImage = () => {
    const url = window.prompt('Image URL');
    if (!url) return;
    document.execCommand('insertImage', false, url);
    onChange(editorRef.current?.innerHTML || '');
  };

  return (
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-slate-800">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={`${tool.command}-${tool.value || ''}`}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              onClick={() => runCommand(tool)}
              className="icon-btn h-9 w-9"
            >
              <Icon size={16} />
            </button>
          );
        })}
        <button type="button" title="Link" aria-label="Link" onClick={addLink} className="icon-btn h-9 w-9">
          <Link size={16} />
        </button>
        <button type="button" title="Image" aria-label="Image" onClick={addImage} className="icon-btn h-9 w-9">
          <Image size={16} />
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        className="min-h-72 px-4 py-3 text-sm leading-7 outline-none"
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
      />
    </div>
  );
}
