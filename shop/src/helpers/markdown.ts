import hljs from 'highlight.js';
import 'highlight.js/styles/monokai.min.css';
import MarkdownIt from 'markdown-it';
import markdownReplace from './markdownReplace';

export default function mdToHtml(markdown: string, html: boolean = false) {
  const md = new MarkdownIt({
    html,
    xhtmlOut: true,
    linkify: true,
    typographer: true,
    quotes: '“”‘’',
    langPrefix: 'hljs duonguyen-code language-',
    highlight: function (str: string, lang: string) {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return hljs.highlight(str, {
            language: lang,
          }).value;
        } catch (_) {
          console.warn(
            `Error highlighting code block with language "${lang}":`,
            _
          );
          return ''; // use external default escaping
        }
      } else {
        try {
          return hljs.highlightAuto(str).value;
        } catch (_) {
          console.warn(
            'Error highlighting code block with auto-detected language:',
            _
          );
          return ''; // use external default escaping
        }
      }
    },
  });
  return md?.render(markdownReplace(markdown));
}

export function mdToText(markdown: string) {
  return mdToHtml(markdown, false)
    .replace(/<[^>]*>?/gm, '')
    .replace(/\n/gm, ' ')
    .trim();
}
