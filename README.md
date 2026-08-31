# 🍸 The Hen House — Dashboard Comptable Prestige (GTA RP)

Ce projet est une solution complète de **Dashboard Comptable pour l'entreprise Hen House sur GTA RP**, hébergée **100% gratuitement sur GitHub Pages** et synchronisée en **temps réel par un Bot Discord**.

---

## 🎨 Identité Visuelle & Design
Le site adopte l'identité visuelle **Prestige & Sombre "Loup dans la Forêt"** :
- **Noir Profond & Vert Forêt** (`#0a0e0b`) avec dégradés radiaux.
- **Widgets Stone** (`#111a13`) avec bordures métalliques gravées en **Or Vieilli** (`#d9b878`).
- **Graphes et Lueurs Ambre** (`#e3a857`) et typographie Titres en **Cinzel** + Corps en **Inter**.
- **Logo Wolfhead SVG** au centre de la barre de navigation.

---

## 🚀 Architecture Technique (Option A - 100% Gratuite)

```
 [Discord / Channel Ventes RP]
              │
              ▼ (Commande !vente ou Webhook)
     [Bot Discord Node.js]
              │
              ▼ (API GitHub Octokit - Commit direct)
    [Dépôt GitHub: data/data.json]
              │
              ▼ (Mise à jour instantanée)
   [GitHub Pages Frontend HTML/CSS/JS]
```

1. **Bot Discord** : Écoute les ventes enregistrées par les employés dans le salon Discord (`1219712512245633195`).
2. **API Octokit** : Met à jour directement le fichier `data/data.json` sur le dépôt GitHub.
3. **Frontend Statique (GitHub Pages)** : Lit `data/data.json` en JavaScript et rafraîchit dynamiquement les KPIs, les tableaux et les graphiques Chart.js.

---

## 📂 Structure du Projet

```
hen-house-dashboard/
├── index.html              # Interface principale du Dashboard
├── css/
│   └── style.css           # Feuille de style Prestige (Cinzel, Gold, Amber glow, dark forest)
├── js/
│   └── app.js              # Logique JS, Chart.js (Profit, Pie Chart), filtres & navigation
├── data/
│   └── data.json           # Fichier JSON comptable mis à jour par le Bot Discord
├── bot/
│   ├── update_data.js      # Script Node.js du Bot Discord avec Octokit GitHub API
│   └── README.md           # Instructions de déploiement et configuration du Bot Discord
└── README.md               # Documentation générale du projet
```

---

## 💻 Test & Développement Local

Pour tester le dashboard localement :
1. Lancez un serveur HTTP local (par exemple avec Python) :
   ```bash
   python3 -m http.server 8080
   ```
2. Ouvrez votre navigateur sur `http://localhost:8080`

---

## 🌐 Déploiement sur GitHub Pages

1. Créez un nouveau dépôt public ou privé sur GitHub (ex: `hen-house-dashboard`).
2. Pushez l'intégralité des fichiers sur la branche `main`.
3. Allez dans **Settings** > **Pages** de votre dépôt GitHub.
4. Dans **Source**, sélectionnez `Deploy from a branch` et choisissez la branche `main` (`/root`).
5. Cliquez sur **Save**. Votre site sera accessible sur `https://<votre-pseudo>.github.io/hen-house-dashboard/`.
