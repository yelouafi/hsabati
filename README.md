# Hsabati

Une petite app pour suivre l'argent reçu et dépensé, en deux secondes.
Elle s'installe sur le téléphone comme une vraie app (PWA), marche hors ligne
et garde les données sur le téléphone.

- **Caisses** : l'argent arrive dans une caisse (ex. Maison, Investissement).
  Chaque caisse affiche **Reçu · Dépensé · Solde**.
- **Postes** : on dépense sur un poste d'une caisse (Alimentation, Maison
  Tulip…), avec un budget facultatif.
- **Saisie express** : l'app s'ouvre sur le pavé numérique, en mode
  **Dépense** (dernier poste déjà choisi) ; un bouton **Recette** pour l'argent
  reçu. Au premier lancement, la caisse **Maison** et son poste **Divers** sont
  déjà là : on tape un montant et on enregistre. Tant qu'elle reste vide, cette
  caisse de départ disparaît d'elle-même si on restaure une sauvegarde ou si on
  importe dans une autre caisse.
- **Importer mes notes** : dans une caisse choisie, un format simple et sans
  ambiguïté (les notes en désordre se remettent d'abord au propre avec une IA :
  bouton « Copier les instructions pour l'IA ») :

  ```
  + 3000 salaire              ← recette dans la caisse
  # Alimentation              ← poste
  - 450 courses               ← dépense sur le poste au-dessus
  2026-10-12 - 300 boucher    ← date facultative
  // commentaire              ← ignoré
  ```

  Montants en chiffres (`1500` ou `1500,50`). Toute autre ligne est signalée
  avec son numéro et rien n'est importé tant qu'elle n'est pas corrigée.
- **Sauvegarde** : un fichier à envoyer sur Google Drive / WhatsApp, export CSV
  pour Excel, restauration.

## Installation sur Android

1. Ouvrir l'adresse de l'app dans **Chrome**.
2. Toucher **Installer** en haut de l'écran (ou dans *Réglages*). Le bouton
   n'apparaît que si l'app n'est pas déjà installée ; sinon : menu ⋮ →
   **Installer l'application**.
3. L'icône apparaît sur l'écran d'accueil. Un appui long dessus donne un raccourci
   « Nouvelle dépense ».

Sur iPhone (Safari) et Firefox Android, le navigateur ne permet pas d'ouvrir
l'installation depuis l'app : le même bouton affiche les étapes à suivre.

## Développement

Vite 7 + Preact + TypeScript, état partagé avec `@preact/signals`, mode hors
ligne généré par `vite-plugin-pwa` (Workbox).

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # tests du parseur de montants (Vitest)
npm run build      # vérification TypeScript + build dans dist/
npm run preview    # sert dist/ (avec le service worker)
```

Organisation :

- `src/lib/` : données (`store.ts`, IndexedDB dans `db.ts`), parseur de notes,
  navigation / feuilles / toast (`ui.ts`), service worker (`sw.ts`)
- `src/screens/` : Ajouter (dépense / recette), Caisses (liste, caisse, poste), Réglages
- `src/components/` : icônes, anneau de budget, feuilles (poste, caisse, choix, import)

Dans le code : `Fund` = caisse, `Project` = poste, `Income` = recette,
`Expense` = dépense (voir `src/lib/types.ts`).

## Déploiement (GitHub Pages)

Une fois : dans *Settings → Pages* du dépôt, choisir **Source : GitHub Actions**.
Ensuite chaque push sur `main` lance les tests, le build, et publie `dist/` sur
`https://<utilisateur>.github.io/hsabati/`.

Les téléphones récupèrent la nouvelle version en arrière-plan et l'affichent au
lancement suivant.

## Données

Tout est stocké dans IndexedDB sur le téléphone. Les enregistrements ont un
`id` et un `updatedAt`, et les suppressions sont « douces » (`deleted: true`) :
la restauration fusionne par id en gardant le plus récent, et c'est la même
logique qui servira pour la synchronisation Google Drive.
