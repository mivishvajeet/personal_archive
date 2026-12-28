import React, { memo, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { MermaidNode, ParsedMermaidGraph } from '../utils/readmeParser';

interface MermaidFlowDiagramProps {
  graph: ParsedMermaidGraph;
}

export const MermaidFlowDiagram: React.FC<MermaidFlowDiagramProps> = memo(({ graph }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const layers = useMemo(() => {
    const depth = new Map<string, number>();
    graph.nodes.forEach((n) => depth.set(n.id, 0));

    for (let pass = 0; pass < graph.nodes.length; pass += 1) {
      let changed = false;
      for (const edge of graph.edges) {
        const nextDepth = (depth.get(edge.from) ?? 0) + 1;
        if (nextDepth > (depth.get(edge.to) ?? 0) && nextDepth < graph.nodes.length) {
          depth.set(edge.to, nextDepth);
          changed = true;
        }
      }
      if (!changed) break;
    }

    const grouped = new Map<number, MermaidNode[]>();
    for (const node of graph.nodes) {
      const d = depth.get(node.id) ?? 0;
      const arr = grouped.get(d) ?? [];
      arr.push(node);
      grouped.set(d, arr);
    }

    return Array.from(grouped.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, items]) => items);
  }, [graph]);

  const incomingEdges = useMemo(
    () => (selectedNodeId ? graph.edges.filter((e) => e.to === selectedNodeId) : []),
    [graph.edges, selectedNodeId]
  );
  const outgoingEdges = useMemo(
    () => (selectedNodeId ? graph.edges.filter((e) => e.from === selectedNodeId) : []),
    [graph.edges, selectedNodeId]
  );

  const relatedIds = useMemo(() => {
    const ids = new Set<string>();
    if (!selectedNodeId) return ids;
    ids.add(selectedNodeId);
    for (const e of incomingEdges) ids.add(e.from);
    for (const e of outgoingEdges) ids.add(e.to);
    return ids;
  }, [incomingEdges, outgoingEdges, selectedNodeId]);

  const nodeLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const n of graph.nodes) map.set(n.id, n.label);
    return map;
  }, [graph.nodes]);

  const selectedNode = selectedNodeId
    ? graph.nodes.find((n) => n.id === selectedNodeId) ?? null
    : null;

  return (
    <div className="my-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
          System Pipeline · {layers.length} stages
        </span>
        {selectedNode && (
          <button
            type="button"
            onClick={() => setSelectedNodeId(null)}
            className="font-sans text-[11px] font-medium text-[var(--text-faint)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Clear selection
          </button>
        )}
      </div>

      {/* Responsive Flow: clean vertical stack on mobile, smooth horizontal rail on sm+ */}
      <div className="flex flex-col sm:flex-row sm:items-stretch sm:overflow-x-auto no-scrollbar gap-2.5 sm:gap-2 pb-0.5">
        {layers.map((stageNodes, layerIdx) => (
          <React.Fragment key={layerIdx}>
            <div className="flex flex-col justify-center gap-2 sm:min-w-[144px] sm:max-w-[184px] shrink-0">
              {stageNodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isConnected = relatedIds.has(node.id);
                const dimmed = selectedNodeId !== null && !isConnected;
                const parts = node.label.split(' · ');

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() =>
                      setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
                    }
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer touch-manipulation ${
                      isSelected
                        ? 'border-[var(--text-primary)] bg-[var(--bg-secondary)]'
                        : isConnected
                          ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                    } ${dimmed ? 'opacity-45 hover:opacity-90' : 'opacity-100'}`}
                  >
                    <p className="text-[12.5px] font-medium leading-[1.35] text-[var(--text-primary)]">
                      {parts[0]}
                    </p>
                    {parts.slice(1).length > 0 && (
                      <p className="mt-0.5 font-sans text-[10.5px] leading-[1.35] text-[var(--text-muted)]">
                        {parts.slice(1).join(' · ')}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {layerIdx < layers.length - 1 && (
              <div
                className="flex items-center justify-center self-center text-[var(--text-faint)] py-0.5 sm:py-0 sm:px-0.5 shrink-0"
                aria-hidden="true"
              >
                <ArrowDown className="w-3.5 h-3.5 sm:hidden" />
                <ArrowRight className="hidden sm:block w-3.5 h-3.5" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {selectedNode && (
        <div className="border-t border-[var(--border-subtle)] pt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-[11.5px] text-[var(--text-secondary)]">
          <span className="text-[var(--text-primary)] font-medium">{selectedNode.label}</span>
          {incomingEdges.length > 0 && (
            <span>
              In: {incomingEdges.map((e) => nodeLookup.get(e.from) || e.from).join(', ')}
            </span>
          )}
          {outgoingEdges.length > 0 && (
            <span>
              Out:{' '}
              {outgoingEdges
                .map((e) => `${nodeLookup.get(e.to) || e.to}${e.label ? ` (${e.label})` : ''}`)
                .join(', ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

MermaidFlowDiagram.displayName = 'MermaidFlowDiagram';
