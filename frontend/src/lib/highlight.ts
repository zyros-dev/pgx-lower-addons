const KEYWORDS = new Set([
  'select', 'from', 'where', 'group', 'by', 'order', 'having', 'as', 'and', 'or', 'not', 'in', 'exists', 'between',
  'like', 'join', 'inner', 'left', 'right', 'outer', 'on', 'case', 'when', 'then', 'else', 'end', 'limit', 'date',
  'interval', 'distinct', 'with', 'union', 'all', 'is', 'null', 'asc', 'desc', 'extract', 'substring', 'for', 'view',
]);
const FUNCS = new Set(['sum', 'avg', 'count', 'min', 'max']);

export interface Span {
  text: string;
  cls: string;
}

const TOKEN_SRC = /('(?:[^']|'')*'?)|(--[^\n]*)|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z_0-9]*)|(\s+|.)/g;

export function highlight(sql: string): Span[] {
  const out: Span[] = [];
  const re = new RegExp(TOKEN_SRC.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(sql)) !== null) {
    const [text, str, comment, num, word] = m;
    let cls = '';
    if (str) cls = 's';
    else if (comment) cls = 'cm';
    else if (num) cls = 'c';
    else if (word) {
      const w = word.toLowerCase();
      if (KEYWORDS.has(w)) cls = 'k';
      else if (FUNCS.has(w)) cls = 'f';
    }
    out.push({ text, cls });
  }
  return out;
}
