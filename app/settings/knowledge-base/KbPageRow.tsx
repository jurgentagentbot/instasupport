'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/app/components/Icon';

interface Chunk {
  chunkIndex: number;
  content: string;
}

interface Props {
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
  chunkCount: number;
  lastSynced: string;
  chunks: Chunk[];
  isLast: boolean;
}

export default function KbPageRow({ pageTitle, pageUrl, chunkCount, lastSynced, chunks, isLast }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <tr
        onClick={() => setOpen((o) => !o)}
        style={{
          borderBottom: open || !isLast ? '1px solid var(--border-1)' : 'none',
          cursor: 'pointer',
        }}
      >
        <td style={tdStyle}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 16, color: 'var(--fg-3)', transition: 'transform 0.15s', transform: open ? 'rotate(90deg)' : 'rotate(0deg)', display: 'inline-flex' }}>
              <Icon name="chevron_right" />
            </span>
            <Link
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}
              onClick={(e) => e.stopPropagation()}
            >
              {pageTitle}
            </Link>
          </span>
        </td>
        <td style={{ ...tdStyle, textAlign: 'center', color: 'var(--fg-3)' }}>{chunkCount}</td>
        <td style={{ ...tdStyle, color: 'var(--fg-3)' }}>{lastSynced}</td>
      </tr>

      {open && (
        <tr style={{ borderBottom: isLast ? 'none' : '1px solid var(--border-1)' }}>
          <td colSpan={3} style={{ padding: '0 20px 16px', background: 'var(--bg-app)' }}>
            {chunks.map((chunk) => (
              <div
                key={chunk.chunkIndex}
                style={{
                  marginTop: 12,
                  border: '1px solid var(--border-1)',
                  borderRadius: 6,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '6px 12px',
                    background: 'var(--neutral-20, #f0f0f0)',
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--fg-3)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Chunk {chunk.chunkIndex + 1}
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    fontSize: 12,
                    lineHeight: 1.6,
                    color: 'var(--fg-2)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxHeight: 240,
                    overflowY: 'auto',
                    background: 'var(--white)',
                  }}
                >
                  {chunk.content}
                </div>
              </div>
            ))}
          </td>
        </tr>
      )}
    </>
  );
}

const tdStyle: React.CSSProperties = {
  padding: '14px 20px',
  color: 'var(--fg-1)',
  verticalAlign: 'middle',
};
