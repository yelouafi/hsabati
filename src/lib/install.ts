import { computed, signal } from '@preact/signals';
import { saveSettings, settings } from './store';
import { toast } from './ui';

/**
 * Installing the PWA. Chromium browsers (Chrome, Edge, Samsung Internet) fire
 * `beforeinstallprompt` only when the app can be installed and is not already:
 * that event is both our "not installed" signal and what opens the prompt.
 * Safari on iOS and Firefox on Android have no such API, so there we can only
 * explain the menu steps, and can't tell if the app is already installed.
 */
type InstallPromptEvent = Event & {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export type ManualInstall = 'ios' | 'firefox-android';

const standalone = matchMedia('(display-mode: standalone)');
const inApp = () => standalone.matches || (navigator as { standalone?: boolean }).standalone === true;

const installed = signal(inApp());
const promptEvent = signal<InstallPromptEvent | null>(null);

standalone.addEventListener('change', () => { if (inApp()) installed.value = true; });
// Module scope: the event can fire before the app has finished loading.
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); // our own button replaces the browser's banner
  promptEvent.value = e as InstallPromptEvent;
  installed.value = false; // e.g. uninstalled while this tab was open
});
window.addEventListener('appinstalled', () => {
  installed.value = true;
  promptEvent.value = null;
  toast('Hsabati est installée sur votre écran d’accueil');
});

function detectManual(): ManualInstall | null {
  const ua = navigator.userAgent;
  // iPadOS presents itself as a Mac, but with a touch screen.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua) && /Firefox/.test(ua)) return 'firefox-android';
  return null;
}
const manual = detectManual();

/** How the app can be installed from here; null when installed or not possible. */
export const installMode = computed<'prompt' | ManualInstall | null>(() =>
  installed.value ? null : promptEvent.value ? 'prompt' : manual);

export const showInstallBanner = computed(() => !!installMode.value && !settings.value.installDismissed);

export const dismissInstallBanner = () => saveSettings({ installDismissed: true });

/** Open the browser's install dialog (must be called from a tap). */
export async function promptInstall(): Promise<void> {
  const e = promptEvent.value;
  if (!e) return;
  promptEvent.value = null; // an event can only be used once
  await e.prompt();
  if ((await e.userChoice).outcome === 'dismissed') await dismissInstallBanner();
}
