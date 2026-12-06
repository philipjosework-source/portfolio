function escapeChatText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderChatInline(text: string): string {
  return escapeChatText(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/__(.+?)__/g, '<strong class="font-semibold">$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="px-1 font-mono">$1</code>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\*\*/g, '');
}

export function renderChatMarkdown(content: string): string {
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let listType: 'ol' | 'ul' | null = null;
  let listItems: string[] = [];

  const flushParagraph = (): void => {
    if (paragraph.length) {
      blocks.push(`<p class="mb-2">${paragraph.map(renderChatInline).join(' ')}</p>`);
      paragraph = [];
    }
  };

  const flushList = (): void => {
    if (listType && listItems.length) {
      const marker = listType === 'ol' ? 'list-decimal' : 'list-disc';
      blocks.push(
        `<${listType} class="my-2 space-y-1 pl-5 ${marker}">${listItems.join('')}</${listType}>`,
      );
    }
    listType = null;
    listItems = [];
  };

  for (const line of content.replace(/\r\n?/g, '\n').split('\n')) {
    const trimmedLine = line.trim();
    if (!trimmedLine) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = trimmedLine.match(/^#{1,6}\s+(.+?)\s*#*$/);
    const boldHeading = trimmedLine.match(/^\*\*(.+?)\*\*$/);
    const headingText = heading?.[1] ?? boldHeading?.[1];
    if (headingText !== undefined) {
      flushParagraph();
      flushList();
      blocks.push(`<h3 class="mb-2 mt-3 font-semibold">${renderChatInline(headingText)}</h3>`);
      continue;
    }

    const listItem = line.match(/^(\s*)([-+*]|\d+[.)])\s+(.+)$/);
    if (listItem) {
      flushParagraph();
      const itemType = /^\d/.test(listItem[2]) ? 'ol' : 'ul';
      if (listType !== itemType) {
        flushList();
        listType = itemType;
      }
      const indentation = listItem[1].length >= 2 ? ' class="ml-4"' : '';
      listItems.push(`<li${indentation}>${renderChatInline(listItem[3])}</li>`);
      continue;
    }

    flushList();
    paragraph.push(trimmedLine);
  }

  flushParagraph();
  flushList();
  return blocks.join('');
}
