import type { Metadata } from 'next';
import './globals.css';
// Minimal "Version B" inbox styles — only render when the Minimal UI flag is on
// (MinimalInbox). Self-contained, `mb-`-prefixed; delete to drop that mode.
import './minimal-inbox.css';
import { I18nProvider } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Instaclause · Support Inbox',
  description: 'Shared support inbox for the Instaclause team.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
