/**
 * Convert plain text to markdown format
 * Intelligently detects patterns and converts them to markdown
 */
export const textToMarkdown = (text) => {
  if (!text.trim()) return '';

  const lines = text.split('\n');
  const markdown = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // Skip empty lines
    if (!line.trim()) {
      markdown.push('');
      continue;
    }

    // Detect headings (ALL CAPS or Title Case on single line, or lines with multiple words)
    if (line.match(/^[A-Z][A-Z\s]+$/) && line.length < 50) {
      line = `## ${line}`;
    }
    // Detect subheadings (Title Case)
    else if (line.match(/^[A-Z][a-z]+(\s[A-Z][a-z]+)*$/) && line.length < 50 && !line.includes('.')) {
      line = `### ${line}`;
    }
    // Detect bullet points (lines starting with -, *, or •)
    else if (line.match(/^[\-\*•]\s+/)) {
      line = line.replace(/^[\-\*•]\s+/, '- ');
    }
    // Detect numbered lists
    else if (line.match(/^\d+[\.\)]\s+/)) {
      line = line.replace(/^\d+[\.\)]\s+/, (match) => {
        const num = match.match(/^\d+/)[0];
        return `${num}. `;
      });
    }
    // Detect bold patterns (WORDS IN CAPS or *word*)
    else {
      // Convert ALL CAPS words (3+ chars) to bold
      line = line.replace(/\b([A-Z]{3,})\b/g, '**$1**');
      
      // Convert *text* to bold
      line = line.replace(/\*([^*]+)\*/g, '**$1**');
      
      // Convert _text_ to italic
      line = line.replace(/_([^_]+)_/g, '*$1*');
    }

    // Convert URLs to markdown links
    line = line.replace(
      /(https?:\/\/[^\s]+)/g,
      '[$1]($1)'
    );

    markdown.push(line);
  }

  // Join lines and clean up
  let result = markdown.join('\n');
  
  // Remove multiple consecutive blank lines
  result = result.replace(/\n{3,}/g, '\n\n');

  return result.trim();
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
