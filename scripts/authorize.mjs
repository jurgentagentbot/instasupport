// One-time login to connect the development@instaclause.com mailbox.
//
// Run with:  npm run authorize
// It prints a URL. Open it WHILE LOGGED IN AS development@instaclause.com,
// click Allow, and it saves a long-lived "pass" (refresh token) to
// .secrets/token.json. The app then reads mail on its own — no more logins.
//
// Scopes: read the mailbox (to ingest mail) AND send (to reply in-thread).
// Adding the send scope means a fresh Google consent screen on the next run.

import { google } from 'googleapis';
import http from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
];
const PORT = 5555;
const REDIRECT = `http://127.0.0.1:${PORT}/oauth2callback`;
const CLIENT_PATH = new URL('../.secrets/oauth-client.json', import.meta.url);
const TOKEN_PATH = new URL('../.secrets/token.json', import.meta.url);

const raw = JSON.parse(readFileSync(CLIENT_PATH, 'utf8'));
const cfg = raw.installed || raw.web;
if (!cfg?.client_id || !cfg?.client_secret) {
  console.error('Could not find client_id/client_secret in .secrets/oauth-client.json');
  process.exit(1);
}

const oauth2 = new google.auth.OAuth2(cfg.client_id, cfg.client_secret, REDIRECT);
const authUrl = oauth2.generateAuthUrl({
  access_type: 'offline', // ask for a long-lived refresh token
  prompt: 'consent',      // force a refresh token even on re-runs
  scope: SCOPES,
});

const server = http.createServer(async (req, res) => {
  if (!req.url.startsWith('/oauth2callback')) {
    res.writeHead(404);
    res.end();
    return;
  }
  const params = new URL(req.url, REDIRECT).searchParams;
  const error = params.get('error');
  const code = params.get('code');

  if (error) {
    res.end(`Authorization failed: ${error}. You can close this tab.`);
    console.error('\n❌ Authorization failed:', error);
    server.close();
    process.exit(1);
  }
  if (!code) {
    res.writeHead(400);
    res.end('Missing authorization code.');
    return;
  }

  try {
    const { tokens } = await oauth2.getToken(code);
    if (!tokens.refresh_token) {
      res.end('Got a token but no long-lived pass. Close this tab and re-run after revoking prior access.');
      console.error('\n❌ No refresh_token returned. Revoke prior consent for this app and re-run.');
      server.close();
      process.exit(1);
    }
    writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
    res.end('Success! development@ is connected. Close this tab and return to the terminal.');
    console.log('\n✅ Connected. Saved the mailbox pass to .secrets/token.json');
    server.close();
    process.exit(0);
  } catch (e) {
    res.writeHead(500);
    res.end('Error exchanging code: ' + e.message);
    console.error('\n❌ Token exchange error:', e.message);
    server.close();
    process.exit(1);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('\n1) Open this URL in your browser — make sure you are signed in as');
  console.log('   development@instaclause.com (use an incognito window if easier):\n');
  console.log('   ' + authUrl + '\n');
  console.log('2) Click Allow. The page will say "Success".');
  console.log('   Waiting for you to approve…\n');
});
