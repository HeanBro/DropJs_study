import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="app-layout">
      <div className="app-layout__sidebar">
        <Sidebar />
      </div>
      <div className="app-layout__main">
        <div className="app-layout__header">
          <Header />
        </div>
        <main className="app-layout__content">
          {children}
        </main>
      </div>
    </div>
  );
}
