import { parseDocument } from 'htmlparser2';

type HtmlNode = ReturnType<typeof parseDocument>['children'][number];

const elements = new Set([
  'a', 'b', 'blockquote', 'br', 'caption', 'code', 'col', 'colgroup', 'del', 'div', 'em',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'li', 'ol', 'p', 'pre',
  's', 'span', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th',
  'thead', 'tr', 'u', 'ul',
]);
const voidElements = new Set(['br', 'col', 'hr', 'img']);
const discard = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'textarea',
  'template', 'noscript', 'xmp', 'plaintext', 'noembed', 'noframes',
]);

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!);
}

function safeUrl(value: string, image: boolean) {
  const url = value.trim();
  if (!url || /[\u0000-\u0020\u007f\\]/.test(url)) return false;
  if (url.startsWith('//')) return false;

  const protocol = /^[a-z][a-z\d+.-]*:/i.exec(url)?.[0].toLowerCase();
  if (!protocol) return true;
  return protocol === 'https:' || protocol === 'http:' ||
    (!image && (protocol === 'mailto:' || protocol === 'tel:'));
}

function formatStyle(value: string) {
  return value.split(';').map((declaration) => declaration.trim()).filter((declaration) =>
    /^(?:color:\s*(?:#[0-9a-f]{3,8}|[a-z]+)|font-size:\s*\d{1,2}px|text-align:\s*(?:left|center|right|justify))$/i.test(declaration),
  ).join('; ');
}

function attributes(element: string, values: Record<string, string>) {
  const output: string[] = [];
  const append = (name: string, value: string) => output.push(` ${name}="${escapeHtml(value)}"`);

  for (const [name, value] of Object.entries(values)) {
    if ((element === 'a' && name === 'href') || (element === 'img' && name === 'src')) {
      if (safeUrl(value, element === 'img')) append(name, value.trim());
    } else if (name === 'title' || (element === 'img' && name === 'alt')) {
      append(name, value);
    } else if (
      ((element === 'img' && (name === 'width' || name === 'height')) ||
        ((element === 'td' || element === 'th') && (name === 'rowspan' || name === 'colspan')) ||
        (element === 'ol' && name === 'start')) && /^\d{1,4}$/.test(value)
    ) {
      append(name, value);
    } else if (name === 'style') {
      const style = formatStyle(value);
      if (style) append('style', style);
    }
  }
  return output.join('');
}

function render(node: HtmlNode, depth: number): string {
  if (node.type === 'text') return escapeHtml(node.data);
  if (node.type !== 'tag' || discard.has(node.name) || depth > 100) return '';

  const children = node.children.map((child) => render(child, depth + 1)).join('');
  if (!elements.has(node.name)) return children;

  const tag = `<${node.name}${attributes(node.name, node.attribs)}>`;
  return voidElements.has(node.name) ? tag : `${tag}${children}</${node.name}>`;
}

export function sanitizeRichText(value: string): string {
  return parseDocument(value).children.map((node) => render(node, 0)).join('');
}

export function sanitizeRichTextField(value: FormDataEntryValue | null) {
  if (value === null) return null;
  return typeof value === 'string' ? sanitizeRichText(value) : '';
}
