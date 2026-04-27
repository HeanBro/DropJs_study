import { useState, useCallback, useRef, useEffect } from 'react';

export interface LogEvent {
  id: string;
  timestamp: number;
  type: 'mouse' | 'touch' | 'pointer' | 'physics' | 'lifecycle' | 'system';
  eventName: string;
  payload: Record<string, any>;
}

export function useEventLogger(maxLogs = 100) {
  const [logs, setLogs] = useState<LogEvent[]>([]);

  const addLog = useCallback((
    type: LogEvent['type'], 
    eventName: string, 
    payload: Record<string, any> = {}
  ) => {
    setLogs(prev => {
      const newLog: LogEvent = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: performance.now(),
        type,
        eventName,
        payload
      };
      
      const nextLogs = [newLog, ...prev];
      if (nextLogs.length > maxLogs) {
        nextLogs.pop(); // Keep only maxLogs
      }
      return nextLogs;
    });
  }, [maxLogs]);

  const clearLogs = useCallback(() => setLogs([]), []);

  return { logs, addLog, clearLogs };
}
