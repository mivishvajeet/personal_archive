import React, { useMemo, useState } from 'react';
import { ArrowRight, Code2, GitBranch } from 'lucide-react';
import { MermaidNode, ParsedMermaidGraph } from '../utils/readmeParser';

interface MermaidFlowDiagramProps {
  graph: ParsedMermaidGraph;
}

export const MermaidFlowDiagram: React.FC<MermaidFlowDiagramProps> = ({ graph }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    graph.nodes[0]?.id ?? null
  );
  const [showRaw, setShowRaw] = useState(false);

  // Organize nodes into topological layers left-to-right via longest path / BFS depth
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
    () => graph.edges.filter((e) => e.to === selectedNodeId),
    [graph.edges, selectedNodeId]
  );
  const outgoingEdges = useMemo(
    () => graph.edges.filter((e) => e.from === selectedNodeId),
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

  const selectedNode = graph.nodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="my-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45">
        <div className="flex items-center gap-2 font-mono-code text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Interactive Architecture Flow · {graph.nodes.length} stages</span>
        </div>

        <button
          type="button"
          onClick={() => setShowRaw((prev) => !prev)}
          className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 font-mono-code text-[10.5px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Code2 className="w-3 h-3" aria-hidden="true" />
          <span>{showRaw ? 'Interactive View' : 'Mermaid Source'}</span>
        </button>
      </div>

      {showRaw ? (
        <pre className="p-4 font-mono-code text-[12px] leading-[1.6] text-[var(--text-secondary)] overflow-x-auto bg-[var(--bg-secondary)]/25">
          <code>{graph.raw}</code>
        </pre>
      ) : (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Interactive Multi-Stage Topological Flow Rail */}
          <div className="overflow-x-auto no-scrollbar pb-1">
            <div className="flex items-stretch gap-3 min-w-max">
              {layers.map((stageNodes, layerIdx) => (
                <React.Fragment key={layerIdx}>
                  <div className="flex flex-col justify-center gap-2 min-w-[148px] max-w-[192px]">
                    <span className="font-mono-code text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                      Stage {String(layerIdx + 1).padStart(2, '0')}
                    </span>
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
                          className={`group relative rounded-lg border px-3 py-2.5 text-left transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? 'border-[var(--text-primary)] bg-[var(--bg-secondary)] shadow-sm'
                              : isConnected
                                ? 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                          } ${dimmed ? 'opacity-45 hover:opacity-90' : 'opacity-100'}`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono-code text-[9.5px] text-[var(--text-faint)]">
                              {node.id}
                            </span>
                            {isSelected && (
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-[var(--text-primary)] animate-pulse"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="text-[12px] font-medium leading-[1.35] text-[var(--text-primary)] whitespace-normal">
                            {parts[0]}
                          </p>
                          {parts.slice(1).length > 0 && (
                            <p className="mt-0.5 font-mono-code text-[10px] leading-[1.35] text-[var(--text-muted)] whitespace-normal">
                              {parts.slice(1).join(' · ')}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {layerIdx < layers.length - 1 && (
                    <div
                      className="flex flex-col items-center justify-center self-center px-0.5 text-[var(--text-faint)]"
                      aria-hidden="true"
                    >
                      <div className="relative flex items-center w-6 h-5">
                        <div className="w-full border-t border-dashed border-[var(--border-strong)]" />
                        <span className="mermaid-flow-dot absolute left-0 h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]" />
                        <ArrowRight className="w-3 h-3 -ml-1 shrink-0 text-[var(--text-muted)]" />
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Interactive Selected Stage Connection Inspector */}
          {selectedNode && (
            <div
              key={selectedNode.id}
              className="readme-callout-enter rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <p className="font-mono-code text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  Selected stage · Click any node to trace flow
                </p>
                <p className="text-[13px] font-medium text-[var(--text-primary)]">
                  {selectedNode.label}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono-code text-[11px] text-[var(--text-secondary)]">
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
            </div>
          )}
        </div>
      )}
    </div>
  );
};
