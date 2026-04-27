import type { ReactNode } from 'react';
import './DemoContainer.css';

interface DemoContainerProps {
  title: string;
  description?: string;
  children: ReactNode;
  height?: string;
}

export default function DemoContainer({ title, description, children, height = '300px' }: DemoContainerProps) {
  return (
    <div className="demo-container" id={`demo-${title.replace(/\s+/g, '-').toLowerCase()}`}>
      <div className="demo-container__header">
        <div className="demo-container__badge">🎮 交互演示</div>
        <h4 className="demo-container__title">{title}</h4>
        {description && <p className="demo-container__desc">{description}</p>}
      </div>
      <div className="demo-container__canvas" style={{ minHeight: height }}>
        {children}
      </div>
    </div>
  );
}
