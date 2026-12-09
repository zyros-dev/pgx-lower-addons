import React, { useRef } from 'react';
import { highlight } from '../lib/highlight';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const Editor: React.FC<Props> = ({ value, onChange }) => {
  const hl = useRef<HTMLPreElement>(null);
  const gut = useRef<HTMLDivElement>(null);
  const count = value.split('\n').length;
  const sync = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget;
    if (hl.current) {
      hl.current.scrollTop = t.scrollTop;
      hl.current.scrollLeft = t.scrollLeft;
    }
    if (gut.current) gut.current.style.transform = `translateY(${-t.scrollTop}px)`;
  };
  return (
    <div className="body">
      <div className="gut" aria-hidden="true">
        <div ref={gut}>{Array.from({ length: count }, (_, i) => i + 1).join('\n')}</div>
      </div>
      <div className="stack">
        <pre className="hl" ref={hl} aria-hidden="true">
          {highlight(value).map((s, i) => (s.cls ? <span key={i} className={s.cls}>{s.text}</span> : s.text))}
          {'\n'}
        </pre>
        <textarea
          aria-label="SQL query"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={sync}
          wrap="off"
        />
      </div>
    </div>
  );
};

export default Editor;
