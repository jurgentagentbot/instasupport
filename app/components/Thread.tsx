'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Icon from './Icon';
import Avatar from './Avatar';
import { CH, Conversation } from '@/lib/mockData';

export type ComposerMode = 'reply' | 'note';

// Renders an email's HTML inside a sandboxed iframe: scripts are disabled (no
// `allow-scripts`) and the email's CSS can't leak out into the app. We size it
// to its content after it loads.
function EmailHtml({ html }: { html: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(160);
  function resize() {
    const doc = ref.current?.contentDocument;
    if (doc?.body) setHeight(doc.body.scrollHeight + 8);
  }
  return (
    <iframe
      ref={ref}
      className="emailframe"
      title="Email message"
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      srcDoc={html}
      onLoad={() => {
        resize();
        // Re-measure once images have had a chance to finish loading.
        setTimeout(resize, 400);
      }}
      style={{ height }}
    />
  );
}

export default function Thread({
  conv,
  idx,
  composer,
  claiming,
  classifying,
  meName,
  onComposer,
  onClaim,
  onClassify,
  onResolve,
  onReopen,
  onBlockToggle,
  onToggleRead,
  onSend,
}: {
  conv: Conversation;
  idx: number;
  composer: ComposerMode;
  claiming: boolean;
  classifying: boolean;
  meName: string;
  onComposer: (m: ComposerMode) => void;
  onClaim: (ticketId: string) => void;
  onClassify: (ticketId: string) => void;
  onResolve: (ticketId: string) => void;
  onReopen: (ticketId: string) => void;
  onBlockToggle: (ticketId: string, next: 'blocked' | 'claimed') => void;
  onToggleRead: (ticketId: string, isRead: boolean) => void;
  onSend: (ticketId: string, body: string) => Promise<void> | void;
}) {
  const msgsRef = useRef<HTMLDivElement>(null);
  const ch = CH[conv.channel];
  const firstName = conv.name.split(' ')[0];
  // "you" when the signed-in agent holds the claim, otherwise who does (email).
  const claimedLabel = conv.assignedToMe ? 'you' : conv.claimedBy;

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  // The "···" overflow menu in the header (holds the "Assign to me" action).
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!moreOpen) return;
    function onDown(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    }
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') setMoreOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  // Auto-scroll to the latest message whenever the open conversation changes.
  useEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conv.id]);

  // A fresh conversation starts with an empty composer.
  useEffect(() => {
    setDraft('');
    setSendError(null);
  }, [conv.id]);

  // Send the reply into the customer's email thread (reply mode only).
  async function handleSend() {
    const text = draft.trim();
    if (!text || sending || composer !== 'reply') return;
    setSending(true);
    setSendError(null);
    try {
      await onSend(conv.id, text);
      setDraft('');
    } catch (e) {
      setSendError(e instanceof Error ? e.message : 'Failed to send');
    } finally {
      setSending(false);
    }
  }
  function handleKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <section className="pane thread">
      <div className="thread__head">
        <Avatar name={conv.name} idx={idx} size={44} />
        <div className="thread__who">
          <div className="thread__name">{conv.name}</div>
          <div className="thread__sub">
            <Icon name={ch.icon} /> {ch.label}
          </div>
        </div>
        <div className="thread__actions">
          {conv.ticketStatus === 'claimed' && (
            <span className="openpill">Assigned to {claimedLabel}</span>
          )}
          {conv.ticketStatus === 'blocked' && (
            <span className="openpill openpill--blocked">Blocked · {claimedLabel}</span>
          )}
          {conv.ticketStatus === 'resolved' && <span className="openpill">Resolved</span>}
          <button
            className="toolbtn"
            title="Mark unread"
            onClick={() => onToggleRead(conv.id, false)}
          >
            <Icon name="mail" />
          </button>
          <button className="toolbtn" title="Snooze">
            <Icon name="schedule" />
          </button>
          <button
            className="toolbtn"
            title="Label with AI"
            disabled={classifying}
            onClick={() => onClassify(conv.id)}
          >
            <Icon name="auto_awesome" />
          </button>
          {conv.ticketStatus === 'open' && (
            <div className="toolwrap" ref={moreRef}>
              <button
                className={`toolbtn ${moreOpen ? 'is-open' : ''}`}
                title="More"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((o) => !o)}
              >
                <Icon name="more_horiz" />
              </button>
              {moreOpen && (
                <div className="menu" role="menu">
                  <button
                    className="menu__item"
                    role="menuitem"
                    disabled={claiming}
                    onClick={() => {
                      onClaim(conv.id);
                      setMoreOpen(false);
                    }}
                  >
                    {claiming ? 'Assigning…' : 'Assign to me'}
                  </button>
                </div>
              )}
            </div>
          )}
          {conv.ticketStatus === 'claimed' && (
            <button className="resolve" onClick={() => onBlockToggle(conv.id, 'blocked')}>
              <Icon name="outlined_flag" /> Block
            </button>
          )}
          {conv.ticketStatus === 'blocked' && (
            <button className="resolve" onClick={() => onBlockToggle(conv.id, 'claimed')}>
              <Icon name="outlined_flag" /> Unblock
            </button>
          )}
          {conv.ticketStatus === 'resolved' ? (
            <button className="resolve" onClick={() => onReopen(conv.id)}>
              <Icon name="inbox" /> Re-open
            </button>
          ) : (
            <button className="resolve" onClick={() => onResolve(conv.id)}>
              <Icon name="check_circle" /> Resolve
            </button>
          )}
        </div>
      </div>

      <div className="msgs" ref={msgsRef}>
        {conv.msgs.map((m, i) => {
          if (m.type === 'sep') {
            return (
              <div className="daysep" key={i}>
                <span>{m.t}</span>
              </div>
            );
          }
          if (m.type === 'sys') {
            return (
              <div className="sys" key={i}>
                {m.t}
              </div>
            );
          }
          if (m.type === 'note') {
            return (
              <div className="note" key={i}>
                <div className="note__label">
                  <Icon name="lock" /> Private note
                </div>
                <div className="note__body" dangerouslySetInnerHTML={{ __html: m.html }} />
                <div className="meta">
                  {m.who} · {m.at}
                </div>
              </div>
            );
          }
          const isOut = m.type === 'out';
          return (
            <div className={`row ${m.type} ${m.html ? 'has-html' : ''}`} key={i}>
              {isOut ? (
                <Avatar name={meName} idx={99} size={30} />
              ) : (
                <Avatar name={conv.name} idx={idx} size={30} />
              )}
              <div className="bubblewrap">
                {m.html ? <EmailHtml html={m.html} /> : <div className="bubble">{m.t}</div>}
                <div className="meta">
                  {m.at} {isOut && m.read ? <Icon name="done_all" /> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="composer">
        <div className="composer__tabs">
          <div
            className={`ctab ${composer === 'reply' ? 'is-active' : ''}`}
            onClick={() => onComposer('reply')}
          >
            Reply
          </div>
          <div
            className={`ctab note ${composer === 'note' ? 'is-active' : ''}`}
            onClick={() => onComposer('note')}
          >
            Private note
          </div>
        </div>
        <div className={`composer__box ${composer === 'note' ? 'note' : ''}`}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKey}
            disabled={sending}
            placeholder={
              composer === 'note'
                ? 'Add a private note. Only your team can see this.'
                : `Reply to ${firstName}. Press ⌘ + Enter to send, Enter for a new line.`
            }
          />
          <div className="composer__bar">
            <button className="cbtn" title="Bold">
              <Icon name="format_bold" />
            </button>
            <button className="cbtn" title="Italic">
              <Icon name="format_italic" />
            </button>
            <button className="cbtn" title="Attach">
              <Icon name="attach_file" />
            </button>
            <button className="cbtn" title="Emoji">
              <Icon name="sentiment_satisfied" />
            </button>
            <button className="cbtn" title="Canned response">
              <Icon name="bolt" />
            </button>
            <button
              className={`send ${composer === 'note' ? 'note' : ''}`}
              onClick={handleSend}
              disabled={sending || composer !== 'reply' || !draft.trim()}
            >
              <Icon name="send" /> {sending ? 'Sending…' : 'Send'}
            </button>
          </div>
          {sendError && (
            <div style={{ color: '#DE350B', fontSize: 12, padding: '6px 8px 0' }}>
              {sendError}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
