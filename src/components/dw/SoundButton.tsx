import * as React from 'react';
import { cn } from '@/lib/utils';
import { canHover } from '@/lib/motion';
import { sfx, type Sfx } from '@/stores/sound';

type Props = React.ComponentProps<'button'> & {
  color: string;
  hoverSound?: Sfx;
  clickSound?: Sfx;
};

/** shadcn Button + the portfolio's sound design. Hover blips only fire on mouse devices. */
export function SoundButton({
  color,
  hoverSound = 'focus',
  clickSound = 'select',
  className,
  style,
  children,
  onPointerEnter,
  onClick,
  ...props
}: Props) {
  return (
    <button
      {...props}
      className={cn('hud-tbtn', className)}
      style={{ ...(color ? { '--c': color } : {}), ...style } as React.CSSProperties}
      onPointerEnter={(e) => {
        if (canHover()) sfx(hoverSound, 0.12);
        onPointerEnter?.(e);
      }}
      onClick={(e) => {
        sfx(clickSound);
        onClick?.(e);
      }}
    >
      <span className="in">{children}</span>
    </button>
  );
}
