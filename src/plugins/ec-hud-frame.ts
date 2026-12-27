import { definePlugin } from 'astro-expressive-code';
import { h, s, select } from 'astro-expressive-code/hast';

const LANGS: Record<string, { name: string; color: string }> = {
  bash: { name: 'Bash', color: '#0dae5e' },
  csharp: { name: 'C#', color: '#8159ff' },
  css: { name: 'CSS', color: '#30c2f6' },
  erb: { name: 'ERB', color: '#f42053' },
  go: { name: 'Go', color: '#30c2f6' },
  html: { name: 'HTML', color: '#f68c30' },
  js: { name: 'JavaScript', color: '#f0aa05' },
  json: { name: 'JSON', color: '#f0aa05' },
  powershell: { name: 'PowerShell', color: '#30c2f6' },
  python: { name: 'Python', color: '#0dae5e' },
  ruby: { name: 'Ruby', color: '#f42053' },
  text: { name: 'Text', color: '#8f8e8d' },
  ts: { name: 'TypeScript', color: '#30c2f6' },
  tsx: { name: 'TSX', color: '#30c2f6' },
  yaml: { name: 'YAML', color: '#f68c30' },
};

/** The spaces a line starts with, counting a tab as four. */
const indentOf = (line: string) => line.match(/^[ \t]*/)![0].replaceAll('\t', '    ').length;

export function pluginHudFrame() {
  return definePlugin({
    name: 'HUD frame',
    hooks: {
      // Two-space indents: a block indented in fours is halved. One that already uses twos is left alone.
      preprocessCode: ({ codeBlock }) => {
        const lines = codeBlock.getLines().filter((line) => line.text.trim());
        if (lines.some((line) => indentOf(line.text) % 4)) return;
        for (const line of lines) {
          const old = line.text.match(/^[ \t]*/)![0].length;
          if (old) line.editText(0, old, ' '.repeat(indentOf(line.text) / 2));
        }
      },

      // The bar at the top of the block: language (and file name, if set) on the left, copy on the right.
      postprocessRenderedBlock: ({ codeBlock, renderData }) => {
        const header = select('figcaption.header', renderData.blockAst);
        if (!header) return;
        const lang = LANGS[codeBlock.language] ?? { name: codeBlock.language, color: '#8f8e8d' };
        const file = codeBlock.props.title;
        header.children = [
          h('span', { className: 'hd-dot', style: `background:${lang.color}` }),
          h('span', { className: 'hd-lang' }, lang.name),
          ...(file ? [h('span', { className: 'hd-file' }, file)] : []),
          h(
            'button',
            {
              type: 'button',
              className: 'hd-copy',
              ariaLabel: `Copy ${file || `${lang.name} code`}`,
              dataCode: codeBlock.code,
            },
            [
              s(
                'svg',
                {
                  width: 13,
                  height: 13,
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
            ],
          ),
        ];
      },
    },
  });
}
