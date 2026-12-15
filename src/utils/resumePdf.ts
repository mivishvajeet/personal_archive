import { PORTFOLIO_CONFIG } from '../data/portfolioData';

/**
 * Generates a valid, multi-block, clean PDF 1.4 file in memory and triggers a real browser download.
 * Zero external library dependencies; produces a genuine downloadable PDF document with Vishvajeet's full resume.
 */
function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '-');
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadResumePdf(
  linkedinUrl: string = PORTFOLIO_CONFIG.personal.linkedin
): void {
  const { personal, about, skillGroups, projects, experience } = PORTFOLIO_CONFIG;

  interface PdfLine {
    text: string;
    font: 'F1' | 'F2'; // F1 = Helvetica, F2 = Helvetica-Bold
    size: number;
    gapBefore?: number;
    indent?: number;
  }

  const lines: PdfLine[] = [];

  // Header
  lines.push({ text: personal.name.toUpperCase(), font: 'F2', size: 16, gapBefore: 0 });
  lines.push({
    text: 'Human  |  Data Analyst  |  Data Engineer  |  SQL, Python & Analytics Systems',
    font: 'F1',
    size: 10,
    gapBefore: 4,
  });
  lines.push({
    text: `Location: ${personal.location}   |   Email: ${personal.email}   |   GitHub: ${personal.githubDisplay}`,
    font: 'F1',
    size: 8.5,
    gapBefore: 3,
  });
  lines.push({
    text: `LinkedIn: ${linkedinUrl.replace(/^https?:\/\/(www\.)?/, '')}`,
    font: 'F1',
    size: 8.5,
    gapBefore: 2,
  });

  // Summary
  lines.push({ text: 'PROFESSIONAL SUMMARY', font: 'F2', size: 10, gapBefore: 12 });
  for (const para of about.paragraphs) {
    for (const wrapped of wrapLines(para, 96)) {
      lines.push({ text: wrapped, font: 'F1', size: 8.8, gapBefore: 2 });
    }
  }

  // Technical Skills
  lines.push({ text: 'TECHNICAL SKILLS', font: 'F2', size: 10, gapBefore: 11 });
  for (const group of skillGroups) {
    const skillList = group.skills.map((s) => s.name).join(', ');
    lines.push({
      text: `${group.category}: ${skillList}`,
      font: 'F1',
      size: 8.8,
      gapBefore: 3,
    });
  }

  // Featured Data & Engineering Projects
  lines.push({ text: 'FEATURED DATA & ENGINEERING PROJECTS', font: 'F2', size: 10, gapBefore: 11 });
  for (const proj of projects) {
    lines.push({
      text: `${proj.title} - ${proj.subtitle}  [${proj.technologies.join(', ')}]`,
      font: 'F2',
      size: 9,
      gapBefore: 5,
    });
    for (const wrapped of wrapLines(`${proj.description} Highlight: ${proj.highlight}`, 95)) {
      lines.push({ text: wrapped, font: 'F1', size: 8.5, gapBefore: 1.5, indent: 8 });
    }
  }

  // Professional Experience
  lines.push({ text: 'PROFESSIONAL EXPERIENCE', font: 'F2', size: 10, gapBefore: 11 });
  for (const exp of experience) {
    lines.push({
      text: `${exp.organization}  -  ${exp.role} (${exp.location})`,
      font: 'F2',
      size: 9.2,
      gapBefore: 5,
    });
    for (const bullet of exp.highlights) {
      const wrappedBullets = wrapLines(`* ${bullet}`, 94);
      wrappedBullets.forEach((wb, idx) => {
        lines.push({
          text: idx === 0 ? wb : `  ${wb}`,
          font: 'F1',
          size: 8.5,
          gapBefore: 1.5,
          indent: 8,
        });
      });
    }
  }

  // Build PDF content stream
  let y = 755;
  const leftMargin = 46;
  const streamCommands: string[] = [];

  for (const line of lines) {
    y -= (line.gapBefore ?? 2) + line.size * 1.15;
    if (y < 40) break; // Keep cleanly on single page
    const x = leftMargin + (line.indent ?? 0);
    streamCommands.push(
      `BT /${line.font} ${line.size.toFixed(1)} Tf 1 0 0 1 ${x} ${y.toFixed(1)} Tm (${escapePdfText(line.text)}) Tj ET`
    );
  }

  const contentStream = streamCommands.join('\n');

  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  objects.push(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  objects.push(
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
  );

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    const offsetStr = String(offsets[i]).padStart(10, '0');
    pdf += `${offsetStr} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Vishvajeet_Dhawale_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
