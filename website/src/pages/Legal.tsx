import { marked } from 'marked';

/** Terms and privacy, from the same files the launcher shows */
export function Legal({ markdown }: { markdown: string }) {
  const html = marked.parse(markdown.replace('# Kelpie Client ', '# '), { async: false });
  return <article className="wrap legal" dangerouslySetInnerHTML={{ __html: html }} />;
}
