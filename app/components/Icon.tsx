import { CSSProperties } from 'react';
import { ICONS } from '@/lib/icons';

/**
 * Renders one of the inline line-icons from lib/icons.ts.
 * Size/color come from the surrounding CSS (icons draw at 1em), matching the
 * prototype's `.mi` behaviour. Pass `style` for the few one-off inline sizes.
 */
export default function Icon({ name, style }: { name: string; style?: CSSProperties }) {
  const path = ICONS[name];
  if (!path) return null;
  return (
    <span className="mi" style={style}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: path }}
      />
    </span>
  );
}
