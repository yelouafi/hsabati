import { dismissInstallBanner, installMode, promptInstall, showInstallBanner, type ManualInstall } from '../lib/install';
import { liveExpenses, liveIncomes } from '../lib/store';
import { closeSheet, openSheet } from '../lib/ui';
import { Icon } from './common';

function InstallSteps({ mode }: { mode: ManualInstall }) {
  const hasData = liveExpenses.value.length + liveIncomes.value.length > 0;
  return (
    <>
      <h2>Installer Hsabati</h2>
      {mode === 'ios' ? (
        <ol class="steps">
          <li>Touchez <b>Partager</b> <Icon.share /> (parfois rangé dans le menu <b>⋯</b>).</li>
          <li>Choisissez <b>Sur l’écran d’accueil</b>.</li>
          <li>Touchez <b>Ajouter</b>.</li>
        </ol>
      ) : (
        <ol class="steps">
          <li>Ouvrez le menu <b>⋮</b> de Firefox.</li>
          <li>Choisissez <b>Installer</b> ou <b>Ajouter à l’écran d’accueil</b>.</li>
        </ol>
      )}
      {/* iOS gives a home-screen app its own storage, separate from Safari. */}
      {mode === 'ios' && hasData && (
        <p class="muted small">
          L’app installée démarre vide : faites d’abord une sauvegarde ici (Réglages), puis restaurez-la dans l’app.
        </p>
      )}
      <button type="button" class="btn-primary wide" onClick={() => closeSheet()}>Compris</button>
    </>
  );
}

function install() {
  const mode = installMode.value;
  if (mode === 'prompt') promptInstall();
  else if (mode) openSheet(<InstallSteps mode={mode} />);
}

/** Slim invitation on the entry screen, until installed or dismissed. */
export function InstallBanner() {
  if (!showInstallBanner.value) return null;
  return (
    <div class="install-banner">
      <span>Garder Hsabati sur l’écran d’accueil</span>
      <button type="button" class="btn-soft" onClick={install}>Installer</button>
      <button type="button" class="install-close" aria-label="Masquer" onClick={dismissInstallBanner}><Icon.close /></button>
    </div>
  );
}

/** Always in the settings while the app can be installed. */
export function InstallCard() {
  if (!installMode.value) return null;
  return (
    <div class="card block">
      <h2>Installer l’app</h2>
      <p class="muted">Une icône sur l’écran d’accueil, en plein écran et même hors ligne.</p>
      <button type="button" class="btn-soft" onClick={install}>Installer</button>
    </div>
  );
}
