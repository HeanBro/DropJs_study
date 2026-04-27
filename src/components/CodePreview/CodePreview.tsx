import { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-markup';
import './CodePreview.css';

interface CodePreviewProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
}

export default function CodePreview({ code, language = 'javascript', title, showLineNumbers = true }: CodePreviewProps) {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code, language]);

  return (
    <div className="code-preview">
      {title && (
        <div className="code-preview__header">
          <span className="code-preview__dots">
            <span className="code-preview__dot code-preview__dot--red" />
            <span className="code-preview__dot code-preview__dot--yellow" />
            <span className="code-preview__dot code-preview__dot--green" />
          </span>
          <span className="code-preview__title">{title}</span>
        </div>
      )}
      <div className={`code-preview__body ${showLineNumbers ? 'code-preview__body--numbered' : ''}`}>
        <pre>
          <code ref={codeRef} className={`language-${language}`}>
            {code.trim()}
          </code>
        </pre>
      </div>
    </div>
  );
}
