/**
 * Utility to convert Markdown content (as saved by rich-text editors such as MDXEditor)
 * into semantic, styled HTML for the article detail page.
 */

export function parseMarkdownToHtml(md: string): string {
  if (!md || typeof md !== "string") return "";

  // 1. Normalize line endings
  let text = md.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // If text has escaped newlines like "\\n" and no actual newlines
  if (!text.includes("\n") && text.includes("\\n")) {
    text = text.replace(/\\n/g, "\n");
  }

  // 2. Unescape editor backslash escapes for common markdown formatting
  text = text.replace(/\\\*/g, "*");
  text = text.replace(/\\_/g, "_");
  text = text.replace(/\\#/g, "#");
  text = text.replace(/\\\[/g, "[");
  text = text.replace(/\\\]/g, "]");

  const lines = text.split("\n");
  const result: string[] = [];
  let i = 0;

  function inlineFormat(str: string): string {
    if (!str) return "";
    return str
      // Images: ![alt](url)
      .replace(
        /!\[([^\]]*)\]\(([^)]+)\)/g,
        '<img src="$2" alt="$1" class="rounded-xl my-6 mx-auto shadow-sm max-w-full h-auto" loading="lazy" />'
      )
      // Links: [text](url)
      .replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline hover:text-blue-800">$1</a>'
      )
      // Bold + Italic: ***text*** or ___text___
      .replace(/(\*\*\*|___)(.*?)\1/g, "<strong><em>$2</em></strong>")
      // Bold: **text** or __text__
      .replace(/(\*\*|__)(.*?)\1/g, "<strong>$2</strong>")
      // Italic: *text* or _text_
      .replace(/(\*|_)(.*?)\1/g, "<em>$2</em>")
      // Strikethrough: ~~text~~
      .replace(/~~(.*?)~~/g, "<del>$1</del>")
      // Inline code: `code`
      .replace(
        /`([^`]+)`/g,
        '<code class="rounded bg-slate-100 px-1.5 py-0.5 text-sm font-mono text-slate-800">$1</code>'
      );
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Empty line
    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced Code Block: ```lang ... ```
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const escapedCode = codeLines
        .join("\n")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      result.push(
        `<pre class="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100"><code class="language-${lang}">${escapedCode}</code></pre>`
      );
      continue;
    }

    // Headings: #, ##, ###, ####, #####, ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingContent = inlineFormat(headingMatch[2]);
      // Use h2 for level 1 & 2 to avoid duplicate H1 on detail page
      const tag = level <= 2 ? "h2" : `h${level}`;
      result.push(`<${tag}>${headingContent}</${tag}>`);
      i++;
      continue;
    }

    // Horizontal Rule: --- or *** or ___
    if (/^(\-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      result.push("<hr />");
      i++;
      continue;
    }

    // Blockquote: > text
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length) {
        const currentTrim = lines[i].trim();
        if (currentTrim.startsWith(">")) {
          quoteLines.push(currentTrim.replace(/^>\s?/, ""));
          i++;
        } else if (
          currentTrim !== "" &&
          !currentTrim.match(/^#{1,6}\s+/) &&
          !/^[\*\-\+]\s+/.test(currentTrim) &&
          !/^\d+\.\s+/.test(currentTrim) &&
          !currentTrim.startsWith("```")
        ) {
          quoteLines.push(currentTrim);
          i++;
        } else {
          break;
        }
      }
      const quoteContent = quoteLines.map((l) => inlineFormat(l)).join("<br />");
      result.push(`<blockquote><p>${quoteContent}</p></blockquote>`);
      continue;
    }

    // Unordered List: * or - or +
    if (/^[\*\-\+]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length) {
        const curLine = lines[i];
        const curTrim = curLine.trim();

        if (/^[\*\-\+]\s+/.test(curTrim)) {
          let itemText = curTrim.replace(/^[\*\-\+]\s+/, "");
          i++;
          // Support continuation lines for the current list item
          while (
            i < lines.length &&
            lines[i].trim() !== "" &&
            !/^[\*\-\+]\s+/.test(lines[i].trim()) &&
            !/^\d+\.\s+/.test(lines[i].trim()) &&
            !lines[i].trim().match(/^#{1,6}\s+/) &&
            !lines[i].trim().startsWith(">")
          ) {
            itemText += " " + lines[i].trim();
            i++;
          }
          listItems.push(`<li>${inlineFormat(itemText)}</li>`);
        } else if (curTrim === "") {
          let nextIdx = i + 1;
          while (nextIdx < lines.length && lines[nextIdx].trim() === "") nextIdx++;
          if (nextIdx < lines.length && /^[\*\-\+]\s+/.test(lines[nextIdx].trim())) {
            i = nextIdx;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      result.push(`<ul>${listItems.join("")}</ul>`);
      continue;
    }

    // Ordered List: 1. 2. etc.
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length) {
        const curLine = lines[i];
        const curTrim = curLine.trim();

        if (/^\d+\.\s+/.test(curTrim)) {
          let itemText = curTrim.replace(/^\d+\.\s+/, "");
          i++;
          // Support continuation lines for the current list item
          while (
            i < lines.length &&
            lines[i].trim() !== "" &&
            !/^\d+\.\s+/.test(lines[i].trim()) &&
            !/^[\*\-\+]\s+/.test(lines[i].trim()) &&
            !lines[i].trim().match(/^#{1,6}\s+/) &&
            !lines[i].trim().startsWith(">")
          ) {
            itemText += " " + lines[i].trim();
            i++;
          }
          listItems.push(`<li>${inlineFormat(itemText)}</li>`);
        } else if (curTrim === "") {
          let nextIdx = i + 1;
          while (nextIdx < lines.length && lines[nextIdx].trim() === "") nextIdx++;
          if (nextIdx < lines.length && /^\d+\.\s+/.test(lines[nextIdx].trim())) {
            i = nextIdx;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      result.push(`<ol>${listItems.join("")}</ol>`);
      continue;
    }

    // Markdown Table: | col | col |
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const tableLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        lines[i].trim().endsWith("|")
      ) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const parseRow = (r: string) =>
          r
            .slice(1, -1)
            .split("|")
            .map((c) => inlineFormat(c.trim()));
        const headers = parseRow(tableLines[0]);
        const isDivider = (r: string) => /^\|(\s*[-:]+[-| :]*)\|$/.test(r);
        const startIndex = isDivider(tableLines[1]) ? 2 : 1;
        const rows = tableLines.slice(startIndex).map(parseRow);

        let tableHtml = `<div class="overflow-x-auto my-6"><table class="min-w-full divide-y divide-slate-200 border border-slate-200">`;
        tableHtml += `<thead class="bg-slate-50"><tr>${headers
          .map(
            (h) =>
              `<th class="px-4 py-2.5 text-left text-xs font-semibold text-slate-900">${h}</th>`
          )
          .join("")}</tr></thead>`;
        tableHtml += `<tbody class="divide-y divide-slate-200 bg-white">${rows
          .map(
            (r) =>
              `<tr>${r
                .map((c) => `<td class="px-4 py-2 text-sm text-slate-700">${c}</td>`)
                .join("")}</tr>`
          )
          .join("")}</tbody>`;
        tableHtml += `</table></div>`;
        result.push(tableHtml);
        continue;
      }
    }

    // Standalone HTML block
    if (trimmed.startsWith("<") && (trimmed.endsWith(">") || trimmed.includes("</"))) {
      result.push(trimmed);
      i++;
      continue;
    }

    // Regular Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().match(/^#{1,6}\s+/) &&
      !lines[i].trim().startsWith(">") &&
      !/^[\*\-\+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("```") &&
      !(lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) &&
      !/^(\-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !(lines[i].trim().startsWith("<") && lines[i].trim().endsWith(">"))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    if (paraLines.length > 0) {
      const paraText = paraLines.join(" ");
      result.push(`<p>${inlineFormat(paraText)}</p>`);
    }
  }

  return result.join("\n\n");
}
