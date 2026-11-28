/**
 * Utility to convert Markdown or structured article text (as authored in travel-admin's rich-text editor)
 * into semantic, beautifully styled HTML that matches travel-admin's exact styling.
 */

export function parseMarkdownToHtml(md: string): string {
  if (!md || typeof md !== "string") return "";

  // 1. Normalize line endings
  let text = md.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // If text has escaped newlines like "\\n" and no actual newlines
  if (!text.includes("\n") && text.includes("\\n")) {
    text = text.replace(/\\n/g, "\n");
  }

  // 2. Unescape editor backslash escapes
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
        '<img src="$2" alt="$1" class="rounded-2xl my-8 mx-auto shadow-sm max-w-full h-auto object-cover" loading="lazy" />'
      )
      // Links: [text](url)
      .replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline font-medium hover:text-blue-800">$1</a>'
      )
      // Bold + Italic: ***text*** or ___text___
      .replace(
        /(\*\*\*|___)(.*?)\1/g,
        '<strong class="font-bold text-slate-950"><em>$2</em></strong>'
      )
      // Bold: **text** or __text__
      .replace(
        /(\*\*|__)(.*?)\1/g,
        '<strong class="font-bold text-slate-950">$2</strong>'
      )
      // Italic: *text* or _text_
      .replace(/(\*|_)(.*?)\1/g, '<em class="italic">$2</em>')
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
        `<pre class="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100 my-6"><code class="language-${lang}">${escapedCode}</code></pre>`
      );
      continue;
    }

    // Explicit Headings: #, ##, ###, ####, #####, ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingContent = inlineFormat(headingMatch[2]);
      if (level <= 2) {
        result.push(
          `<h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-10 mb-4">${headingContent}</h2>`
        );
      } else {
        result.push(
          `<h3 class="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-8 mb-3">${headingContent}</h3>`
        );
      }
      i++;
      continue;
    }

    // Horizontal Rule: --- or *** or ___
    if (/^(\-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      result.push('<hr class="my-8 border-slate-200" />');
      i++;
      continue;
    }

    // Standalone Image: ![alt](url) or <img ... />
    if (trimmed.startsWith("![") && trimmed.endsWith(")")) {
      result.push(inlineFormat(trimmed));
      i++;
      continue;
    }
    if (trimmed.startsWith("<img") && trimmed.endsWith(">")) {
      result.push(trimmed);
      i++;
      continue;
    }

    // Explicit Blockquote (> text) OR Quote Heuristic (starts and ends with quotation mark / citation)
    const isExplicitQuote = trimmed.startsWith(">");
    const isHeuristicQuote =
      (trimmed.startsWith('"') || trimmed.startsWith("“") || trimmed.startsWith("«")) &&
      (trimmed.includes('"') || trimmed.includes("”") || trimmed.includes("»")) &&
      trimmed.length > 25;

    if (isExplicitQuote || isHeuristicQuote) {
      const quoteLines: string[] = [];
      if (isExplicitQuote) {
        while (i < lines.length) {
          const curTrim = lines[i].trim();
          if (curTrim.startsWith(">")) {
            quoteLines.push(curTrim.replace(/^>\s?/, ""));
            i++;
          } else if (
            curTrim !== "" &&
            !curTrim.match(/^#{1,6}\s+/) &&
            !/^[\*\-\+•]\s+/.test(curTrim) &&
            !/^\d+\.\s+/.test(curTrim) &&
            !curTrim.startsWith("```")
          ) {
            quoteLines.push(curTrim);
            i++;
          } else {
            break;
          }
        }
      } else {
        quoteLines.push(trimmed);
        i++;
      }

      const quoteContent = quoteLines.map((l) => inlineFormat(l)).join("<br />");
      result.push(
        `<blockquote class="my-6 border-l-4 border-blue-600 bg-slate-50/80 px-5 py-4 rounded-r-xl italic text-slate-700 leading-relaxed shadow-2xs"><p class="m-0">${quoteContent}</p></blockquote>`
      );
      continue;
    }

    // Unordered List: * or - or + or •
    const isExplicitList = /^[\*\-\+•]\s+/.test(trimmed);
    if (isExplicitList) {
      const listItems: string[] = [];
      while (i < lines.length) {
        const curLine = lines[i];
        const curTrim = curLine.trim();

        if (/^[\*\-\+•]\s+/.test(curTrim)) {
          let itemText = curTrim.replace(/^[\*\-\+•]\s+/, "");
          i++;
          while (
            i < lines.length &&
            lines[i].trim() !== "" &&
            !/^[\*\-\+•]\s+/.test(lines[i].trim()) &&
            !/^\d+\.\s+/.test(lines[i].trim()) &&
            !lines[i].trim().match(/^#{1,6}\s+/) &&
            !lines[i].trim().startsWith(">")
          ) {
            itemText += " " + lines[i].trim();
            i++;
          }
          listItems.push(
            `<li class="leading-relaxed pl-1 text-[17px] text-slate-700">${inlineFormat(
              itemText
            )}</li>`
          );
        } else if (curTrim === "") {
          let nextIdx = i + 1;
          while (nextIdx < lines.length && lines[nextIdx].trim() === "") nextIdx++;
          if (nextIdx < lines.length && /^[\*\-\+•]\s+/.test(lines[nextIdx].trim())) {
            i = nextIdx;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      result.push(
        `<ul class="list-disc list-outside pl-6 my-5 space-y-2 text-slate-700">${listItems.join(
          ""
        )}</ul>`
      );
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
          while (
            i < lines.length &&
            lines[i].trim() !== "" &&
            !/^\d+\.\s+/.test(lines[i].trim()) &&
            !/^[\*\-\+•]\s+/.test(lines[i].trim()) &&
            !lines[i].trim().match(/^#{1,6}\s+/) &&
            !lines[i].trim().startsWith(">")
          ) {
            itemText += " " + lines[i].trim();
            i++;
          }
          listItems.push(
            `<li class="leading-relaxed pl-1 text-[17px] text-slate-700">${inlineFormat(
              itemText
            )}</li>`
          );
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
      result.push(
        `<ol class="list-decimal list-outside pl-6 my-5 space-y-2 text-slate-700">${listItems.join(
          ""
        )}</ol>`
      );
      continue;
    }

    // Heuristic Subheading: Short title line (< 70 chars) without ending punctuation (. or , or :), followed by text
    const isHeadingCandidate =
      trimmed.length <= 70 &&
      !trimmed.endsWith(".") &&
      !trimmed.endsWith(",") &&
      !trimmed.endsWith(";") &&
      !trimmed.endsWith(":") &&
      !trimmed.startsWith("<") &&
      i + 1 < lines.length &&
      lines[i + 1].trim().length > 0;

    if (isHeadingCandidate) {
      result.push(
        `<h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-10 mb-4">${inlineFormat(
          trimmed
        )}</h2>`
      );
      i++;
      continue;
    }

    // Heuristic Bullet Item: e.g. "Benteng Amasra (Amasra Kalesi): Dibangun..."
    const isBulletCandidate = /^[A-Z][^:]{3,45}:\s+.+/.test(trimmed) && trimmed.length > 40;
    if (isBulletCandidate) {
      const listItems: string[] = [];
      while (i < lines.length) {
        const curTrim = lines[i].trim();
        if (/^[A-Z][^:]{3,45}:\s+.+/.test(curTrim) && curTrim.length > 40) {
          const colonIdx = curTrim.indexOf(":");
          const label = curTrim.slice(0, colonIdx + 1);
          const desc = curTrim.slice(colonIdx + 1).trim();
          const formattedItem = `<strong class="font-bold text-slate-950">${label}</strong> ${inlineFormat(
            desc
          )}`;
          listItems.push(
            `<li class="leading-relaxed pl-1 text-[17px] text-slate-700">${formattedItem}</li>`
          );
          i++;
        } else {
          break;
        }
      }
      result.push(
        `<ul class="list-disc list-outside pl-6 my-5 space-y-2 text-slate-700">${listItems.join(
          ""
        )}</ul>`
      );
      continue;
    }

    // Table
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
    result.push(
      `<p class="text-[17px] sm:text-[18px] leading-[1.8] text-slate-700 my-4">${inlineFormat(
        trimmed
      )}</p>`
    );
    i++;
  }

  return result.join("\n\n");
}
