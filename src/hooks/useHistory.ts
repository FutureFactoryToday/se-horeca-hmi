import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import type { HistoryCurrent } from '../types';

export function useHistory() {
  const [history, setHistory] = useState<HistoryCurrent | null>(null);

  useEffect(() => {
    invoke<HistoryCurrent>('get_history')
      .then(setHistory)
      .catch((e) => console.error('get_history:', e));
  }, []);

  useEffect(() => {
    let unlisten: (() => void) | null = null;
    listen<HistoryCurrent>('history-changed', (event) => {
      setHistory(event.payload);
    }).then((f) => {
      unlisten = f;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  return { history };
}