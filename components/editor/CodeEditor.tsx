'use client';

import dynamic from 'next/dynamic';
import { useCallback } from 'react';
import type { BeforeMount } from '@monaco-editor/react';

// Monaco is browser-only; never SSR it.
const Monaco = dynamic(() => import('@monaco-editor/react').then((m) => m.default), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full text-muted-foreground">加载编辑器…</div>,
});

interface Props {
  value: string;
  onChange: (v: string) => void;
  height?: string;
}

export function CodeEditor({ value, onChange, height = '360px' }: Props) {
  // Define the light theme BEFORE the editor mounts, so the `theme` prop below
  // resolves to an already-registered theme (avoids a set-theme-before-define race).
  const handleBeforeMount = useCallback<BeforeMount>((monaco) => {
    monaco.editor.defineTheme('cataben-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: { 'editor.background': '#ffffff' },
    });
  }, []);

  return (
    <div className="h-full overflow-hidden border border-border" style={{ height }}>
      <Monaco
        height="100%"
        defaultLanguage="csharp"
        theme="cataben-light"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        beforeMount={handleBeforeMount}
        options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, automaticLayout: true }}
      />
    </div>
  );
}
