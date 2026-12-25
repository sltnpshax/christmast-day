'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch, getSseUrl } from '@/lib/api';
import { DEFAULT_STATE, STORAGE_KEY } from '@/lib/constants';

export function useTreeState() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [connected, setConnected] = useState(false);

  const persistLocal = useCallback((next) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_err) {}
  }, []);

  useEffect(() => {
    let active = true;
    let source = null;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && Array.isArray(cached.wishes)) {
          setState((prev) => ({ ...prev, ...cached }));
        }
      }
    } catch (_err) {}

    apiFetch('/api/state')
      .then((serverState) => {
        if (!active) return;
        setState(serverState);
        persistLocal(serverState);
        setConnected(true);
      })
      .catch(() => {
        if (active) setConnected(false);
      });

    try {
      source = new EventSource(getSseUrl());
      source.addEventListener('state', (ev) => {
        if (!active) return;
        try {
          const next = JSON.parse(ev.data);
          setState(next);
          persistLocal(next);
          setConnected(true);
        } catch (_err) {}
      });
      source.onerror = () => {
        if (active) setConnected(false);
      };
    } catch (_err) {}

    return () => {
      active = false;
      source?.close();
    };
  }, [persistLocal]);

  return { state, setState, connected, setConnected, persistLocal };
}
