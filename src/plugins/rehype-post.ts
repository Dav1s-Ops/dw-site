import { is, type Test } from 'unist-util-is';
import { SKIP, visit } from 'unist-util-visit';
import type { Element, ElementContent, Root } from 'hast';

const CODE: Test = { tagName: 'pre' };
const HEADING: Test = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((tagName) => ({ tagName }));
const PARAGRAPH: Test = { tagName: 'p' };
const IMAGE: Test = { tagName: 'img' };
const RULE: Test = { tagName: 'hr' };

const el = (tagName: string, properties: Element['properties'], children: ElementContent[] = []): Element => ({
  type: 'element',
  tagName,
  properties,
  children,
});
const text = (value: string): ElementContent => ({ type: 'text', value });
const pad = (n: number) => String(n).padStart(2, '0');

/** The "◆ 01" line above a section. */
const marker = (n: number) =>
  el('p', { className: ['sec-no'], ariaHidden: 'true' }, [el('span', { className: ['sec-dia'] }), text(pad(n))]);

/** Puts "◆ 01" above a section's heading and a line below it, unless the post already has a `---` there. */
function dressSection(parent: Root | Element, heading: Element, n: number) {
  const kids = parent.children;
  const at = kids.indexOf(heading);
  const next = kids.slice(at + 1).find((c) => !(c.type === 'text' && !c.value.trim()));
  if (!(next?.type === 'element' && is(next, RULE))) kids.splice(at + 1, 0, el('hr', {}));
  kids.splice(at, 0, marker(n));
}

/** One viewfinder corner: an L in the post's accent, at one corner of the frame. */
const corner = (pos: string, d: string) =>
  el('svg', { className: ['fig-vf', pos], viewBox: '0 0 16 16', ariaHidden: 'true' }, [el('path', { d })]);

/** The image of a paragraph that holds nothing else, or undefined. */
function loneImage(node: Element) {
  if (!is(node, PARAGRAPH)) return;
  const kids = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
  const img = kids[0];
  if (kids.length === 1 && img.type === 'element' && is(img, IMAGE)) return img;
}

/** A button (it opens the lightbox) around the framed image, and a caption "FIG 01 // <alt text>". */
function figure(img: Element, n: number) {
  const num = pad(n);
  const alt = String(img.properties.alt ?? '').trim();
  img.properties = { ...img.properties, loading: 'lazy', decoding: 'async' };

  return el('figure', { className: ['fig'] }, [
    el(
      'button',
      { type: 'button', className: ['fig-frame'], dataLightbox: '', ariaLabel: `Open figure ${num} full size` },
      [el('span', { className: ['fig-in'] }, [corner('tr', 'M1 1h14v14'), corner('bl', 'M1 1v14h14'), img])],
    ),
    el('figcaption', { className: ['fig-cap'] }, [el('span', { className: ['fig-hint'] }, [text('Click to enlarge')])]),
  ]);
}

export default function rehypePost() {
  return (tree: Root) => {
    const headings: { node: Element; parent: Root | Element; level: number }[] = [];
    let figures = 0;

    visit(tree, 'element', (node, index, parent) => {
      if (!parent || index == null) return;

      const img = loneImage(node);
      if (img) {
        parent.children[index] = figure(img, ++figures);
        return SKIP;
      }

      // Code blocks hold no headings or figures, only many highlighting spans.
      if (is(node, CODE)) return SKIP;

      if (is(node, HEADING)) {
        headings.push({ node, parent, level: Number(node.tagName[1]) });
        return SKIP;
      }
    });

    // The shift depends on the highest level in the whole post, so headings change after the walk.
    const shift = 2 - Math.min(...headings.map((h) => h.level));
    let sections = 0;
    for (const { node, parent, level } of headings) {
      node.tagName = `h${Math.min(6, level + shift)}`;
      if (node.tagName === 'h2') dressSection(parent, node, ++sections);
    }
  };
}
