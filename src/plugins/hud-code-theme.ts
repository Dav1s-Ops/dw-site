const BLUE = '#30c2f6';
const SMOKE = '#e6e5e4';
const YELLOW = '#f0aa05';
const GREEN = '#0dae5e';
const ORANGE = '#f68c30';
const GRAY = '#8f8e8d';

export default {
  name: 'dw-hud',
  type: 'dark',
  colors: {
    'editor.background': '#0a0a0a',
    'editor.foreground': SMOKE,
    'editorLineNumber.foreground': '#4f4e4d',
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#6f6e6d', fontStyle: 'italic' } },
    { scope: ['punctuation', 'meta.brace', 'keyword.operator', 'meta.tag.sgml'], settings: { foreground: GRAY } },
    {
      scope: [
        'keyword',
        'storage',
        'storage.type',
        'storage.modifier',
        'entity.name.tag',
        'entity.other.attribute-name.class',
        'entity.other.attribute-name.id',
        'entity.other.attribute-name.pseudo-class',
        'entity.name.type',
        'entity.name.class',
        'support.class',
        'support.type',
      ],
      settings: { foreground: BLUE },
    },
    {
      scope: ['support.type.property-name', 'meta.property-name', 'variable', 'variable.other'],
      settings: { foreground: SMOKE },
    },
    {
      scope: [
        'constant',
        'constant.numeric',
        'constant.language',
        'support.constant',
        'keyword.other.unit',
        'entity.other.attribute-name',
        'meta.property-value',
        'variable.other.constant',
      ],
      settings: { foreground: YELLOW },
    },
    {
      scope: ['string', 'string.quoted', 'punctuation.definition.string', 'string.regexp'],
      settings: { foreground: GREEN },
    },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call', 'variable.function'],
      settings: { foreground: ORANGE },
    },
  ],
};
