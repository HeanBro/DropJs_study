import React, { useState } from 'react';
import DemoContainer from '../../components/DemoContainer/DemoContainer';
import CodePreview from '../../components/CodePreview/CodePreview';
import { useProgress } from '../../context/ProgressContext';
import EventLogger from '../../components/TeachingHelpers/EventLogger';
import { useEventLogger } from '../../components/TeachingHelpers/useEventLogger';
import './L4_FileUpload.css';

interface FileNode {
  name: string;
  isDirectory: boolean;
  size?: number;
  type?: string;
  children?: FileNode[];
}

function DemoFileUpload() {
  const { logs, addLog, clearLogs } = useEventLogger(15);
  const [isOver, setIsOver] = useState(false);
  const [nodes, setNodes] = useState<FileNode[]>([]);

  // Recursively read directory entries
  const readEntry = async (entry: FileSystemEntry): Promise<FileNode> => {
    if (entry.isFile) {
      const file = await new Promise<File>((resolve) => (entry as FileSystemFileEntry).file(resolve));
      return { name: file.name, isDirectory: false, size: file.size, type: file.type };
    } else if (entry.isDirectory) {
      const dirReader = (entry as FileSystemDirectoryEntry).createReader();
      const entries = await new Promise<FileSystemEntry[]>((resolve) => dirReader.readEntries(resolve));
      const children = await Promise.all(entries.map(readEntry));
      return { name: entry.name, isDirectory: true, children };
    }
    return { name: 'Unknown', isDirectory: false };
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isOver) setIsOver(true);
  };

  const onDragLeave = () => {
    setIsOver(false);
  };

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    
    addLog('lifecycle', 'drop', { files: e.dataTransfer.files.length });

    const items = Array.from(e.dataTransfer.items);
    if (items.length === 0) return;

    try {
      const parsedNodes: FileNode[] = [];
      for (const item of items) {
        // Modern File System Access API approach
        const entry = item.webkitGetAsEntry();
        if (entry) {
          addLog('system', 'parsing entry', { name: entry.name });
          parsedNodes.push(await readEntry(entry));
        }
      }
      setNodes(parsedNodes);
      addLog('system', 'parse complete');
    } catch (err) {
      addLog('system', 'error parsing files');
    }
  };

  const renderNode = (node: FileNode, depth = 0) => {
    return (
      <div key={node.name + depth} className="file-node" style={{ paddingLeft: depth * 16 }}>
        <div className="file-node-row">
          <span className="file-icon">{node.isDirectory ? '📁' : '📄'}</span>
          <span className="file-name">{node.name}</span>
          {!node.isDirectory && node.size !== undefined && (
            <span className="file-size">{(node.size / 1024).toFixed(1)} KB</span>
          )}
        </div>
        {node.children && (
          <div className="file-children">
            {node.children.map(child => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="demo-layout">
      <div className="demo-canvas file-canvas">
        <div 
          className={`file-dropzone glass ${isOver ? 'active' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          {nodes.length === 0 ? (
            <div className="dropzone-empty">
              <div className="dropzone-icon">📥</div>
              <div className="dropzone-text">拖拽文件或文件夹到此区域</div>
            </div>
          ) : (
            <div className="file-tree">
              {nodes.map(n => renderNode(n))}
            </div>
          )}
        </div>
      </div>
      <div className="demo-logger">
        <EventLogger logs={logs} onClear={clearLogs} height="350px" />
      </div>
    </div>
  );
}

export default function L4_FileUpload() {
  const { dispatch } = useProgress();

  return (
    <div className="lesson-page animate-fade-in masterclass-page">
      <div className="lesson-page__header">
        <span className="badge badge--level-4">🟠 专家与底层</span>
        <h1 className="lesson-page__title">文件探针：目录树提取</h1>
        <p className="lesson-page__desc">
          前端拖拽最硬核的场景之一：网盘。当用户把一整个文件夹从 Mac Finder 拖到网页上时，仅仅使用 <code>e.dataTransfer.files</code> 只能拿到第一层文件。本节我们将使用 <code>FileSystemEntry API</code> 编写一个文件系统探针，递归提取整个目录树。
        </p>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">📖 [模块 1] 突破沙盒：webkitGetAsEntry</h2>
        <div className="lesson-section__content">
          <p>
            浏览器是一个严密的沙盒系统，默认不允许你读取用户硬盘。但在拖拽这一瞬间，用户等于赋予了你“被拖拽对象”的临时读取权限。
          </p>
          <ul className="flip-list">
            <li><strong>普通读取</strong>：<code>e.dataTransfer.files</code> 只能读单个文件。</li>
            <li><strong>深度读取</strong>：使用 <code>e.dataTransfer.items[0].webkitGetAsEntry()</code>。如果它是一个目录 (<code>isDirectory</code>)，你就可以调用 <code>createReader()</code>，递归向下遍历用户的整个文件夹结构！</li>
          </ul>
        </div>

        <DemoContainer title="网盘目录探测器" description="尝试从你的电脑桌面上，把一个包含子文件夹的目录拖到下面的区域。注意观察它是如何把整个文件树都读取出来的。">
          <DemoFileUpload />
        </DemoContainer>
      </div>

      <div className="lesson-section">
        <h2 className="lesson-section__title">💻 递归文件探针代码</h2>
        <CodePreview
          title="directory-reader.ts"
          language="typescript"
          code={`async function readEntry(entry) {
  if (entry.isFile) {
    // 递归基：是文件，直接返回文件对象
    const file = await new Promise(res => entry.file(res));
    return { name: file.name, size: file.size, isDirectory: false };
    
  } else if (entry.isDirectory) {
    // 递归：是目录，创建 Reader 继续向下挖
    const dirReader = entry.createReader();
    const entries = await new Promise(res => dirReader.readEntries(res));
    
    // Promise.all 并发读取所有子节点
    const children = await Promise.all(entries.map(readEntry));
    return { name: entry.name, isDirectory: true, children };
  }
}

// 在 Drop 事件中调用
const entry = e.dataTransfer.items[0].webkitGetAsEntry();
const tree = await readEntry(entry);`}
        />
      </div>

      <div style={{ marginTop: 'var(--space-8)' }}>
        <button
          className="btn btn--success"
          onClick={() => dispatch({ type: 'COMPLETE_LESSON', lessonId: 'l4-file-upload' })}
        >
          ✅ 标记为已精通
        </button>
      </div>
    </div>
  );
}
