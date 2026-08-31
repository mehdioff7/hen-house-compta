/**
 * THE HEN HOUSE - PRESTIGE GTA RP DASHBOARD
 * Application Logic & Chart.js Integration
 */

let appData = null;
let profitChartInstance = null;
let categoryPieChartInstance = null;

// Initialize App on DOM Loaded
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initSearchAndFilter();
  loadDashboardData();
});

// Fetch JSON data from data/data.json
async function loadDashboardData() {
  try {
    const response = await fetch('data/data.json?t=' + new Date().getTime());
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    appData = await response.json();
    
    renderLastUpdated(appData.last_updated);
    renderKPIs(appData.kpis, appData.company.currency);
    renderProfitChart(appData.weekly_profit, appData.company.currency);
    renderLeaderboard(appData.employees, appData.company.currency);
    renderRecentSales(appData.transactions, appData.company.currency);
    renderFullTransactions(appData.transactions, appData.company.currency);
    renderCategoryPieChart(appData.reports.categories);
    renderMonthlySummary(appData.reports.monthly_summary);
    renderEmployeesGrid(appData.employees, appData.company.currency);

  } catch (error) {
    console.error('Erreur lors du chargement des données comptables:', error);
    document.getElementById('last-updated-time').innerText = "Erreur de connexion";
  }
}

// Format numbers to currency (e.g., 185450 -> $185,450)
function formatMoney(amount, currency = '$') {
  const formatted = new Intl.NumberFormat('fr-FR').format(Math.abs(amount));
  return amount < 0 ? `-${currency}${formatted}` : `${currency}${formatted}`;
}

// Tab Switching
function initTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-target');
      switchTab(target);
    });
  });
}

function switchTab(tabId) {
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  const activeTabBtn = document.querySelector(`.nav-tab[data-target="${tabId}"]`);
  const activeContent = document.getElementById(tabId);

  if (activeTabBtn) activeTabBtn.classList.add('active');
  if (activeContent) activeContent.classList.add('active');
}

// Render Last Updated Timestamp
function renderLastUpdated(timestamp) {
  const timeElem = document.getElementById('last-updated-time');
  if (timeElem) {
    timeElem.innerText = `Dernière MàJ: ${timestamp}`;
  }
}

// Render KPIs
function renderKPIs(kpis, currency) {
  document.getElementById('kpi-revenue').innerText = formatMoney(kpis.revenue, currency);
  document.getElementById('kpi-revenue-trend').innerText = kpis.revenue_trend;

  document.getElementById('kpi-expenses').innerText = formatMoney(kpis.expenses, currency);
  document.getElementById('kpi-expenses-trend').innerText = kpis.expenses_trend;

  document.getElementById('kpi-net-profit').innerText = formatMoney(kpis.net_profit, currency);
  document.getElementById('kpi-profit-trend').innerText = kpis.profit_trend;

  document.getElementById('kpi-commissions').innerText = formatMoney(kpis.commissions, currency);
  document.getElementById('kpi-commissions-trend').innerText = kpis.commissions_trend;
}

// Render Profit Line Chart
function renderProfitChart(weeklyData, currency) {
  const ctx = document.getElementById('profitChart').getContext('2d');
  
  if (profitChartInstance) {
    profitChartInstance.destroy();
  }

  // Create Amber Glow Gradient for line fill
  const gradientProfit = ctx.createLinearGradient(0, 0, 0, 300);
  gradientProfit.addColorStop(0, 'rgba(227, 168, 87, 0.45)');
  gradientProfit.addColorStop(1, 'rgba(227, 168, 87, 0.01)');

  profitChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: weeklyData.labels,
      datasets: [
        {
          label: 'Profit Net ($)',
          data: weeklyData.profit,
          borderColor: '#e3a857',
          backgroundColor: gradientProfit,
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#f2e1ac',
          pointBorderColor: '#e3a857',
          pointRadius: 5,
          pointHoverRadius: 8
        },
        {
          label: 'Chiffre d\'Affaires ($)',
          data: weeklyData.revenue,
          borderColor: '#d9b878',
          borderDash: [5, 5],
          borderWidth: 2,
          fill: false,
          tension: 0.35,
          pointRadius: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#f2e1ac',
            font: { family: 'Inter', size: 12 }
          }
        },
        tooltip: {
          backgroundColor: '#111a13',
          borderColor: '#d9b878',
          borderWidth: 1,
          titleColor: '#f2e1ac',
          bodyColor: '#e3a857',
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${formatMoney(context.raw, currency)}`;
            }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: '#a2b0a6' },
          grid: { color: 'rgba(217, 184, 120, 0.1)' }
        },
        y: {
          ticks: { 
            color: '#a2b0a6',
            callback: (val) => formatMoney(val, currency)
          },
          grid: { color: 'rgba(217, 184, 120, 0.1)' }
        }
      }
    }
  });
}

// Render Leaderboard Widget
function renderLeaderboard(employees, currency) {
  const container = document.getElementById('employee-leaderboard');
  if (!container) return;

  // Sort employees by total_sales descending
  const sorted = [...employees].sort((a, b) => b.total_sales - a.total_sales);

  container.innerHTML = sorted.map((emp, index) => {
    const rank = index + 1;
    const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
    return `
      <div class="leader-item">
        <div class="leader-left">
          <div class="leader-rank ${rankClass}">${rank}</div>
          <div class="leader-avatar">
            <i class="fa-solid ${emp.avatar_icon || 'fa-user'}"></i>
          </div>
          <div class="leader-info">
            <div class="leader-name">
              ${emp.name}
              <span class="badge-tag">${emp.badge}</span>
            </div>
            <div class="leader-role">${emp.role} • ${emp.sales_count} ventes</div>
          </div>
        </div>
        <div class="leader-right">
          <div class="leader-sales">${formatMoney(emp.total_sales, currency)}</div>
          <div class="leader-commission">Com: ${formatMoney(emp.commission, currency)}</div>
        </div>
      </div>
    `;
  }).join('');
}

// Render Recent Sales Table
function renderRecentSales(transactions, currency) {
  const tbody = document.getElementById('recent-sales-tbody');
  if (!tbody) return;

  const recent = transactions.slice(0, 5);

  tbody.innerHTML = recent.map(tx => `
    <tr>
      <td><strong>${tx.id}</strong></td>
      <td>${tx.date}</td>
      <td><i class="fa-solid fa-user-ninja gold-text"></i> ${tx.employee}</td>
      <td>${tx.client}</td>
      <td>${tx.type}</td>
      <td style="font-weight:700; color:${tx.amount >= 0 ? '#f2e1ac' : '#d9534f'}">${formatMoney(tx.amount, currency)}</td>
      <td>
        <span class="status-pill ${tx.status === 'Validé' ? 'success' : 'expense'}">${tx.status}</span>
      </td>
    </tr>
  `).join('');
}

// Render Full Transactions Table
function renderFullTransactions(transactions, currency) {
  const tbody = document.getElementById('full-transactions-tbody');
  if (!tbody) return;

  tbody.innerHTML = transactions.map(tx => `
    <tr data-status="${tx.status}" data-search="${(tx.employee + ' ' + tx.client + ' ' + tx.id + ' ' + tx.items).toLowerCase()}">
      <td><strong>${tx.id}</strong></td>
      <td>${tx.date}</td>
      <td>${tx.employee}</td>
      <td>${tx.client}</td>
      <td><span class="badge-tag">${tx.type}</span></td>
      <td style="font-size:0.85rem; color:#a2b0a6;">${tx.items}</td>
      <td><i class="fa-solid fa-wallet"></i> ${tx.payment_method}</td>
      <td style="font-weight:700; color:${tx.amount >= 0 ? '#f2e1ac' : '#d9534f'}">${formatMoney(tx.amount, currency)}</td>
      <td>
        <span class="status-pill ${tx.status === 'Validé' ? 'success' : 'expense'}">${tx.status}</span>
      </td>
    </tr>
  `).join('');
}

// Search & Filter functionality for Transactions Table
function initSearchAndFilter() {
  const searchInput = document.getElementById('tx-search');
  const filterSelect = document.getElementById('tx-filter');

  if (!searchInput || !filterSelect) return;

  const applyFilters = () => {
    const query = searchInput.value.toLowerCase().trim();
    const filter = filterSelect.value;
    const rows = document.querySelectorAll('#full-transactions-tbody tr');

    rows.forEach(row => {
      const searchData = row.getAttribute('data-search') || '';
      const statusData = row.getAttribute('data-status') || '';

      const matchesSearch = !query || searchData.includes(query);
      const matchesFilter = filter === 'all' || statusData === filter;

      if (matchesSearch && matchesFilter) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  };

  searchInput.addEventListener('input', applyFilters);
  filterSelect.addEventListener('change', applyFilters);
}

// Render Reports Category Doughnut / Pie Chart
function renderCategoryPieChart(categories) {
  const ctx = document.getElementById('categoryPieChart').getContext('2d');

  if (categoryPieChartInstance) {
    categoryPieChartInstance.destroy();
  }

  categoryPieChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories.map(c => c.name),
      datasets: [{
        data: categories.map(c => c.percentage),
        backgroundColor: ['#e3a857', '#d9b878', '#5d6e61', '#8c7853'],
        borderColor: '#111a13',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: '#f2e1ac',
            font: { family: 'Inter', size: 12 }
          }
        }
      }
    }
  });
}

// Render Monthly Summary Details
function renderMonthlySummary(summary) {
  const box = document.getElementById('monthly-summary-box');
  if (!box) return;

  box.innerHTML = `
    <div class="summary-card-item">
      <span class="label"><i class="fa-solid fa-calendar-days gold-text"></i> Mois de référence</span>
      <span class="value">${summary.month}</span>
    </div>
    <div class="summary-card-item">
      <span class="label"><i class="fa-solid fa-receipt gold-text"></i> Total des Ventes</span>
      <span class="value">${summary.total_transactions} transactions</span>
    </div>
    <div class="summary-card-item">
      <span class="label"><i class="fa-solid fa-basket-shopping gold-text"></i> Panier Moyen</span>
      <span class="value">$${summary.avg_basket}</span>
    </div>
    <div class="summary-card-item">
      <span class="label"><i class="fa-solid fa-wine-bottle gold-text"></i> Produit Star</span>
      <span class="value">${summary.top_product}</span>
    </div>
    <div class="summary-card-item">
      <span class="label"><i class="fa-solid fa-trophy gold-text"></i> Meilleure Journée</span>
      <span class="value">${summary.best_day}</span>
    </div>
  `;
}

// Render Employees Tab Grid Cards
function renderEmployeesGrid(employees, currency) {
  const grid = document.getElementById('full-employees-grid');
  if (!grid) return;

  grid.innerHTML = employees.map(emp => `
    <div class="employee-card">
      <div class="emp-avatar-large">
        <i class="fa-solid ${emp.avatar_icon || 'fa-user'}"></i>
      </div>
      <div class="emp-name">${emp.name}</div>
      <div class="emp-role">${emp.role}</div>
      <div>
        <span class="badge-tag"><i class="fa-solid fa-award"></i> ${emp.badge}</span>
        <span class="status-pill success" style="font-size:0.65rem; margin-left:6px;">${emp.status}</span>
      </div>

      <div class="emp-stats-list">
        <div class="emp-stat-item">
          <span class="stat-title">Ventes</span>
          <span class="stat-val">${emp.sales_count}</span>
        </div>
        <div class="emp-stat-item">
          <span class="stat-title">Chiffre d'Aff.</span>
          <span class="stat-val">${formatMoney(emp.total_sales, currency)}</span>
        </div>
        <div class="emp-stat-item">
          <span class="stat-title">Commission</span>
          <span class="stat-val">${formatMoney(emp.commission, currency)}</span>
        </div>
      </div>
    </div>
  `).join('');
}
