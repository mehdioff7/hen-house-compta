# 🤖 Bot Discord Hen House — Synchronisation Temps Réel (Option A)

Ce dossier contient le code et les instructions pour déployer le Bot Discord qui écoute les ventes des employés sur le Discord GTA RP et met à jour automatiquement le fichier `data/data.json` hébergé sur votre dépôt GitHub Pages.

---

## 📌 Architecture & Fonctionnement

1. **Écoute des ventes** : Les employés saisissent leurs ventes dans le salon Discord dédié (Canal ID : `1219712512245633195`) avec la commande `!vente`.
2. **API Octokit GitHub** : Le Bot intercepte le message, calcule les commissions et le chiffre d'affaires, met à jour `data/data.json` puis effectue un commit automatique sur le dépôt GitHub.
3. **Mise à jour GitHub Pages** : Le site frontend lit en direct `data/data.json` et actualise le Dashboard, le Graphique Chart.js et le Classement des Employés.

---

## 🛠️ Installation & Configuration

### 1. Prérequis
- Node.js v18 ou plus récent.
- Un Token Bot Discord (créé sur le [Discord Developer Portal](https://discord.com/developers/applications)).
- Un Token d'Accès Personnel GitHub (Fine-grained Personal Access Token) avec les permissions **Contents: Read & Write** sur votre dépôt `hen-house-dashboard`.

### 2. Installation des dépendances
```bash
cd bot
npm install discord.js @octokit/rest dotenv
```

### 3. Variables d'environnement
Créez un fichier `.env` dans le dossier `bot/` :
```env
DISCORD_TOKEN=votre_token_discord
GITHUB_TOKEN=votre_token_github_ghp
REPO_OWNER=votre_pseudo_github
REPO_NAME=hen-house-dashboard
CHANNEL_ID=1219712512245633195
```

### 4. Lancement du Bot
```bash
node update_data.js
```

---

## 💬 Exemple de commande RP sur Discord

Dans le canal `#ventes-hen-house`, l'employé tape :

```text
!vente Vendeur: Sammie 'Red' Drake | Client: Lost MC | Montant: 8500 | Items: 10x Bouteilles Bourbon, 2x Tables VIP | Paiement: Espèces
```

Le bot répondra :
> ✅ **Vente enregistrée avec succès !** Le dashboard Hen House a été mis à jour avec le Chiffre d'Affaires et les commissions du vendeur.
