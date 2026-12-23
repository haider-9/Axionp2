'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEditor, useEditorState, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { useEffect, useRef } from 'react';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Undo,
  Redo,
  Link as LinkIcon,
  Image as ImageIcon,
  Palette,
  RemoveFormatting,
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-brand underline',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto',
        },
      }),
      TextStyle,
      Color,
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[300px] p-4',
        placeholder: placeholder || 'Start typing...',
      },
    },
  });

  const heading = useEditorState({
    editor,
    selector: ({ editor }) => String(editor?.getAttributes('heading').level ?? 0),
  });
  const returnToEditor = useRef(false);
  const headingMenuOpen = useRef(false);

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) {
    return null;
  }

  const addLink = () => {
    const url = window.prompt('Enter URL:');
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const addImage = () => {
    const url = window.prompt('Enter image URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const setColor = () => {
    const color = window.prompt('Enter color (hex, rgb, or color name):');
    if (color) {
      editor.chain().focus().setColor(color).run();
    }
  };
const changeFontSize = (delta: number) => {
  if (!editor) return;

  // Get the current selection's font-size (if any)
  const marks = editor.getAttributes('textStyle');
  const currentSize = marks.style
    ? parseInt((marks.style.match(/font-size:\s*(\d+)px/) || [])[1] || '16')
    : 16;

  const newSize = Math.max(8, Math.min(72, currentSize + delta)); // limit 8-72px

  editor
    .chain()
    .focus()
    .setMark('textStyle', {
      style: `font-size: ${newSize}px;`,
    })
    .run();
};

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-gray-300 p-2 flex flex-wrap gap-1 bg-gray-50">
        {/* Undo/Redo */}
        <button
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="p-2 rounded hover:bg-gray-200 disabled:opacity-50"
          title="Undo"
        >
          <Undo size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="p-2 rounded hover:bg-gray-200 disabled:opacity-50"
          title="Redo"
        >
          <Redo size={16} />
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1" />

        {/* Headings */}
        <Select
          value={heading ?? '0'}
          onOpenChange={(open) => { headingMenuOpen.current = open; }}
          onValueChange={(value) => {
            if (value === '0') editor.commands.setParagraph();
            else editor.commands.setHeading({ level: Number(value) as 1 | 2 | 3 | 4 | 5 | 6 });
            if (headingMenuOpen.current) returnToEditor.current = true;
            else editor.commands.focus();
          }}
        >
          <SelectTrigger size="sm" aria-label="Paragraph or heading">
            <SelectValue />
          </SelectTrigger>
          <SelectContent onCloseAutoFocus={(event) => {
            if (!returnToEditor.current) return;
            event.preventDefault();
            returnToEditor.current = false;
            editor.commands.focus();
          }}>
            <SelectItem value="0">Paragraph</SelectItem>
            {[1, 2, 3, 4, 5, 6].map((level) => (
              <SelectItem key={level} value={String(level)}>Heading {level}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="w-px h-6 bg-gray-300 mx-1" />

        {/* Text Formatting */}
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-gray-200 ${editor.isActive('bold') ? 'bg-gray-300' : ''}`}
          title="Bold"
        >
          <Bold size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-gray-200 ${editor.isActive('italic') ? 'bg-gray-300' : ''}`}
          title="Italic"
        >
          <Italic size={16} />
        </button>
        <button onClick={setColor} className="p-2 rounded hover:bg-gray-200" title="Text Color">
          <Palette size={16} />
        </button>
        <button
          onClick={() => changeFontSize(-2)}
          className="p-2 rounded hover:bg-gray-200"
          title="Decrease Font Size"
        >
          A-
        </button>
        <button
          onClick={() => changeFontSize(2)}
          className="p-2 rounded hover:bg-gray-200"
          title="Increase Font Size"
        >
          A+
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1" />

        {/* Lists */}
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-gray-200 ${editor.isActive('bulletList') ? 'bg-gray-300' : ''}`}
          title="Bullet List"
        >
          <List size={16} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-gray-200 ${editor.isActive('orderedList') ? 'bg-gray-300' : ''}`}
          title="Numbered List"
        >
          <ListOrdered size={16} />
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1" />

        {/* Insert Elements */}
        <button onClick={addLink} className="p-2 rounded hover:bg-gray-200" title="Add Link">
          <LinkIcon size={16} />
        </button>
        <button onClick={addImage} className="p-2 rounded hover:bg-gray-200" title="Add Image">
          <ImageIcon size={16} />
        </button>

        <div className="w-px h-6 bg-gray-300 mx-1" />

        {/* Remove Formatting */}
        <button
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          className="p-2 rounded hover:bg-gray-200"
          title="Remove Formatting"
        >
          <RemoveFormatting size={16} />
        </button>
      </div>

      {/* Editor Content */}
      <div className="min-h-[300px] bg-white">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
