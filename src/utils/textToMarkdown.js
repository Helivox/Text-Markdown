/**
 * Convert plain text to markdown format
 * Handles headings, lists, bold, italic, links, and code blocks
 */
export const textToMarkdown = (text) => {
  if (!text.trim()) return '';

  let markdown = text;

  // Convert headings (lines starting with # or numbered like "1. Heading")
  markdown = markdown.replace(/^(#{1,6})\s+(.+)$/gm, '$1 $2');

  // Convert bold text (**text** or __text__)
  markdown = markdown.replace(/\*\*(.+?)\*\*/g, '**$1**');
  markdown = markdown.replace(/__(.+?)__/g, '__$1__');

  // Convert italic text (*text* or _text_)
  markdown = markdown.replace(/\*(.+?)\*/g, '*$1*');
  markdown = markdown.replace(/_(.+?)_/g, '_$1_');

  // Convert URLs to markdown links [text](url)
  markdown = markdown.replace(
    /(?<![\[\(])(https?:\/\/[^\s\)]+)/g,
    '[$1]($1)'
  );

  // Convert unordered lists (lines starting with - or *)
  markdown = markdown.replace(/^[\-\*]\s+(.+)$/gm, '- $1');

  // Convert ordered lists (lines starting with numbers)
  markdown = markdown.replace(/^\d+\.\s+(.+)$/gm, (match, content) => {
    const lineNum = markdown.split('\n').indexOf(match) + 1;
    return `${lineNum}. ${content}`;
  });

  // Convert code blocks (text between backticks)
  markdown = markdown.replace(/`([^`]+)`/g, '`$1`');

  // Convert multi-line code blocks (text between triple backticks)
  markdown = markdown.replace(/```([\s\S]*?)```/g, '```$1```');

  // Convert blockquotes (lines starting with >)
  markdown = markdown.replace(/^>\s+(.+)$/gm, '> $1');

  // Convert horizontal rules (---, ***, ___)
  markdown = markdown.replace(/^(\-{3,}|\*{3,}|_{3,})$/gm, '---');

  // Clean up extra whitespace
  markdown = markdown.replace(/\n{3,}/g, '\n\n');

  return markdown.trim();
};

/**
 * Extract text content from a URL
 */
export const extractTextFromUrl = async (url) => {
  try {
    // Validate URL
    new URL(url);

    // Use a CORS proxy for client-side extraction
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl);
    const data = await response.json();

    if (!data.contents) {
      throw new Error('Could not fetch content from URL');
    }

    // Parse HTML and extract text
    const parser = new DOMParser();
    const doc = parser.parseFromString(data.contents, 'text/html');
    
    // Remove script and style elements
    const scripts = doc.querySelectorAll('script, style');
    scripts.forEach(script => script.remove());

    // Get text content
    const text = doc.body.innerText || doc.body.textContent;
    
    return text.trim();
  } catch (error) {
    throw new Error(`Failed to extract text: ${error.message}`);
  }
};
