'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Avatar from './Avatar';
import { CH, Conversation } from '@/lib/mockData';
import { CURRENT_AGENT } from '@/lib/currentAgent';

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
  onComposer,
  onClaim,
}: {
  conv: Conversation;
  idx: number;
  composer: ComposerMode;
  claiming: boolean;
  onComposer: (m: ComposerMode) => void;
  onClaim: (ticketId: string) => void;
}) {
  const msgsRef = useRef<HTMLDivElement>(null);
  const ch = CH[conv.channel];
  const firstName = conv.name.split(' ')[0];
  const claimedLabel = conv.claimedBy === CURRENT_AGENT.uid ? 'you' : conv.claimedBy;

  // Auto-scroll to the latest message whenever the open conversation changes.
  useEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conv.id]);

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
          {conv.ticketStatus === 'open' && (
            <button className="resolve" onClick={() => onClaim(conv.id)} disabled={claiming}>
              <Icon name="inbox" /> {claiming ? 'Claiming…' : 'Claim'}
            </button>
          )}
          {conv.ticketStatus === 'claimed' && (
            <span className="openpill">Claimed by {claimedLabel}</span>
          )}
          {conv.ticketStatus === 'resolved' && <span className="openpill">Resolved</span>}
          <button className="toolbtn" title="Snooze">
            <Icon name="schedule" />
          </button>
          <button className="toolbtn" title="More">
            <Icon name="more_horiz" />
          </button>
          <button className="resolve">
            <Icon name="check_circle" /> Resolve
          </button>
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
                <Avatar name="Nina Dewael" idx={99} size={30} />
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
            placeholder={
              composer === 'note'
                ? 'Add a private note. Only your team can see this.'
                : `Reply to ${firstName}. Press Enter to send, Shift + Enter for a new line.`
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
            <button className={`send ${composer === 'note' ? 'note' : ''}`}>
              <Icon name="send" /> Send
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
