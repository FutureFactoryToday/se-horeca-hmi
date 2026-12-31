import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import type { ParameterValues } from '../types';

export function useParameters() {
  const [params, setParams] = useState<ParameterValues | null>(null);

  useEffect(() => {
    invoke<ParameterValues>('get_current_values')
      .then(setParams)
      .catch((e) => console.error('get_current_values:', e));
  }, []);

  useEffect(() => {
    let unlisten: (() => void) | null = null;
    listen<ParameterValues>('parameters-changed', (event) => {
      setParams(event.payload);
    }).then((f) => {
      unlisten = f;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const update = async (next: ParameterValues): Promise<ParameterValues | null> => {
    try {
      return await invoke<ParameterValues>('set_current_values', { values: next });
    } catch (e) {
      console.error('set_current_values:', e);
      return null;
    }
  };

  return { params, update };
}