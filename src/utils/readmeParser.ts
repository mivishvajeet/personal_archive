import { findVisualInsight, ReadmeVisualInsight } from '../data/readmeVisualInsights';

export interface ReadmePictureMedia {
  lightSrc: string;
  darkSrc: string;
  alt: string;
  caption?: string;
  insight: ReadmeVisualInsight | null;
}

export interface ReadmeTourCard {
  id: string;
  src: string;
  darkSrc?: string;
  alt: string;
  title: string;
  description: string;
  insight: ReadmeVisualInsight | null;
}

export interface MermaidNode {
  id: string;
  label: string;
}

export interface MermaidEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface ParsedMermaidGraph {
  direction: 'LR' | 'TD';
  nodes: MermaidNode[];
  edges: MermaidEdge[];
  raw: string;
}

export type ReadmeBlock =
  | { type: 'subheading'; level: 3 | 4; id: string; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'picture'; media: ReadmePictureMedia }
  | { type: 'figure'; src: string; alt: string; caption?: string; insight: ReadmeVisualInsight | null }
  | { type: 'tour-gallery'; cards: ReadmeTourCard[] }
  | { type: 'mermaid'; graph: ParsedMermaidGraph }
  | { type: 'code'; lang: string; code: string; isTree: boolean }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'checklist'; items: Array<{ checked: boolean; text: string }> }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'callout'; kind: 'IMPORTANT' | 'NOTE' | 'TIP' | 'WARNING'; lines: string[] }
  | { type: 'quote'; lines: string[] }
  | { type: 'details'; summary: string; blocks: ReadmeBlock[] }
  | { type: 'divider' };

export interface ReadmeChapter {
  id: string;
  slugAnchor: string;
  index: string;
  title: string;
  blocks: ReadmeBlock[];
  wordCount: number;
  readingMinutes: number;
  visualCount: number;
  hasInteractiveDiagram: boolean;
  category: 'overview' | 'visuals' | 'architecture' | 'usage' | 'reference';
}

export interface ParsedReadmeDocument {
  title: string;
  subtitle: string;
  leadHeroMedia: ReadmePictureMedia | null;
  badges: Array<{ label: string; imageUrl: string; href?: string }>;
  introBlocks: ReadmeBlock[];
  chapters: ReadmeChapter[];
  totalWords: number;
  totalMinutes: number;
  totalVisuals: number;
}

export function slugifyAnchor(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function resolveRepoAssetUrl(raw: string, githubUrl: string, branch: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const match = githubUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)/i);
  if (!match) return trimmed;
  const cleanRel = trimmed.replace(/^\.\//, '').replace(/^\/+/, '');
  return `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${branch}/${cleanRel}`;
}

export function resolveRepoLinkUrl(raw: string, githubUrl: string, branch: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('#')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const cleanRel = trimmed.replace(/^\.\//, '').replace(/^\/+/, '');
  if (!cleanRel) return null;
  return `${githubUrl.replace(/\/$/, '')}/blob/${branch}/${cleanRel}`;
}

function isBadgeUrl(url: string): boolean {
  return (
    /img\.shields\.io/i.test(url) ||
    /\/workflows\/[^/]+\/badge\.svg/i.test(url) ||
    /badge\.svg/i.test(url)
  );
}

function isLogoImage(url: string, alt: string): boolean {
  if (/logo\.(?:svg|png|webp|jpe?g)(?:$|[?#])/i.test(url)) return true;
  if (/\/[^/]*[-_]logo\.(?:svg|png|webp|jpe?g)(?:$|[?#])/i.test(url)) return true;
  if (/\blogo\b/i.test(alt) && /\.svg(?:$|[?#])/i.test(url)) return true;
  return false;
}

function isDividerLine(line: string): boolean {
  return /^---+$|^\*\*\*+$|^___+$/.test(line.trim());
}

function isTableRowLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith('|') && t.includes('|', 1);
}

function isTableSeparatorLine(line: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((c) => c.trim());
}

function parseMermaidGraph(raw: string): ParsedMermaidGraph {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  const direction: 'LR' | 'TD' = /flowchart\s+TD|flowchart\s+TB|graph\s+TD/i.test(lines[0] || '')
    ? 'TD'
    : 'LR';

  const nodeMap = new Map<string, string>();
  const edges: MermaidEdge[] = [];

  const registerNode = (token: string): string => {
    const cleaned = token.trim();
    const m = cleaned.match(
      /^([A-Za-z0-9_]+)(?:\[\("?([^"\]]+?)"?\)\]|\["?([^"\]]+?)"?\]|\{"?([^"}]+?)"?\}|\(\("?([^")]+?)"?\)\)|\("?([^")]+?)"?\))?/
    );
    if (!m) return cleaned;
    const id = m[1];
    const extracted = m[2] || m[3] || m[4] || m[5] || m[6];
    const label = (extracted || nodeMap.get(id) || id).replace(/\\n/g, ' · ').replace(/^"|"$/g, '').trim();
    if (!nodeMap.has(id) || extracted) {
      nodeMap.set(id, label);
    }
    return id;
  };

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('%%')) continue;
    // Match A -->|label| B or A --> B or A -. label .-> B
    const solidLabelMatch = line.match(/^(.+?)\s*-->\s*\|([^|]+)\|\s*(.+)$/);
    if (solidLabelMatch) {
      const from = registerNode(solidLabelMatch[1]);
      const to = registerNode(solidLabelMatch[3]);
      edges.push({ from, to, label: solidLabelMatch[2].trim(), dashed: false });
      continue;
    }
    const dashedLabelMatch = line.match(/^(.+?)\s*-\.\s*(.+?)\s*\.->\s*(.+)$/);
    if (dashedLabelMatch) {
      const from = registerNode(dashedLabelMatch[1]);
      const to = registerNode(dashedLabelMatch[3]);
      edges.push({ from, to, label: dashedLabelMatch[2].trim(), dashed: true });
      continue;
    }
    const simpleMatch = line.match(/^(.+?)\s*(-->|-.->)\s*(.+)$/);
    if (simpleMatch) {
      const from = registerNode(simpleMatch[1]);
      const to = registerNode(simpleMatch[3]);
      edges.push({ from, to, dashed: simpleMatch[2] === '-.->' });
    }
  }

  return {
    direction,
    nodes: Array.from(nodeMap.entries()).map(([id, label]) => ({ id, label })),
    edges,
    raw,
  };
}

function parseKeyValPipe(line: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of line.split(' | ')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const k = part.slice(0, eqIdx).trim();
    const v = part.slice(eqIdx + 1).trim();
    out[k] = v;
  }
  return out;
}

function parseBlocks(
  lines: string[],
  githubUrl: string,
  branch: string,
  extractedBadges: Array<{ label: string; imageUrl: string; href?: string }>
): ReadmeBlock[] {
  const blocks: ReadmeBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // 1. Custom :::picture block
    if (trimmed === ':::picture') {
      let kvLine = '';
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        kvLine = lines[i].trim();
        i += 1;
      }
      if (lines[i]?.trim() === ':::') i += 1;
      const kv = parseKeyValPipe(kvLine);
      const lightSrc = resolveRepoAssetUrl(kv.light || '', githubUrl, branch);
      const darkSrc = resolveRepoAssetUrl(kv.dark || kv.light || '', githubUrl, branch);
      const alt = kv.alt || '';
      // Optional immediate italic caption line below
      let caption: string | undefined;
      while (i < lines.length && !lines[i].trim()) i += 1;
      const nextTrim = lines[i]?.trim() || '';
      if (/^\*[^*].*[^*]\*$/.test(nextTrim) && !nextTrim.startsWith('**')) {
        caption = nextTrim.slice(1, -1).trim();
        i += 1;
      }
      if (lightSrc || darkSrc) {
        blocks.push({
          type: 'picture',
          media: {
            lightSrc,
            darkSrc,
            alt,
            caption,
            insight: findVisualInsight(lightSrc || darkSrc, alt),
          },
        });
      }
      continue;
    }

    // 2. Custom :::tour visual card gallery block
    if (trimmed === ':::tour') {
      const cards: ReadmeTourCard[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        const cur = lines[i].trim();
        if (cur.startsWith('card:')) {
          const kv = parseKeyValPipe(cur.slice(5).trim());
          const src = resolveRepoAssetUrl(kv.src || '', githubUrl, branch);
          if (src) {
            cards.push({
              id: `card-${cards.length + 1}-${kv.src || cards.length}`,
              src,
              alt: kv.alt || kv.title || 'Project screenshot',
              title: kv.title || kv.alt || `View ${cards.length + 1}`,
              description: kv.body || '',
              insight: findVisualInsight(src, kv.alt, kv.title),
            });
          }
        }
        i += 1;
      }
      if (lines[i]?.trim() === ':::') i += 1;
      if (cards.length > 0) {
        const prioritized = cards.filter((c) =>
          /(?:indicators|facilities|diseases)\.png/i.test(c.src)
        );
        const curatedCards = (prioritized.length >= 3 ? prioritized : cards).slice(0, 3);
        blocks.push({ type: 'tour-gallery', cards: curatedCards });
      }
      continue;
    }

    // 3. Custom :::details interactive accordion block (unwrap visual walkthroughs directly inline)
    if (trimmed.startsWith(':::details ')) {
      const summary = trimmed.slice(':::details '.length).trim();
      const innerLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::/details') {
        innerLines.push(lines[i]);
        i += 1;
      }
      if (lines[i]?.trim() === ':::/details') i += 1;
      const innerBlocks = parseBlocks(innerLines, githubUrl, branch, extractedBadges);
      const hasVisual = innerBlocks.some(
        (b) => b.type === 'figure' || b.type === 'picture' || b.type === 'tour-gallery'
      );
      if (hasVisual) {
        blocks.push(...innerBlocks);
      } else {
        blocks.push({ type: 'details', summary, blocks: innerBlocks });
      }
      continue;
    }

    // 4. Fenced code block (``` or ~~~) or Mermaid diagram
    const fenceMatch = trimmed.match(/^(```|~~~)(.*)$/);
    if (fenceMatch) {
      const fenceToken = fenceMatch[1];
      const lang = fenceMatch[2].trim().toLowerCase();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fenceToken)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (lines[i]?.trim().startsWith(fenceToken)) i += 1;
      const code = codeLines.join('\n').trimEnd();

      if (lang === 'mermaid') {
        blocks.push({ type: 'mermaid', graph: parseMermaidGraph(code) });
      } else {
        const isTree = lang === 'text' || /[├└│]──/.test(code);
        blocks.push({ type: 'code', lang: lang || 'text', code, isTree });
      }
      continue;
    }

    // 5. Divider line
    if (isDividerLine(trimmed)) {
      blocks.push({ type: 'divider' });
      i += 1;
      continue;
    }

    // 6. Subheadings (### or ####)
    const subMatch = trimmed.match(/^(#{3,4})\s+(.+)$/);
    if (subMatch) {
      const level = subMatch[1].length === 3 ? 3 : 4;
      const text = subMatch[2].trim();
      blocks.push({ type: 'subheading', level, id: slugifyAnchor(text), text });
      i += 1;
      continue;
    }

    // 7. Standalone Markdown image line (skip shields/CI badges and repo logo SVGs, preserve diagrams/screenshots)
    const singleImgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (singleImgMatch) {
      const alt = singleImgMatch[1].trim();
      const rawUrl = singleImgMatch[2].trim();
      if (isBadgeUrl(rawUrl)) {
        extractedBadges.push({ label: alt || 'Badge', imageUrl: rawUrl });
        i += 1;
        continue;
      }
      if (isLogoImage(rawUrl, alt)) {
        i += 1;
        continue;
      }
      const src = resolveRepoAssetUrl(rawUrl, githubUrl, branch);
      let caption: string | undefined;
      let peek = i + 1;
      while (peek < lines.length && !lines[peek].trim()) peek += 1;
      const capTrim = lines[peek]?.trim() || '';
      if (/^\*[^*].*[^*]\*$/.test(capTrim) && !capTrim.startsWith('**')) {
        caption = capTrim.slice(1, -1).trim();
        i = peek + 1;
      } else {
        i += 1;
      }
      blocks.push({
        type: 'figure',
        src,
        alt,
        caption,
        insight: findVisualInsight(src, alt),
      });
      continue;
    }

    // 8. Pure badge-only paragraph line (multiple badges chained cleanly)
    if (
      /^(?:\[?!\[[^\]]*\]\([^)]+\)\]?(?:\([^)]+\))?\s*)+$/.test(trimmed) &&
      (trimmed.includes('img.shields.io') || trimmed.includes('badge.svg'))
    ) {
      const badgeRe = /\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)|!\[([^\]]*)\]\(([^)]+)\)/g;
      let m: RegExpExecArray | null;
      while ((m = badgeRe.exec(trimmed)) !== null) {
        const label = (m[1] || m[4] || '').trim();
        const imageUrl = (m[2] || m[5] || '').trim();
        const href = m[3]?.trim();
        if (imageUrl) extractedBadges.push({ label, imageUrl, href });
      }
      i += 1;
      continue;
    }

    // 9. GitHub alerts (`> [!IMPORTANT]`) or blockquotes
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      let calloutKind: 'IMPORTANT' | 'NOTE' | 'TIP' | 'WARNING' | null = null;
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const inner = lines[i].trim().replace(/^>\s?/, '');
        const alertMatch = inner.match(/^\[!(IMPORTANT|NOTE|TIP|WARNING)\]$/i);
        if (alertMatch && quoteLines.length === 0) {
          calloutKind = alertMatch[1].toUpperCase() as 'IMPORTANT' | 'NOTE' | 'TIP' | 'WARNING';
        } else if (inner.trim()) {
          quoteLines.push(inner);
        }
        i += 1;
      }
      if (calloutKind) {
        blocks.push({ type: 'callout', kind: calloutKind, lines: quoteLines });
      } else if (quoteLines.length > 0) {
        blocks.push({ type: 'quote', lines: quoteLines });
      }
      continue;
    }

    // 10. Markdown pipe table
    if (isTableRowLine(trimmed) && lines[i + 1] && isTableSeparatorLine(lines[i + 1])) {
      const headers = parseTableRow(trimmed);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && isTableRowLine(lines[i])) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // 11. Checklist items (`- [x]` / `- [ ]`)
    if (/^[-*+]\s+\[[ xX]\]\s+/.test(trimmed)) {
      const items: Array<{ checked: boolean; text: string }> = [];
      while (i < lines.length && /^[-*+]\s+\[[ xX]\]\s+/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^[-*+]\s+\[([ xX])\]\s+(.*)$/);
        if (m) {
          items.push({ checked: m[1].toLowerCase() === 'x', text: m[2].trim() });
        }
        i += 1;
      }
      blocks.push({ type: 'checklist', items });
      continue;
    }

    // 12. Unordered / Ordered Lists
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (
        i < lines.length &&
        /^[-*+]\s+/.test(lines[i].trim()) &&
        !/^[-*+]\s+\[[ xX]\]\s+/.test(lines[i].trim())
      ) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // 13. Standard paragraph (stops cleanly before any block marker)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        curTrim === ':::picture' ||
        curTrim === ':::tour' ||
        curTrim.startsWith(':::details ') ||
        /^(```|~~~)/.test(curTrim) ||
        /^#{1,4}\s+/.test(curTrim) ||
        isDividerLine(curTrim) ||
        curTrim.startsWith('>') ||
        /^[-*+]\s+/.test(curTrim) ||
        /^\d+\.\s+/.test(curTrim) ||
        /^!\[[^\]]*\]\([^)\s]+\)$/.test(curTrim) ||
        (isTableRowLine(curTrim) && lines[i + 1] && isTableSeparatorLine(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curTrim);
      i += 1;
    }

    if (paraLines.length > 0) {
      const joined = paraLines.join(' ');
      // Skip bare inline TOC pipe links like `[Architecture](#architecture) · [API](#api)` in top intro
      blocks.push({ type: 'paragraph', text: joined });
    }
  }

  return blocks;
}

function classifyChapter(
  title: string,
  blocks: ReadmeBlock[]
): { category: ReadmeChapter['category']; visualCount: number; hasDiagram: boolean } {
  const lower = title.toLowerCase();
  let visualCount = 0;
  let hasDiagram = false;

  const inspect = (list: ReadmeBlock[]) => {
    for (const b of list) {
      if (b.type === 'figure' || b.type === 'picture') visualCount += 1;
      else if (b.type === 'tour-gallery') visualCount += b.cards.length;
      else if (b.type === 'mermaid') hasDiagram = true;
      else if (b.type === 'details') inspect(b.blocks);
    }
  };
  inspect(blocks);

  if (/screenshot|interface|explore|tour|visual|atlas/.test(lower) || visualCount > 0) {
    return { category: 'visuals', visualCount, hasDiagram };
  }
  if (/architecture|pipeline|evidence|domain|technology|layout|structure|boundaries|area/.test(lower) || hasDiagram) {
    return { category: 'architecture', visualCount, hasDiagram };
  }
  if (/run|start|quick|test|env|api|contributing|roadmap/.test(lower)) {
    return { category: 'usage', visualCount, hasDiagram };
  }
  if (/source|license|about|name|brand|security|case study|built|glance/.test(lower)) {
    return { category: 'overview', visualCount, hasDiagram };
  }
  return { category: 'reference', visualCount, hasDiagram };
}

function countWordsInBlocks(blocks: ReadmeBlock[]): number {
  let words = 0;
  for (const b of blocks) {
    if (b.type === 'paragraph') words += b.text.split(/\s+/).length;
    else if (b.type === 'subheading') words += b.text.split(/\s+/).length;
    else if (b.type === 'list') words += b.items.join(' ').split(/\s+/).length;
    else if (b.type === 'checklist') words += b.items.map((x) => x.text).join(' ').split(/\s+/).length;
    else if (b.type === 'quote' || b.type === 'callout') words += b.lines.join(' ').split(/\s+/).length;
    else if (b.type === 'table') {
      words += b.headers.join(' ').split(/\s+/).length;
      for (const r of b.rows) words += r.join(' ').split(/\s+/).length;
    } else if (b.type === 'tour-gallery') {
      for (const c of b.cards) words += `${c.title} ${c.description}`.split(/\s+/).length;
    } else if (b.type === 'details') {
      words += b.summary.split(/\s+/).length + countWordsInBlocks(b.blocks);
    }
  }
  return words;
}

export function parseReadmeDocument(
  rawCleanedReadme: string,
  githubUrl: string,
  branch: string
): ParsedReadmeDocument {
  const allLines = rawCleanedReadme.split('\n');
  const badges: Array<{ label: string; imageUrl: string; href?: string }> = [];

  // Split into introLines (before first ##) and ## Chapter chunks, strictly respecting fenced blocks!
  let inFence: string | null = null;
  let title = '';
  let subtitle = '';
  const introLines: string[] = [];
  const rawChapters: Array<{ title: string; lines: string[] }> = [];
  let activeChapter: { title: string; lines: string[] } | null = null;

  for (const line of allLines) {
    const trimmed = line.trim();
    const fenceMatch = trimmed.match(/^(```|~~~)/);
    if (fenceMatch) {
      if (!inFence) inFence = fenceMatch[1];
      else if (trimmed.startsWith(inFence)) inFence = null;
    }

    if (!inFence) {
      if (!activeChapter && !title && /^#\s+(.+)$/.test(trimmed)) {
        title = trimmed.replace(/^#\s+/, '').trim();
        continue;
      }
      if (!activeChapter && title && !subtitle && /^###\s+(.+)$/.test(trimmed)) {
        subtitle = trimmed.replace(/^###\s+/, '').trim();
        continue;
      }
      if (/^##\s+(.+)$/.test(trimmed)) {
        if (activeChapter) rawChapters.push(activeChapter);
        activeChapter = { title: trimmed.replace(/^##\s+/, '').trim(), lines: [] };
        continue;
      }
    }

    if (activeChapter) activeChapter.lines.push(line);
    else introLines.push(line);
  }
  if (activeChapter) rawChapters.push(activeChapter);

  const parsedIntroAll = parseBlocks(introLines, githubUrl, branch, badges);

  // Pull first :::picture out as leadHeroMedia if present before any chapter (skipping purely decorative hero SVGs)
  let leadHeroMedia: ReadmePictureMedia | null = null;
  const introBlocks: ReadmeBlock[] = [];
  for (const b of parsedIntroAll) {
    if (b.type === 'picture' && !leadHeroMedia) {
      if (!/hero-(?:light|dark)\.svg/i.test(b.media.lightSrc)) {
        leadHeroMedia = b.media;
      }
    } else if (
      b.type === 'paragraph' &&
      /^(\[[^\]]+\]\(#[^)]+\)\s*·?\s*)+$/.test(b.text.trim())
    ) {
      continue;
    } else if (b.type !== 'divider') {
      introBlocks.push(b);
    }
  }

  const excludedChapterPattern =
    /^(contributing|license|data use and licensing|roadmap|run locally|run and verify locally|getting started|quickstart|environment variables|tests and ci|project structure|repository layout|source research and documentation|api overview|api reference|security and production readiness|what we built so far)$/i;

  const curatedRawChapters = rawChapters.filter((ch) => {
    if (!ch.lines.some((l) => l.trim().length > 0)) return false;
    const normalizedTitle = ch.title.replace(/[`*_~]/g, '').trim();
    return !excludedChapterPattern.test(normalizedTitle);
  });

  let totalWords = countWordsInBlocks(introBlocks);
  let totalVisuals = leadHeroMedia ? 1 : 0;

  const chapters: ReadmeChapter[] = curatedRawChapters.map((ch, idx) => {
    const blocks = parseBlocks(ch.lines, githubUrl, branch, badges);
    const wordCount = countWordsInBlocks(blocks);
    const { category, visualCount, hasDiagram } = classifyChapter(ch.title, blocks);
    totalWords += wordCount;
    totalVisuals += visualCount;

    const anchor = slugifyAnchor(ch.title);
    return {
      id: `chapter-${anchor || idx + 1}`,
      slugAnchor: anchor,
      index: String(idx + 1).padStart(2, '0'),
      title: ch.title,
      blocks,
      wordCount,
      readingMinutes: Math.max(1, Math.round(wordCount / 180)),
      visualCount,
      hasInteractiveDiagram: hasDiagram,
      category,
    };
  });

  return {
    title,
    subtitle,
    leadHeroMedia,
    badges,
    introBlocks,
    chapters,
    totalWords,
    totalMinutes: Math.max(1, Math.round(totalWords / 180)),
    totalVisuals,
  };
}
