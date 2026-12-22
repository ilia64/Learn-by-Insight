import { marked } from 'marked';

export function scan(text) {
  const links = [], anchors = new Set(), headings = new Set();
  marked.walkTokens(marked.lexer(text), token => {
    if (['link','image'].includes(token.type)) links.push(token.href);
    if (token.type === 'heading') {
      const slug = token.text.toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu,'').replaceAll(' ','-');
      let id = slug;
      for (let i=1; headings.has(id); i++) id = slug + '-' + i;
      headings.add(id);
      anchors.add(id);
    }
    if (token.type === 'html') {
      for (const [,attr,value] of token.text.matchAll(/\s(id|href|src)=["']([^"']+)["']/gi)) {
        if (attr.toLowerCase() === 'id') anchors.add(value);
        else links.push(value);
      }
    }
  });
  return {links,anchors};
}
