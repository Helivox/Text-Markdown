import React, { useState, useEffect } from 'react';
import { Copy, Moon, Sun, Loader } from 'lucide-react';
import { textToMarkdown, extractTextFromUrl } from './utils/textToMarkdown';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [url, setUrl] = useState('');
  const [plainText, setPlainText] = useState('');
  const [markdownText, setMarkdownText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Apply dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Auto-generate markdown when text changes
  useEffect(() => {
    if (plainText.trim()) {
      setMarkdownText(textToMarkdown(plainText));
      setError('');
    } else {
      setMarkdownText('');
    }
  }, [plainText]);

  const handleExtractFromUrl = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const extractedText = await extractTextFromUrl(url);
      setPlainText(extractedText);
    } catch (err) {
      setError(err.message || 'Failed to extract text from URL');
      setPlainText('');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMarkdown = () => {
    if (markdownText) {
      navigator.clipboard.writeText(markdownText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClearAll = () => {
    setUrl('');
    setPlainText('');
    setMarkdownText('');
    setError('');
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 to-indigo-100 text-gray-900'}`}>
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Text to Markdown
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Convert plain text to markdown format instantly
            </p>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* URL Extraction Section */}
        <div className="mb-8 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold mb-4">Extract Text from Link</h2>
          <div className="flex gap-3 flex-col sm:flex-row">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste link here (e.g., https://example.com)"
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
              disabled={loading}
            />
            <button
              onClick={handleExtractFromUrl}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Extracting...
                </>
              ) : (
                'Extract'
              )}
            </button>
          </div>
          {error && (
            <p className="text-red-600 dark:text-red-400 text-sm mt-3">{error}</p>
          )}
        </div>

        {/* Main Converter Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Plain Text</h2>
            <textarea
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              placeholder="Paste your text here..."
              className="w-full h-96 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white resize-none transition-colors"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {plainText.length} characters
            </p>
          </div>

          {/* Output Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Generated Markdown</h2>
              <button
                onClick={handleCopyMarkdown}
                disabled={!markdownText}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors text-sm"
              >
                <Copy size={16} />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <textarea
              value={markdownText}
              readOnly
              placeholder="Generated markdown will appear here..."
              className="w-full h-96 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none dark:bg-gray-700 dark:text-white resize-none bg-gray-50 dark:bg-gray-600 transition-colors"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {markdownText.length} characters
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleClearAll}
            className="px-6 py-3 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-colors"
          >
            Clear All
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 mt-12 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
        <p>Text to Markdown Converter • Built with React & Vite</p>
      </footer>
    </div>
  );
}
