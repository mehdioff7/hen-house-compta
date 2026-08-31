/**
 * BOT DISCORD HEN HOUSE — SYNCHRONISATION AUTOMATIQUE VERS GITHUB PAGES
 * 
 * Ce script est un bot Discord Node.js qui écoute les ventes enregistrées dans le salon RP
 * (Channel ID: 1219712512245633195 ou via la commande /vente) et met à jour le fichier
 * `data/data.json` directement sur le dépôt GitHub via l'API GitHub Octokit.
 */

const { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes } = require('discord.js');
const { Octokit } = require('@octokit/rest');
const fs = require('fs');

// Configuration (A configurer via des variables d'environnement)
const DISCORD_TOKEN = process.env.DISCORD_TOKEN || 'TON_TOKEN_DISCORD';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || 'TON_GITHUB_PERSONAL_ACCESS_TOKEN';
const REPO_OWNER = process.env.REPO_OWNER || 'ton-pseudo-github';
const REPO_NAME = process.env.REPO_NAME || 'hen-house-dashboard';
const CHANNEL_ID = process.env.CHANNEL_ID || '1219712512245633195'; // Channel des ventes RP

const octokit = new Octokit({ auth: GITHUB_TOKEN });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Quand le bot est prêt
client.once('ready', () => {
  console.log(`[Hen House Bot] Connecté avec succès en tant que ${client.user.tag}`);
  console.log(`[Hen House Bot] Écoute active sur le canal ID : ${CHANNEL_ID}`);
});

// Écoute des messages sur le canal de vente RP
client.on('messageCreate', async (message) => {
  // Ignorer les bots et les messages en dehors du canal spécifié
  if (message.author.bot || message.channel.id !== CHANNEL_ID) return;

  // Exemple de format de message texte attendu dans le channel Discord :
  // "!vente Vendeur: Elena Rostova | Client: Syndicate | Montant: 4500 | Items: 3x Champagne"
  if (message.content.startsWith('!vente')) {
    try {
      const parsedSale = parseSaleMessage(message.content, message.author.username);
      if (parsedSale) {
        await processNewSale(parsedSale);
        await message.reply(`✅ **Vente enregistrée avec succès !** Le dashboard Hen House a été mis à jour.`);
      } else {
        await message.reply(`⚠️ **Format invalide !** Utilisez le format :\n\`!vente Vendeur: Nom | Client: Nom | Montant: 5000 | Items: Description\``);
      }
    } catch (err) {
      console.error('Erreur lors de l\'enregistrement de la vente:', err);
      await message.reply(`❌ **Erreur lors de la mise à jour GitHub Pages :** ${err.message}`);
    }
  }
});

// Fonction pour parser un message de vente textuel
function parseSaleMessage(content, discordUsername) {
  const parts = content.replace('!vente', '').split('|');
  const saleData = {};

  parts.forEach(part => {
    const [key, ...valueParts] = part.split(':');
    if (key && valueParts.length > 0) {
      const cleanKey = key.trim().toLowerCase();
      const cleanVal = valueParts.join(':').trim();
      saleData[cleanKey] = cleanVal;
    }
  });

  if (!saleData.montant) return null;

  return {
    employee: saleData.vendeur || discordUsername,
    client: saleData.client || 'Client Anonyme',
    amount: parseInt(saleData.montant.replace(/[^0-9-]/g, ''), 10) || 0,
    items: saleData.items || 'Consommations diverses',
    payment_method: saleData.paiement || 'Espèces',
    type: saleData.type || 'Vente Bar Directe'
  };
}

// Fonction principale pour mettre à jour data/data.json sur GitHub via Octokit
async function processNewSale(sale) {
  const filePath = 'data/data.json';

  // 1. Récupérer le fichier actuel depuis GitHub
  const { data: fileData } = await octokit.repos.getContent({
    owner: REPO_OWNER,
    repo: REPO_NAME,
    path: filePath,
  });

  const contentStr = Buffer.from(fileData.content, 'base64').toString('utf8');
  const currentJson = JSON.parse(contentStr);

  // 2. Calculer les nouvelles valeurs
  const now = new Date();
  const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  const txId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;

  const newTx = {
    id: txId,
    date: timestamp,
    employee: sale.employee,
    client: sale.client,
    type: sale.type,
    items: sale.items,
    amount: sale.amount,
    payment_method: sale.payment_method,
    status: sale.amount >= 0 ? "Validé" : "Dépense"
  };

  // Mettre à jour KPIs
  if (sale.amount > 0) {
    currentJson.kpis.revenue += sale.amount;
    currentJson.kpis.net_profit += sale.amount;
    currentJson.kpis.commissions += Math.round(sale.amount * 0.20); // 20% commission
  } else {
    currentJson.kpis.expenses += Math.abs(sale.amount);
    currentJson.kpis.net_profit -= Math.abs(sale.amount);
  }

  // Ajouter la transaction au début
  currentJson.transactions.unshift(newTx);

  // Mettre à jour l'employé correspondant
  let emp = currentJson.employees.find(e => e.name.toLowerCase().includes(sale.employee.toLowerCase()));
  if (emp && sale.amount > 0) {
    emp.sales_count += 1;
    emp.total_sales += sale.amount;
    emp.commission += Math.round(sale.amount * 0.20);
  }

  currentJson.last_updated = timestamp;

  // 3. Encoder le JSON mis à jour en base64
  const updatedContentBase64 = Buffer.from(JSON.stringify(currentJson, null, 2)).toString('base64');

  // 4. Commit directement sur la branche main via Octokit
  await octokit.repos.createOrUpdateFileContents({
    owner: REPO_OWNER,
    repo: REPO_NAME,
    path: filePath,
    message: `[Discord Bot] Nouvelle vente de ${sale.employee} ($${sale.amount})`,
    content: updatedContentBase64,
    sha: fileData.sha,
  });

  console.log(`[Hen House Bot] Mis à jour data/data.json avec succès ! Transaction: ${txId}`);
}

client.login(DISCORD_TOKEN);
