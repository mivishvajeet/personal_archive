/**
 * Cleanly normalizes raw GitHub README markdown + embedded HTML media blocks
 * (`<picture>`, `<details>`, media `<table>` tours, `<figure>`, `<img>`, inline markup)
 * into deterministic, XSS-free structured blocks for `readmeParser.ts`.
 */

function extractAttr(tag: string, attrName: string): string {
  const re = new RegExp(`${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = tag.match(re);
  if (!m) return '';
  return (m[1] ?? m[2] ?? m[3] ?? '').trim();
}

function decodeHtmlEntities(input: string): string {
  const entityMap: Record<string, string> = {
    '&ldquo;': '“',
    '&rdquo;': '”',
    '&rsquo;': '’',
    '&lsquo;': '‘',
    '&mdash;': '—',
    '&ndash;': '–',
    '&times;': '×',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&nbsp;': ' ',
    '&quot;': '"',
    '&#39;': "'",
  };
  return input.replace(
    /&(ldquo|rdquo|rsquo|lsquo|mdash|ndash|times|amp|lt|gt|nbsp|quot|#39);/gi,
    (m) => entityMap[m.toLowerCase()] ?? m
  );
}

function inlineHtmlToMarkdown(fragment: string): string {
  return decodeHtmlEntities(
    fragment
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => `\`${inner.replace(/\s+/g, ' ').trim()}\``)
      .replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_, inner) => `**${inner.trim()}**`)
      .replace(/<(?:em|i|sub)\b[^>]*>([\s\S]*?)<\/(?:em|i|sub)>/gi, (_, inner) => `*${inner.trim()}*`)
      .replace(/<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi, (_, h1, h2, txt) => {
        const href = (h1 ?? h2 ?? '').trim();
        const label = txt.replace(/<[^>]+>/g, '').trim();
        return href ? `[${label || href}](${href})` : label;
      })
      .replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>\n]*)?\/?>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function sanitizeField(val: string): string {
  return val.replace(/[\r\n|]+/g, ' ').trim();
}

export function cleanReadmeMarkdown(raw: string): string {
  if (!raw) return '';

  const placeholders: string[] = [];
  const stash = (segment: string) => {
    const token = `\u0000CODE_${placeholders.length}\u0000`;
    placeholders.push(segment);
    return token;
  };

  // Protect fenced code blocks (``` or ~~~) and inline code spans before HTML transforms
  let working = raw
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, stash)
    .replace(/`[^`\n]+`/g, stash)
    .replace(/<!--[\s\S]*?-->/g, '');

  // 1. Convert <picture> elements (dark/light adaptive images, e.g. Airlytics)
  working = working.replace(/<picture\b[^>]*>([\s\S]*?)<\/picture>/gi, (_, inner: string) => {
    let lightSrc = '';
    let darkSrc = '';
    const sources = inner.match(/<source\b[^>]*>/gi) ?? [];
    for (const s of sources) {
      const media = extractAttr(s, 'media');
      const srcset = extractAttr(s, 'srcset').split(',')[0]?.trim().split(/\s+/)[0] ?? '';
      if (!srcset) continue;
      if (/prefers-color-scheme:\s*dark/i.test(media)) darkSrc = srcset;
      else if (/prefers-color-scheme:\s*light/i.test(media)) lightSrc = srcset;
    }
    const imgMatch = inner.match(/<img\b[^>]*>/i);
    const imgSrc = imgMatch ? extractAttr(imgMatch[0], 'src') : '';
    const alt = imgMatch ? decodeHtmlEntities(extractAttr(imgMatch[0], 'alt')) : '';
    const resolvedLight = lightSrc || imgSrc || darkSrc;
    const resolvedDark = darkSrc || imgSrc || lightSrc;
    if (!resolvedLight && !resolvedDark) return '';
    return `\n:::picture\nlight=${sanitizeField(resolvedLight)} | dark=${sanitizeField(resolvedDark)} | alt=${sanitizeField(alt)}\n:::\n`;
  });

  // 2. Convert HTML <table> blocks — media showcase tables become :::tour galleries
  working = working.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (fullMatch, inner: string) => {
    const hasImg = /<img\b/i.test(inner);
    if (hasImg) {
      const cards: string[] = [];
      const tdMatches = inner.match(/<td\b[^>]*>[\s\S]*?<\/td>/gi) ?? [];
      for (const td of tdMatches) {
        const imgTag = td.match(/<img\b[^>]*>/i)?.[0];
        if (!imgTag) continue;
        const src = extractAttr(imgTag, 'src');
        if (!src) continue;
        const alt = decodeHtmlEntities(extractAttr(imgTag, 'alt'));
        const withoutImg = td
          .replace(/<td\b[^>]*>/i, '')
          .replace(/<\/td>/i, '')
          .replace(/<img\b[^>]*>/gi, '');

        // First <strong> is card title, remainder is card caption
        const strongMatch = withoutImg.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i);
        const title = strongMatch ? inlineHtmlToMarkdown(strongMatch[1]) : alt;
        const restHtml = strongMatch
          ? withoutImg.replace(strongMatch[0], '')
          : withoutImg;
        const body = inlineHtmlToMarkdown(restHtml);

        cards.push(
          `card: src=${sanitizeField(src)} | alt=${sanitizeField(alt)} | title=${sanitizeField(title)} | body=${sanitizeField(body)}`
        );
      }
      if (cards.length > 0) {
        return `\n:::tour\n${cards.join('\n')}\n:::\n`;
      }
    }
    return `\n${inlineHtmlToMarkdown(fullMatch)}\n`;
  });

  // 3. Convert <details><summary>...</summary>...</details> into interactive blocks
  working = working.replace(
    /<details\b[^>]*>([\s\S]*?)<\/details>/gi,
    (_, inner: string) => {
      const sumMatch = inner.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
      const summary = sumMatch ? inlineHtmlToMarkdown(sumMatch[1]) : 'Details';
      const bodyRaw = sumMatch ? inner.replace(sumMatch[0], '') : inner;
      const bodyConverted = bodyRaw
        .replace(/<img\b[^>]*>/gi, (imgTag) => {
          const src = extractAttr(imgTag, 'src');
          const alt = decodeHtmlEntities(extractAttr(imgTag, 'alt'));
          return src ? `\n\n![${sanitizeField(alt)}](${src})\n\n` : '';
        })
        .replace(/<sub\b[^>]*>([\s\S]*?)<\/sub>/gi, (_, s) => `\n*${inlineHtmlToMarkdown(s)}*\n`)
        .replace(/<br\s*\/?>/gi, '\n');
      return `\n:::details ${sanitizeField(summary)}\n${bodyConverted.trim()}\n:::/details\n`;
    }
  );

  // 4. Convert remaining standalone <img ...> tags to Markdown images (skip small brand logos)
  working = working.replace(/<img\b[^>\n]*\/?>/gi, (imgTag) => {
    const src = extractAttr(imgTag, 'src');
    if (!src) return '';
    const alt = decodeHtmlEntities(extractAttr(imgTag, 'alt'));
    if (
      /\/[^/]*[-_]?logo\.(?:svg|png|webp|jpe?g)(?:$|[?#])/i.test(src) ||
      (/\blogo\b/i.test(alt) && /\.svg(?:$|[?#])/i.test(src))
    ) {
      return '';
    }
    return `\n![${sanitizeField(alt)}](${src})\n`;
  });

  // 5. Convert simple inline semantic tags outside blocks & clean structural wrappers
  working = working
    .replace(/<hr\b[^>\n]*\/?>/gi, '\n---\n')
    .replace(/<div\b[^>\n]*>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<p\b[^>\n]*>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_, t) => `**${t.trim()}**`)
    .replace(/<(?:em|i|sub)\b[^>]*>([\s\S]*?)<\/(?:em|i|sub)>/gi, (_, t) => `*${t.trim()}*`)
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, t) => `\`${t.trim()}\``)
    .replace(
      /<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi,
      (_, h1, h2, txt) => {
        const href = (h1 ?? h2 ?? '').trim();
        const label = txt.replace(/<[^>]+>/g, '').trim();
        return href ? `[${label || href}](${href})` : label;
      }
    )
    // Strip remaining arbitrary single-line HTML tags safely
    .replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>\n]*)?\/?>/g, '')
    .replace(/\n{3,}/g, '\n\n');

  // Decode entities outside fenced code spans, then restore code placeholders
  return decodeHtmlEntities(working)
    .replace(/\u0000CODE_(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)] ?? '')
    .trim()
    .slice(0, 65000);
}
