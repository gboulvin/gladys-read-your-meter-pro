# Read Your Meter Pro

Compteurs d'eau Read Your Meter Pro : consommation cumulée et par période

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Read Your Meter Pro** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'email et le mot de passe de votre compte Read Your Meter Pro (celui de l'application mobile). Réglez l'intervalle de rafraîchissement (15 minutes par défaut), puis utilisez **Tester la connexion**. Le service est uniquement cloud : les compteurs sont lus via les serveurs Read Your Meter Pro.

## Utilisation

Lancez une recherche : un appareil est créé par compteur d'eau. Chacun a quatre capteurs en m³ : index **total**, consommation **du jour**, consommation **du mois** et **prévision** du mois. L'historique est conservé pour les graphiques.

## Scènes et tableaux de bord

- Déclencheur **Nouveau relevé de compteur** : émis quand l'index d'un compteur change (variables : total, daily, monthly).
- Action **Actualiser les relevés d'eau** : lit tous les compteurs maintenant (sorties : meters, total, daily).
- Widget **Consommation d'eau** : total, jour et mois de chaque compteur, avec un bouton Actualiser.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-read-your-meter-pro/issues).
