import { definePlugin } from 'astro-expressive-code';
import { h, s, select } from 'astro-expressive-code/hast';

/** The header dot's color, by language. */
const DOT: Record<string, string> = {
  css: '#30c2f6',
  scss: '#30c2f6',
  html: '#f68c30',
  erb: '#f68c30',
  xml: '#f68c30',
  js: '#f0aa05',
  javascript: '#f0aa05',
  jsx: '#f0aa05',
  ts: '#f0aa05',
  tsx: '#f0aa05',
  json: '#f0aa05',
  csharp: '#8159ff',
  cs: '#8159ff',
  ruby: '#f42053',
  rb: '#f42053',
  python: '#0dae5e',
  py: '#0dae5e',
};

export function pluginHudFrame() {
  return definePlugin({
    name: 'HUD frame header',
    hooks: {
      postprocessRenderedBlock: ({ codeBlock, renderData }) => {
        const header = select('figcaption.header', renderData.blockAst);
        if (!header) return;
        const lang = codeBlock.language;
        const file = codeBlock.props.title || 'snippet';
        header.children = [
          h('span', { className: 'hd-dot', style: `background:${DOT[lang] ?? '#8f8e8d'}` }),
          h('span', { className: 'hd-file' }, file),
          h('span', { className: 'hd-lang' }, lang),
          h('button', { type: 'button', className: 'hd-copy', ariaLabel: `Copy ${file}`, dataCode: codeBlock.code }, [
            s(
              'svg',
              {
                width: 14,
                height: 14,
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 2,
                ariaHidden: 'true',
              },
              [s('rect', { x: 8, y: 8, width: 13, height: 13, rx: 1 }), s('path', { d: 'M4 16V4a1 1 0 0 1 1-1h11' })],
            ),
            h('span', { className: 'hd-copied' }, 'Copied'),
            h('span', { className: 'sr-only', ariaLive: 'polite' }),
          ]),
        ];
      },
    },
  });
}
