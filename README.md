# Pierre Barrat, BTS SIO option SISR

Site de présentation de mon parcours, de mes compétences et de mes projets.

Voir le site : https://pierre-barrat.github.io/

## Compléter le site

- **CV** : déposez votre CV à la racine du dépôt (à côté de `index.html`) sous le nom exact `cv.pdf`. Les boutons de téléchargement apparaissent alors tout seuls sur le site, sans rien modifier d'autre.
- Les autres endroits à compléter sont signalés par des commentaires dans les fichiers HTML (LinkedIn, captures d'écran, fiches de veille, nouvelles compétences). Pour afficher un élément commenté, supprimez les marques `<!--` et `-->` qui l'entourent.
- **Tableau de synthèse** (`synthese.html`) : les cases « Dashboard Hyper-V » sont des propositions à relire. La colonne « Stage et autres situations » est à compléter, avec le modèle indiqué en commentaire en haut de la page.
- **Veille automatique** : le dossier `.github/` (flux de travail) et le dossier `scripts/` mettent à jour `veille.json` chaque jour à partir de flux RSS. Pour l'activer : déposez ces dossiers et `veille.json` dans le dépôt, puis dans *Settings → Actions → General → Workflow permissions* choisissez « Read and write permissions ». Lancez-le une première fois depuis l'onglet *Actions → Mise à jour de la veille → Run workflow*. Pour changer de thème, modifiez `FLUX` et `MOTS_CLES` en haut de `scripts/fetch_veille.py`. GitHub désactive les tâches planifiées après 60 jours sans activité sur le dépôt : relancez-la à la main si besoin.
- Les images se déposent dans `assets/img/`.
- Les couleurs se changent en haut de `style.css`, dans le bloc `:root`.
- Polices : Bricolage Grotesque et Source Serif 4, sous licence SIL Open Font License.
