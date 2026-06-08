// /settings has no screen of its own — it lands on Account settings, the first
// sub-section (matching how the rail lists them top-to-bottom).
import { redirect } from 'next/navigation';

export default function SettingsIndex() {
  redirect('/settings/account');
}
