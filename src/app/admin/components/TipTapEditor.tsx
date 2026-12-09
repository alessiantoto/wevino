"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Heading2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface TipTapEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 p-2 bg-slate-50 border-b border-slate-200 shrink-0">
      <button
        onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }}
        className={cn(
          "p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors",
          editor.isActive('heading', { level: 2 }) && "bg-slate-200 text-slate-900"
        )}
        title="Titre"
      >
        <Heading2 size={16} />
      </button>
      <div className="w-px h-4 bg-slate-300 mx-1" />
      <button
        onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
        className={cn(
          "p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors",
          editor.isActive('bold') && "bg-slate-200 text-slate-900"
        )}
        title="Gras"
      >
        <Bold size={16} />
      </button>
      <button
        onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
        className={cn(
          "p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors",
          editor.isActive('italic') && "bg-slate-200 text-slate-900"
        )}
        title="Italique"
      >
        <Italic size={16} />
      </button>
      <div className="w-px h-4 bg-slate-300 mx-1" />
      <button
        onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBulletList().run(); }}
        className={cn(
          "p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors",
          editor.isActive('bulletList') && "bg-slate-200 text-slate-900"
        )}
        title="Liste à puces"
      >
        <List size={16} />
      </button>
      <button
        onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleOrderedList().run(); }}
        className={cn(
          "p-2 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors",
          editor.isActive('orderedList') && "bg-slate-200 text-slate-900"
        )}
        title="Liste numérotée"
      >
        <ListOrdered size={16} />
      </button>
    </div>
  );
};

export function TipTapEditor({ value, onChange }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'prose prose-sm prose-slate max-w-none w-full min-h-[120px] max-h-[300px] overflow-y-auto px-4 py-3 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col focus-within:border-[#4A5D23] focus-within:ring-1 focus-within:ring-[#4A5D23]/20 shadow-sm transition-all">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} className="flex-1" />
    </div>
  );
}
