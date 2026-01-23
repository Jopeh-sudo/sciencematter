import { source } from '@/lib/source';
import type { Graph } from '../components/graph-view';

export function buildGraph(): Graph {
  const pages = source.getPages();
  const graph: Graph = { links: [], nodes: [] };
  const pageUrls = new Set(pages.map(p => p.url));

  for (const page of pages) {
    graph.nodes.push({
      id: page.url,
      url: page.url,
      text: page.data.title,
      description: page.data.description,
    });

    // Try to extract links from processed markdown content
    const processedContent = page.data.body?.raw || '';
    
    // Extract markdown links: [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const links = new Set<string>();
    let match;
    
    while ((match = linkRegex.exec(processedContent)) !== null) {
      const href = match[2];
      // Normalize the href and check if it's an internal link
      const normalizedHref = href.startsWith('/') ? href : `/${href}`;
      if (pageUrls.has(normalizedHref)) {
        links.add(normalizedHref);
      }
    }

    // Also check for extractedReferences as fallback
    const { extractedReferences = [] } = page.data;
    for (const ref of extractedReferences) {
      const refPage = source.getPageByHref(ref.href);
      if (refPage) {
        links.add(refPage.page.url);
      }
    }

    // Add links to graph
    for (const targetUrl of links) {
      if (targetUrl !== page.url) { // Avoid self-links
        graph.links.push({
          source: page.url,
          target: targetUrl,
        });
      }
    }
  }

  return graph;
}
