import { useState, useEffect } from 'react';
import './TestRunner.css';

export interface TestCase {
  name: string;
  fn: () => void | Promise<void>;
}

export interface TestSuite {
  id: string;
  title: string;
  description: string;
  tests: TestCase[];
}

interface TestRunnerProps {
  suite: TestSuite;
  onComplete?: (passed: boolean) => void;
}

export default function TestRunner({ suite, onComplete }: TestRunnerProps) {
  const [results, setResults] = useState<Record<number, 'pending' | 'running' | 'passed' | 'failed'>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState<{ passed: number; failed: number; total: number } | null>(null);

  const runTests = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setResults({});
    setErrors({});
    setSummary(null);

    let passedCount = 0;
    let failedCount = 0;

    for (let i = 0; i < suite.tests.length; i++) {
      setResults(prev => ({ ...prev, [i]: 'running' }));
      // 模拟一点延迟，让动画更好看
      await new Promise(r => setTimeout(r, 400));
      
      try {
        await suite.tests[i].fn();
        setResults(prev => ({ ...prev, [i]: 'passed' }));
        passedCount++;
      } catch (err: any) {
        setResults(prev => ({ ...prev, [i]: 'failed' }));
        setErrors(prev => ({ ...prev, [i]: err.message || String(err) }));
        failedCount++;
      }
    }

    setSummary({ passed: passedCount, failed: failedCount, total: suite.tests.length });
    setIsRunning(false);
    if (onComplete) {
      onComplete(failedCount === 0);
    }
  };

  return (
    <div className="test-runner">
      <div className="test-runner__header">
        <div className="test-runner__info">
          <h3>🧪 单元测试: {suite.title}</h3>
          <p>{suite.description}</p>
        </div>
        <button 
          className={`btn ${isRunning ? 'btn--secondary' : 'btn--primary'}`} 
          onClick={runTests} 
          disabled={isRunning}
        >
          {isRunning ? '运行中...' : '▶ 运行测试'}
        </button>
      </div>

      <div className="test-runner__body">
        {suite.tests.map((test, index) => {
          const status = results[index] || 'pending';
          return (
            <div key={index} className={`test-case test-case--${status}`}>
              <div className="test-case__header">
                <span className="test-case__icon">
                  {status === 'pending' && '⚪'}
                  {status === 'running' && <span className="spinner">⚙️</span>}
                  {status === 'passed' && '✅'}
                  {status === 'failed' && '❌'}
                </span>
                <span className="test-case__name">{test.name}</span>
                {status !== 'pending' && <span className="test-case__status-text">{status.toUpperCase()}</span>}
              </div>
              {status === 'failed' && errors[index] && (
                <div className="test-case__error">
                  <code>{errors[index]}</code>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {summary && (
        <div className={`test-runner__summary ${summary.failed === 0 ? 'summary--success' : 'summary--error'}`}>
          <div className="summary__title">测试结果: {summary.failed === 0 ? '全数通过 🎉' : '部分失败'}</div>
          <div className="summary__stats">
            <span>总计: {summary.total}</span>
            <span className="stat--passed">通过: {summary.passed}</span>
            <span className="stat--failed">失败: {summary.failed}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function expectEqual(actual: any, expected: any, message?: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(message || `Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
  }
}

export function expectTrue(condition: boolean, message?: string) {
  if (!condition) {
    throw new Error(message || 'Expected true but got false');
  }
}
