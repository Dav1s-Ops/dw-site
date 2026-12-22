import type { IconType } from 'react-icons';

const MASK = 'url(/moxfield.svg) center / 115% no-repeat';

export const MoxfieldIcon: IconType = ({ size = '1em', className, style}) => (
  <span
    aria-hidden="true"
    className={className}
    style={{ display: 'inline-block', width: size, height: size, backgroundColor: 'currentColor', mask: MASK, WebkitMask: MASK, ...style }}
  />
);