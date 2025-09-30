import { useRef, useState, useEffect } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import { BlockMenu } from './BlockMenu';
import { CalloutBlock } from './blocks/CalloutBlock';
import { ToggleBlock } from './blocks/ToggleBlock';
import { ImageBlock } from './blocks/ImageBlock';
import { VideoBlock } from './blocks/VideoBlock';
import { CodeBlockAdvanced } from './blocks/CodeBlockAdvanced';
import { cn } from '@/lib/utils';
import type { Block as BlockType } from '@/types/notion';
import { Checkbox } from '@/components/ui/checkbox';
import { GripVertical, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BlockProps {
  block: BlockType;
}

export const Block = ({ block }: BlockProps) => {
  const { updateBlock, deleteBlock, moveBlockUp, moveBlockDown, addBlock } = useNotionStore();
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (contentRef.current && block.content) {
      contentRef.current.textContent = block.content;
    }
  }, [block.id]);

  const handleContentChange = () => {
    if (contentRef.current) {
      const newContent = contentRef.current.textContent || '';
      updateBlock(block.id, { content: newContent });

      // Check for slash command
      if (newContent.startsWith('/')) {
        const rect = contentRef.current.getBoundingClientRect();
        setMenuPosition({ x: rect.left, y: rect.bottom });
        setShowMenu(true);
      } else {
        setShowMenu(false);
      }
    }
  };

  // Renderizar blocos especiais
  if (block.type === 'callout') {
    return <CalloutBlock block={block} />;
  }

  if (block.type === 'toggle') {
    return <ToggleBlock block={block} />;
  }

  if (block.type === 'image') {
    return <ImageBlock block={block} />;
  }

  if (block.type === 'video') {
    return <VideoBlock block={block} />;
  }

  if (block.type === 'code') {
    return <CodeBlockAdvanced block={block} />;
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addBlock();
      setShowMenu(false);
    }

    if (e.key === 'Backspace' && !block.content) {
      e.preventDefault();
      deleteBlock(block.id);
    }

    if (e.key === 'Escape') {
      setShowMenu(false);
    }
  };

  const handleMenuSelect = (newType: string) => {
    updateBlock(block.id, { type: newType as BlockType['type'], content: '' });
    setShowMenu(false);
    setTimeout(() => contentRef.current?.focus(), 0);
  };

  const getBlockClassName = () => {
    const baseClass = 'outline-none min-h-[28px] py-1 px-0.5';
    
    switch (block.type) {
      case 'h1':
        return cn(baseClass, 'text-3xl font-bold mt-6 mb-2');
      case 'h2':
        return cn(baseClass, 'text-2xl font-bold mt-4 mb-1');
      case 'h3':
        return cn(baseClass, 'text-xl font-bold mt-3 mb-1');
      case 'bullet':
        return cn(baseClass, 'pl-6 relative before:content-["•"] before:absolute before:left-2');
      case 'numbered':
        return cn(baseClass, 'pl-6');
      case 'quote':
        return cn(baseClass, 'pl-4 border-l-4 border-foreground italic text-muted-foreground');
      case 'code':
        return cn(baseClass, 'font-mono bg-muted p-4 rounded text-sm whitespace-pre');
      case 'divider':
        return 'h-px bg-border my-4';
      default:
        return baseClass;
    }
  };

  if (block.type === 'divider') {
    return (
      <div
        className="relative group"
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <div className={cn(
          'absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full flex items-center gap-1 pr-2 opacity-0 group-hover:opacity-100 transition-opacity',
          showActions && 'opacity-100'
        )}>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => deleteBlock(block.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
        <div className={getBlockClassName()} />
      </div>
    );
  }

  if (block.type === 'todo') {
    return (
      <div
        className="relative group flex items-start gap-2 py-1 notion-hover rounded px-1"
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <div className={cn(
          'absolute left-0 top-1 -translate-x-full flex items-center gap-1 pr-2 opacity-0 group-hover:opacity-100 transition-opacity',
          showActions && 'opacity-100'
        )}>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => deleteBlock(block.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => moveBlockUp(block.id)}
          >
            <ArrowUp className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => moveBlockDown(block.id)}
          >
            <ArrowDown className="h-3 w-3" />
          </Button>
        </div>
        
        <Checkbox
          checked={block.checked}
          onCheckedChange={(checked) => updateBlock(block.id, { checked: !!checked })}
          className="mt-1.5"
        />
        <div
          ref={contentRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleContentChange}
          onKeyDown={handleKeyDown}
          className={cn(
            'flex-1 outline-none min-h-[28px]',
            block.checked && 'line-through text-muted-foreground'
          )}
          data-placeholder="To-do"
        />
        {showMenu && (
          <BlockMenu
            position={menuPosition}
            onSelect={handleMenuSelect}
            onClose={() => setShowMenu(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className="relative group notion-hover rounded px-1"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={cn(
        'absolute left-0 top-1 -translate-x-full flex items-center gap-1 pr-2 opacity-0 group-hover:opacity-100 transition-opacity',
        showActions && 'opacity-100'
      )}>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={() => deleteBlock(block.id)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={() => moveBlockUp(block.id)}
        >
          <ArrowUp className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={() => moveBlockDown(block.id)}
        >
          <ArrowDown className="h-3 w-3" />
        </Button>
      </div>
      
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleContentChange}
        onKeyDown={handleKeyDown}
        className={getBlockClassName()}
        data-placeholder='Digite "/" para comandos'
      />
      
      {showMenu && (
        <BlockMenu
          position={menuPosition}
          onSelect={handleMenuSelect}
          onClose={() => setShowMenu(false)}
          searchQuery={block.content}
        />
      )}
    </div>
  );
};
