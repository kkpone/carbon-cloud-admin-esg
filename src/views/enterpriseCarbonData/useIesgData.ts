import { useEffect, useState } from 'react';

export function useIesgData<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<{
    data?: T;
    loading: boolean;
    error?: string;
    loadedBy?: typeof load;
  }>({ loading: true });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, loadedBy: load });
    load(controller.signal).then(
      data => {
        if (!controller.signal.aborted)
          setState({ data, loading: false, loadedBy: load });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            loading: false,
            error: error instanceof Error ? error.message : '请求失败',
            loadedBy: load,
          });
        }
      },
    );
    return () => controller.abort();
  }, [load, revision]);

  // Do not expose a previous company's data during the render before effect cleanup.
  const current: typeof state =
    state.loadedBy === load ? state : { loading: true };
  return { ...current, retry: () => setRevision(value => value + 1) };
}
