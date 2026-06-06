import { AV } from '@/lib/mockData';

/**
 * Initials avatar. Color is chosen by `idx % palette.length` (the prototype
 * keys this off the conversation's index in the master list), so a contact's
 * color stays stable everywhere it appears.
 */
export default function Avatar({ name, idx, size }: { name: string; idx: number; size: number }) {
  const a = AV[idx % AV.length];
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <span
      className="av"
      style={{
        width: size,
        height: size,
        background: a.bg,
        color: a.fg,
        fontSize: Math.round(size * 0.36),
      }}
    >
      {initials}
    </span>
  );
}
