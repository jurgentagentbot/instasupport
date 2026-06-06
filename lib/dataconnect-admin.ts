// Server-side ("admin") connection to the Data Connect database.
//
// This is the ONE place that opens a privileged connection to the SQL database
// (Cloud SQL for PostgreSQL, via Firebase Data Connect). Our internal API routes
// (app/api/internal/*) call `adminGraphql(...)` to read and write data with
// elevated rights — bypassing the per-user @auth policies, because these routes
// have already done their own checking (shared secret / session).
//
// Where the database lives is decided entirely by ONE environment variable:
//
//   DATA_CONNECT_EMULATOR_HOST set   -> talk to the FREE local emulator on your
//                                       Mac (development). No cloud, no cost.
//   DATA_CONNECT_EMULATOR_HOST unset -> talk to the real Cloud SQL database
//                                       (production). Uses the service-account
//                                       credentials provided by the host.
//
// So the exact same code runs locally and in the cloud; only the env var flips.
// This module touches firebase-admin (Node-only) and must never run in the
// browser — it is imported only by server route handlers.

import { initializeApp, getApps } from 'firebase-admin/app';
import { getDataConnect } from 'firebase-admin/data-connect';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID ?? 'instasupport-app-development';
const SERVICE_ID = process.env.DATACONNECT_SERVICE_ID ?? 'instasupport-service';
const LOCATION = process.env.DATACONNECT_LOCATION ?? 'europe-west1';

function dataConnect() {
  // initializeApp must run exactly once per process; Next.js hot-reload can load
  // this module repeatedly, so guard on the already-initialised app list.
  if (!getApps().length) {
    initializeApp({ projectId: PROJECT_ID });
  }
  return getDataConnect({ serviceId: SERVICE_ID, location: LOCATION });
}

// Run an arbitrary GraphQL operation against the database as admin and return
// just the `data` payload. Throws if the operation errors.
export async function adminGraphql<T = Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const res = await dataConnect().executeGraphql<T, Record<string, unknown>>(query, { variables });
  return res.data;
}
