/* ==========================================================================
   DESHBARI (দেশবাড়ি) - CORE LOGIC
   Pure JS State Management, Chart.js Rendering, & Data Backup Operations
   ========================================================================== */

// --- Global State ---
const state = {
    remittances: [],
    expenses: [],
    theme: 'dark',
    userProfile: {
        name: "Expat Family",
        role: "Premium User",
        avatarText: "EF",
        avatarTheme: "theme-indigo"
    }
};

// --- Chart Instances ---
let trendsChart = null;
let categoryChart = null;
let analyticsTrendsChart = null;

// --- Helper: Generate Unique ID ---
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// --- Date Formatter Helper ---
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// --- LocalStorage Logic ---
function saveToLocalStorage() {
    localStorage.setItem('deshbari_remittances', JSON.stringify(state.remittances));
    localStorage.setItem('deshbari_expenses', JSON.stringify(state.expenses));
    localStorage.setItem('deshbari_user_profile', JSON.stringify(state.userProfile));
}

function loadFromLocalStorage() {
    const savedRemit = localStorage.getItem('deshbari_remittances');
    const savedExp = localStorage.getItem('deshbari_expenses');
    const savedTheme = localStorage.getItem('deshbari_theme') || 'dark';
    const savedProfile = localStorage.getItem('deshbari_user_profile');

    state.theme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);

    try {
        if (savedRemit) {
            state.remittances = JSON.parse(savedRemit);
        }
    } catch (e) {
        console.error("Failed to parse deshbari_remittances:", e);
    }

    try {
        if (savedExp) {
            state.expenses = JSON.parse(savedExp);
        }
    } catch (e) {
        console.error("Failed to parse deshbari_expenses:", e);
    }

    try {
        if (savedProfile) {
            state.userProfile = JSON.parse(savedProfile);
        }
    } catch (e) {
        console.error("Failed to parse deshbari_user_profile:", e);
    }

    // If both empty, load polished demo data for portfolio show-off
    if (!savedRemit && !savedExp) {
        loadDemoData();
    }
}

// --- Demo Data Generator ---
function loadDemoData() {
    const today = new Date();
    
    // Helper to generate date relative to today
    const daysAgo = (num) => {
        const d = new Date();
        d.setDate(today.getDate() - num);
        return d.toISOString().split('T')[0];
    };

    state.remittances = [
        { id: generateId(), date: daysAgo(52), amount: 45000, sender: "Abbu (Riyadh, KSA)", country: "Saudi Arabia", channel: "Western Union", notes: "Regular monthly household transfer" },
        { id: generateId(), date: daysAgo(42), amount: 30000, sender: "Kamal Bhai (Dubai)", country: "UAE", channel: "bKash", notes: "Extra support for school fees" },
        { id: generateId(), date: daysAgo(25), amount: 55000, sender: "Abbu (Riyadh, KSA)", country: "Saudi Arabia", channel: "Islami Bank", notes: "June support + medical budget" },
        { id: generateId(), date: daysAgo(12), amount: 48000, sender: "Sister (London, UK)", country: "UK", channel: "Sonali Bank", notes: "Special gift transfer" },
        { id: generateId(), date: daysAgo(2), amount: 50000, sender: "Abbu (Riyadh, KSA)", country: "Saudi Arabia", channel: "Western Union", notes: "July budget sent early" }
    ];

    state.expenses = [
        { id: generateId(), date: daysAgo(50), amount: 14000, category: "Food", spendee: "Groceries bazar", notes: "Rice, oil, spices for month" },
        { id: generateId(), date: daysAgo(48), amount: 16000, category: "Rent", spendee: "Flat Rent", notes: "May Flat rent payment" },
        { id: generateId(), date: daysAgo(40), amount: 8500, category: "Education", spendee: "College Admission", notes: "Bhai's college admission fee" },
        { id: generateId(), date: daysAgo(35), amount: 3500, category: "Medical", spendee: "Father's medicine", notes: "Diabetes and pressure meds" },
        { id: generateId(), date: daysAgo(24), amount: 12500, category: "Food", spendee: "Super shop groceries", notes: "Meat, fish and grocery shopping" },
        { id: generateId(), date: daysAgo(20), amount: 16000, category: "Rent", spendee: "Flat Rent", notes: "June flat rent payment" },
        { id: generateId(), date: daysAgo(18), amount: 5200, category: "Utilities", spendee: "Electricity & Gas", notes: "DESCO electric bill" },
        { id: generateId(), date: daysAgo(10), amount: 3200, category: "Transportation", spendee: "Train & Rickshaw", notes: "Village travel costs" },
        { id: generateId(), date: daysAgo(8), amount: 15000, category: "Shopping", spendee: "Clothes & Shoes", notes: "Eid shopping for family" },
        { id: generateId(), date: daysAgo(4), amount: 4500, category: "Medical", spendee: "Doctor Consultation", notes: "Ammu's eye specialist fee" },
        { id: generateId(), date: daysAgo(1), amount: 6000, category: "Gifts", spendee: "Charity & Donation", notes: "Madrasa donation" }
    ];

    saveToLocalStorage();
}

// --- DOM elements ---
const elKpiBalance = document.getElementById('kpi-balance');
const elKpiIncome = document.getElementById('kpi-income');
const elKpiIncomeCount = document.getElementById('kpi-income-count');
const elKpiExpense = document.getElementById('kpi-expense');
const elKpiExpenseCount = document.getElementById('kpi-expense-count');
const elKpiSavings = document.getElementById('kpi-savings');
const elKpiSavingsAmount = document.getElementById('kpi-savings-amount');

// User Profile Elements
const elUserName = document.getElementById('user-name');
const elUserRole = document.getElementById('user-role');
const elUserAvatar = document.getElementById('user-avatar');

// --- User Profile UI Update Helper ---
function updateUserProfileUI() {
    if (elUserName) elUserName.textContent = state.userProfile.name;
    if (elUserRole) elUserRole.textContent = state.userProfile.role;
    if (elUserAvatar) {
        elUserAvatar.textContent = state.userProfile.avatarText;
        elUserAvatar.className = 'avatar ' + state.userProfile.avatarTheme;
    }
}

// --- Calculations & KPI Updates ---
function updateKPIs() {
    const totalIncome = state.remittances.reduce((sum, item) => sum + Number(item.amount), 0);
    const totalExpense = state.expenses.reduce((sum, item) => sum + Number(item.amount), 0);
    const balance = totalIncome - totalExpense;
    
    // Calculate Savings Rate
    let savingsRate = 0;
    const savingsAmount = totalIncome - totalExpense;
    if (totalIncome > 0) {
        savingsRate = (savingsAmount / totalIncome) * 100;
    }

    // Update text elements
    elKpiBalance.textContent = `৳ ${balance.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    elKpiIncome.textContent = `৳ ${totalIncome.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    elKpiIncomeCount.textContent = `${state.remittances.length} remittance transaction(s)`;
    
    elKpiExpense.textContent = `৳ ${totalExpense.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    elKpiExpenseCount.textContent = `${state.expenses.length} expense transaction(s)`;
    
    elKpiSavings.textContent = `${savingsRate >= 0 ? '+' : ''}${savingsRate.toFixed(1)}%`;
    elKpiSavingsAmount.textContent = `৳ ${savingsAmount.toLocaleString('en-BD', { minimumFractionDigits: 0 })} saved`;

    // Dynamic style based on positive/negative balances
    if (balance < 0) {
        elKpiBalance.classList.add('text-rose');
        elKpiBalance.classList.remove('text-green');
    } else {
        elKpiBalance.classList.add('text-green');
        elKpiBalance.classList.remove('text-rose');
    }

    if (savingsRate < 0) {
        elKpiSavings.className = "card-value text-rose";
    } else if (savingsRate > 35) {
        elKpiSavings.className = "card-value text-green";
    } else {
        elKpiSavings.className = "card-value text-amber";
    }
}

// --- Chart Helper Colors ---
function getChartColors() {
    const isDark = state.theme === 'dark';
    return {
        text: isDark ? '#9ca3af' : '#475569',
        grid: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        income: '#059669',
        incomeGlow: 'rgba(5, 150, 105, 0.25)',
        expense: '#e11d48',
        expenseGlow: 'rgba(225, 29, 72, 0.25)',
        pieColors: [
            '#f43f5e', // Food (Crimson)
            '#f59e0b', // Education (Amber)
            '#06b6d4', // Medical (Cyan)
            '#8b5cf6', // Rent (Purple)
            '#10b981', // Utilities (Green)
            '#ec4899', // Shopping (Pink)
            '#3b82f6', // Transportation (Blue)
            '#eab308', // Gifts (Yellow)
            '#64748b'  // Others (Slate)
        ]
    };
}

// --- Process Monthly Data for Trends Chart ---
function getMonthlyTrendData() {
    const monthlyData = {};
    
    // Helper to format date key "YYYY-MM" (e.g. "2026-06")
    const getMonthKey = (dateString) => {
        const d = new Date(dateString);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    // Format display label "Jan 2026"
    const formatMonthLabel = (key) => {
        const [year, month] = key.split('-');
        const date = new Date(year, parseInt(month) - 1, 1);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    // Initialize months in database
    const allDates = [
        ...state.remittances.map(r => r.date),
        ...state.expenses.map(e => e.date)
    ];

    if (allDates.length === 0) {
        return { labels: [], income: [], expense: [] };
    }

    allDates.sort();
    const firstDate = new Date(allDates[0]);
    const lastDate = new Date(allDates[allDates.length - 1]);

    let curr = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1);
    while (curr <= lastDate) {
        const key = `${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[key] = { income: 0, expense: 0 };
        curr.setMonth(curr.getMonth() + 1);
    }

    // Sum remittances
    state.remittances.forEach(item => {
        const key = getMonthKey(item.date);
        if (monthlyData[key]) {
            monthlyData[key].income += Number(item.amount);
        }
    });

    // Sum expenses
    state.expenses.forEach(item => {
        const key = getMonthKey(item.date);
        if (monthlyData[key]) {
            monthlyData[key].expense += Number(item.amount);
        }
    });

    const sortedKeys = Object.keys(monthlyData).sort();
    return {
        labels: sortedKeys.map(formatMonthLabel),
        income: sortedKeys.map(k => monthlyData[k].income),
        expense: sortedKeys.map(k => monthlyData[k].expense),
        keys: sortedKeys
    };
}

// --- Process Expense Category Data ---
function getCategoryPieData() {
    const categories = {
        Food: 0,
        Education: 0,
        Medical: 0,
        Rent: 0,
        Utilities: 0,
        Shopping: 0,
        Transportation: 0,
        Gifts: 0,
        Others: 0
    };

    state.expenses.forEach(item => {
        if (categories[item.category] !== undefined) {
            categories[item.category] += Number(item.amount);
        } else {
            categories['Others'] += Number(item.amount);
        }
    });

    return {
        labels: Object.keys(categories).map(k => {
            const labelsMap = {
                Food: 'Food & Groceries',
                Education: 'Education',
                Medical: 'Medical & Healthcare',
                Rent: 'Rent / Family flat',
                Utilities: 'Utilities',
                Shopping: 'Shopping',
                Transportation: 'Transportation',
                Gifts: 'Gifts & Charity',
                Others: 'Others'
            };
            return labelsMap[k] || k;
        }),
        data: Object.values(categories)
    };
}

// --- Chart Initialization & Updates ---
function updateCharts() {
    const configColors = getChartColors();
    const trendData = getMonthlyTrendData();
    const pieData = getCategoryPieData();

    // 1. Dashboard Trends Chart (Line Chart)
    const ctxTrends = document.getElementById('chart-trends');
    if (ctxTrends) {
        if (trendsChart) trendsChart.destroy();
        
        trendsChart = new Chart(ctxTrends, {
            type: 'line',
            data: {
                labels: trendData.labels,
                datasets: [
                    {
                        label: 'Remittance (Income)',
                        data: trendData.income,
                        borderColor: configColors.income,
                        backgroundColor: configColors.incomeGlow,
                        tension: 0.35,
                        fill: true,
                        borderWidth: 3
                    },
                    {
                        label: 'Expense',
                        data: trendData.expense,
                        borderColor: configColors.expense,
                        backgroundColor: configColors.expenseGlow,
                        tension: 0.35,
                        fill: true,
                        borderWidth: 3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: configColors.text, font: { family: 'Outfit', size: 11 } }
                    }
                },
                scales: {
                    x: {
                        grid: { color: configColors.grid },
                        ticks: { color: configColors.text, font: { family: 'Outfit' } }
                    },
                    y: {
                        grid: { color: configColors.grid },
                        ticks: { color: configColors.text, font: { family: 'Outfit' } }
                    }
                }
            }
        });
    }

    // 2. Dashboard Expense Category Chart (Doughnut Chart)
    const ctxCategory = document.getElementById('chart-categories');
    if (ctxCategory) {
        if (categoryChart) categoryChart.destroy();

        // Check if there are any expenses, otherwise display empty state
        const hasExpenses = pieData.data.some(val => val > 0);
        
        categoryChart = new Chart(ctxCategory, {
            type: 'doughnut',
            data: {
                labels: hasExpenses ? pieData.labels : ['No data'],
                datasets: [{
                    data: hasExpenses ? pieData.data : [1],
                    backgroundColor: hasExpenses ? configColors.pieColors : ['#374151'],
                    borderWidth: state.theme === 'dark' ? 2 : 1,
                    borderColor: state.theme === 'dark' ? '#0f1922' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: configColors.text,
                            font: { family: 'Outfit', size: 10 },
                            boxWidth: 12
                        }
                    }
                },
                cutout: '65%'
            }
        });
    }

    // 3. Full Analytics Trend Chart (Double Bar Chart)
    const ctxAnalyticsTrends = document.getElementById('chart-analytics-trends');
    if (ctxAnalyticsTrends) {
        if (analyticsTrendsChart) analyticsTrendsChart.destroy();

        analyticsTrendsChart = new Chart(ctxAnalyticsTrends, {
            type: 'bar',
            data: {
                labels: trendData.labels,
                datasets: [
                    {
                        label: 'Total Remittances Received (BDT)',
                        data: trendData.income,
                        backgroundColor: configColors.income,
                        borderRadius: 6,
                        borderWidth: 0
                    },
                    {
                        label: 'Total Family Expenses (BDT)',
                        data: trendData.expense,
                        backgroundColor: configColors.expense,
                        borderRadius: 6,
                        borderWidth: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: configColors.text, font: { family: 'Outfit', size: 12 } }
                    }
                },
                scales: {
                    x: {
                        grid: { color: configColors.grid },
                        ticks: { color: configColors.text, font: { family: 'Outfit' } }
                    },
                    y: {
                        grid: { color: configColors.grid },
                        ticks: { color: configColors.text, font: { family: 'Outfit' } }
                    }
                }
            }
        });
    }
}

// --- Render Combined Recent Transactions ---
function renderRecentTransactions() {
    const listContainer = document.getElementById('recent-transactions-list');
    if (!listContainer) return;

    // Merge remittances & expenses into a unified model
    const transactions = [
        ...state.remittances.map(item => ({
            ...item,
            type: 'income',
            title: `From ${item.sender}`,
            subtitle: `${item.channel} • ${item.country}`,
            badge: '📥'
        })),
        ...state.expenses.map(item => ({
            ...item,
            type: 'expense',
            title: item.spendee,
            subtitle: item.category,
            badge: '💸'
        }))
    ];

    // Sort by date (newest first), then by creation/ID fallback
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Slice first 5 items
    const recent = transactions.slice(0, 5);

    if (recent.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state">
                <p>No recent activity. Use the forms to log remittance incomes and family expenses.</p>
            </div>
        `;
        return;
    }

    listContainer.innerHTML = '';
    recent.forEach(tx => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'transaction-item';
        
        const isInc = tx.type === 'income';
        const amtStr = `${isInc ? '+' : '-'} ৳${Number(tx.amount).toLocaleString('en-BD')}`;
        
        itemDiv.innerHTML = `
            <div class="tx-left">
                <div class="tx-icon-badge ${tx.type}">
                    ${tx.badge}
                </div>
                <div class="tx-info">
                    <h5>${tx.title}</h5>
                    <p>${formatDate(tx.date)} • ${tx.subtitle}</p>
                </div>
            </div>
            <div class="tx-right">
                <span class="tx-amount ${tx.type}">${amtStr}</span>
                <span class="tx-channel-badge">${isInc ? tx.channel : 'Cash/Asset'}</span>
            </div>
        `;
        listContainer.appendChild(itemDiv);
    });
}

// --- Render Remittance Management Table ---
function renderRemittancesTable() {
    const tbody = document.getElementById('remittances-table-body');
    const emptyState = document.getElementById('remit-empty-state');
    const searchVal = document.getElementById('remit-search').value.toLowerCase();
    
    if (!tbody) return;

    // Filter
    const filtered = state.remittances.filter(item => {
        return item.sender.toLowerCase().includes(searchVal) ||
               item.country.toLowerCase().includes(searchVal) ||
               item.channel.toLowerCase().includes(searchVal) ||
               (item.notes && item.notes.toLowerCase().includes(searchVal));
    });

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = '';

    filtered.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${formatDate(item.date)}</strong></td>
            <td>${item.sender}</td>
            <td><span class="country-pill">${item.country}</span></td>
            <td><span class="tx-channel-badge">${item.channel}</span></td>
            <td class="text-green"><strong>৳ ${Number(item.amount).toLocaleString('en-BD')}</strong></td>
            <td class="text-right">
                <button class="btn-delete" data-id="${item.id}" title="Delete record">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </td>
        `;
        
        // Add event listener to delete button
        tr.querySelector('.btn-delete').addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteRemittance(id);
        });

        tbody.appendChild(tr);
    });
}

// --- Render Expense Management Table ---
function renderExpensesTable() {
    const tbody = document.getElementById('expenses-table-body');
    const emptyState = document.getElementById('expense-empty-state');
    const searchVal = document.getElementById('expense-search').value.toLowerCase();
    const catVal = document.getElementById('expense-filter-category').value;
    
    if (!tbody) return;

    // Filter
    const filtered = state.expenses.filter(item => {
        const matchesSearch = item.spendee.toLowerCase().includes(searchVal) ||
                              (item.notes && item.notes.toLowerCase().includes(searchVal));
        const matchesCategory = catVal === 'all' || item.category === catVal;
        
        return matchesSearch && matchesCategory;
    });

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = '';

    filtered.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${formatDate(item.date)}</strong></td>
            <td><span class="category-indicator cat-${item.category.toLowerCase()}">${item.category}</span></td>
            <td>${item.spendee} ${item.notes ? `<small class="notes-subtext">(${item.notes})</small>` : ''}</td>
            <td class="text-rose"><strong>৳ ${Number(item.amount).toLocaleString('en-BD')}</strong></td>
            <td class="text-right">
                <button class="btn-delete" data-id="${item.id}" title="Delete record">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </td>
        `;

        // Delete button listener
        tr.querySelector('.btn-delete').addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteExpense(id);
        });

        tbody.appendChild(tr);
    });
}

// --- Render Analytics Summary Matrix ---
function renderAnalyticsMatrix() {
    const container = document.getElementById('analytics-monthly-matrix');
    if (!container) return;

    const trendData = getMonthlyTrendData();
    if (trendData.labels.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Add some remittance income and daily expense records to view monthly analysis.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    // Walk backwards so newest months are on top
    for (let i = trendData.labels.length - 1; i >= 0; i--) {
        const label = trendData.labels[i];
        const inc = trendData.income[i];
        const exp = trendData.expense[i];
        const diff = inc - exp;
        const savingsRate = inc > 0 ? (diff / inc) * 100 : 0;
        
        const matrixDiv = document.createElement('div');
        matrixDiv.className = 'matrix-item';
        
        const rateColor = savingsRate < 0 ? 'text-rose' : (savingsRate > 30 ? 'text-green' : 'text-amber');
        
        matrixDiv.innerHTML = `
            <div class="matrix-info">
                <h5>${label}</h5>
                <p>Remit: <span class="text-green">৳${inc.toLocaleString()}</span> • Spend: <span class="text-rose">৳${exp.toLocaleString()}</span></p>
            </div>
            <div class="matrix-stats">
                <div class="matrix-val ${diff >= 0 ? 'text-green' : 'text-rose'}">৳ ${diff.toLocaleString()}</div>
                <div class="matrix-sub ${rateColor}">Savings: ${savingsRate.toFixed(1)}%</div>
            </div>
        `;
        container.appendChild(matrixDiv);
    }
}

// --- Generate Dynamic AI Insights ---
function renderInsights() {
    const container = document.getElementById('dashboard-insights');
    if (!container) return;

    const totalIncome = state.remittances.reduce((sum, item) => sum + Number(item.amount), 0);
    const totalExpense = state.expenses.reduce((sum, item) => sum + Number(item.amount), 0);
    const balance = totalIncome - totalExpense;
    
    let savingsRate = 0;
    if (totalIncome > 0) {
        savingsRate = (balance / totalIncome) * 100;
    }

    // Identify top expense category
    const catSums = {};
    state.expenses.forEach(e => {
        catSums[e.category] = (catSums[e.category] || 0) + Number(e.amount);
    });
    
    let topCategory = '';
    let maxCategoryAmt = 0;
    Object.keys(catSums).forEach(cat => {
        if (catSums[cat] > maxCategoryAmt) {
            maxCategoryAmt = catSums[cat];
            topCategory = cat;
        }
    });

    let insightsHTML = '';

    // 1. Balance Health Insight
    if (totalIncome === 0 && totalExpense === 0) {
        insightsHTML += `
            <div class="insight-item info">
                <div class="insight-icon">💡</div>
                <div class="insight-text">
                    <h5>Add Data</h5>
                    <p>Begin entering your remittance logs and daily expense details to see dynamic advice.</p>
                </div>
            </div>
        `;
    } else {
        // Savings rate advices
        if (savingsRate > 40) {
            insightsHTML += `
                <div class="insight-item success">
                    <div class="insight-icon">✅</div>
                    <div class="insight-text">
                        <h5>Healthy Savings Rate (${savingsRate.toFixed(0)}%)</h5>
                        <p>Excellent job! Your family is saving more than 40% of the remittances. We recommend depositing the excess ৳${balance.toLocaleString()} in a secure DPS or high-yield savings account in Bangladesh.</p>
                    </div>
                </div>
            `;
        } else if (savingsRate >= 0 && savingsRate <= 40) {
            insightsHTML += `
                <div class="insight-item info">
                    <div class="insight-icon">💡</div>
                    <div class="insight-text">
                        <h5>Good Budgeting (${savingsRate.toFixed(0)}% Savings)</h5>
                        <p>Your family has a positive net balance of ৳${balance.toLocaleString()}. To improve resilience, try to cut utility waste or shopping bills to push savings towards the 30% safety mark.</p>
                    </div>
                </div>
            `;
        } else {
            insightsHTML += `
                <div class="insight-item warning">
                    <div class="insight-icon">⚠️</div>
                    <div class="insight-text">
                        <h5>Overspending Alert (Deficit: ৳${Math.abs(balance).toLocaleString()})</h5>
                        <p>Your family expenses have exceeded remittance incomes! You are in deficit. We advise reviewing food, shopping, or entertainment budgets to prevent taking high-interest loans.</p>
                    </div>
                </div>
            `;
        }

        // Top category expense warning
        if (topCategory && maxCategoryAmt > 0) {
            const percentage = (maxCategoryAmt / totalExpense) * 100;
            const categoryNames = {
                Food: 'Food & Groceries (খাবার)',
                Education: 'Education (শিক্ষা)',
                Medical: 'Medical & Healthcare (চিকিৎসা)',
                Rent: 'Rent / Flat Support (বাড়ি ভাড়া)',
                Utilities: 'Utilities (বিল)',
                Shopping: 'Shopping (কেনাকাটা)',
                Transportation: 'Transportation (যাতায়াত)',
                Gifts: 'Gifts & Charity (দান)',
                Others: 'Others (অন্যান্য)'
            };
            
            insightsHTML += `
                <div class="insight-item info" style="margin-top: 8px;">
                    <div class="insight-icon">📊</div>
                    <div class="insight-text">
                        <h5>Highest Expense Sector: ${topCategory}</h5>
                        <p>Your highest expense area is <strong>${categoryNames[topCategory] || topCategory}</strong>, costing ৳${maxCategoryAmt.toLocaleString()} which represents <strong>${percentage.toFixed(0)}%</strong> of all family spendings.</p>
                    </div>
                </div>
            `;
        }
    }

    container.innerHTML = insightsHTML;
}

// --- CRUD Actions ---
function deleteRemittance(id) {
    if (confirm("Are you sure you want to delete this remittance record?")) {
        state.remittances = state.remittances.filter(item => item.id !== id);
        saveToLocalStorage();
        updateUI();
    }
}

function deleteExpense(id) {
    if (confirm("Are you sure you want to delete this expense record?")) {
        state.expenses = state.expenses.filter(item => item.id !== id);
        saveToLocalStorage();
        updateUI();
    }
}

// --- Global UI Redraw Trigger ---
function updateUI() {
    updateKPIs();
    updateUserProfileUI();
    renderRecentTransactions();
    renderRemittancesTable();
    renderExpensesTable();
    renderAnalyticsMatrix();
    renderInsights();
    updateCharts();
}

// --- Navigation Handler ---
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.app-view');
    
    navItems.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetView = this.getAttribute('data-target');
            
            // Remove active classes everywhere
            navItems.forEach(n => n.classList.remove('active'));
            views.forEach(v => v.classList.remove('active'));
            
            // Activate targets (supports matching both sidebar and mobile bottom nav buttons)
            document.querySelectorAll(`.nav-item[data-target="${targetView}"]`).forEach(n => n.classList.add('active'));
            const targetViewEl = document.getElementById(`view-${targetView}`);
            if (targetViewEl) targetViewEl.classList.add('active');

            // Responsive: close mobile drawer if open
            document.getElementById('sidebar').classList.remove('mobile-open');

            // Force reflow/update of charts when tabs change to prevent zero-width render issues
            setTimeout(() => {
                updateCharts();
            }, 50);
        });
    });

    // Mobile Hamburger Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('mobile-open');
        });

        // Close sidebar on document clicks
        document.addEventListener('click', (e) => {
            if (!sidebar.contains(e.target) && e.target !== menuToggle) {
                sidebar.classList.remove('mobile-open');
            }
        });
    }

    // Dashboard View All Link -> redirects to Remittances page or Transactions
    const viewAllLink = document.getElementById('link-view-all');
    if (viewAllLink) {
        viewAllLink.addEventListener('click', (e) => {
            e.preventDefault();
            // Trigger switch to Remittances
            const remitBtn = document.getElementById('btn-side-remittance') || document.getElementById('btn-mob-remittance');
            if (remitBtn) remitBtn.click();
        });
    }
}

// --- Modal Handlers ---
function setupModals() {
    const mRemit = document.getElementById('modal-remittance');
    const mExpense = document.getElementById('modal-expense');
    const mProfile = document.getElementById('modal-profile');

    const openRemit = document.getElementById('quick-add-income-btn');
    const openExpense = document.getElementById('quick-add-expense-btn');
    const openProfile = document.getElementById('sidebar-profile-btn');

    const closeRemit = document.getElementById('modal-remit-close');
    const closeExpense = document.getElementById('modal-expense-close');
    const closeProfile = document.getElementById('modal-profile-close');

    const dateToday = new Date().toISOString().split('T')[0];

    // Set Default Dates to today for forms
    const dateInputs = ['remit-date', 'expense-date', 'm-remit-date', 'm-expense-date'];
    dateInputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = dateToday;
    });

    // Open events
    if (openRemit) {
        openRemit.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('m-remit-date').value = new Date().toISOString().split('T')[0];
            mRemit.classList.add('active');
        });
    }

    if (openExpense) {
        openExpense.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('m-expense-date').value = new Date().toISOString().split('T')[0];
            mExpense.classList.add('active');
        });
    }

    if (openProfile) {
        openProfile.addEventListener('click', (e) => {
            e.stopPropagation();
            // Populate form values from current state
            document.getElementById('profile-name').value = state.userProfile.name;
            document.getElementById('profile-role').value = state.userProfile.role;
            document.getElementById('profile-avatar').value = state.userProfile.avatarText;
            
            const savedRadio = document.querySelector(`input[name="avatar-theme"][value="${state.userProfile.avatarTheme}"]`);
            if (savedRadio) savedRadio.checked = true;

            mProfile.classList.add('active');
        });
    }

    // Close events (stop propagation so overlay-click handler doesn't re-trigger)
    if (closeRemit) closeRemit.addEventListener('click', (e) => { e.stopPropagation(); mRemit.classList.remove('active'); });
    if (closeExpense) closeExpense.addEventListener('click', (e) => { e.stopPropagation(); mExpense.classList.remove('active'); });
    if (closeProfile) closeProfile.addEventListener('click', (e) => { e.stopPropagation(); mProfile.classList.remove('active'); });

    // Prevent clicks inside modal boxes from bubbling up to the overlay (which would close the modal)
    document.querySelectorAll('.modal-box').forEach(box => {
        box.addEventListener('click', (e) => e.stopPropagation());
    });

    // Close when clicking the dim backdrop (the overlay itself, not the box inside)
    window.addEventListener('click', (e) => {
        if (e.target === mRemit) mRemit.classList.remove('active');
        if (e.target === mExpense) mExpense.classList.remove('active');
        if (e.target === mProfile) mProfile.classList.remove('active');
    });
}

// --- Form Submission Listeners ---
function setupForms() {
    // 1. Remittance Page Form
    const formRemit = document.getElementById('form-add-remittance');
    if (formRemit) {
        formRemit.addEventListener('submit', function(e) {
            e.preventDefault();
            const amount = Number(document.getElementById('remit-amount').value);
            const sender = document.getElementById('remit-sender').value;
            const country = document.getElementById('remit-country').value;
            const date = document.getElementById('remit-date').value;
            const channel = document.getElementById('remit-channel').value;
            const notes = document.getElementById('remit-notes').value;

            if (amount <= 0) {
                alert("Please enter a valid positive amount.");
                return;
            }

            state.remittances.push({
                id: generateId(),
                amount, sender, country, date, channel, notes
            });

            saveToLocalStorage();
            formRemit.reset();
            document.getElementById('remit-date').value = new Date().toISOString().split('T')[0];
            updateUI();
            alert("Remittance successfully recorded!");
        });
    }

    // 2. Remittance Modal Form
    const modalFormRemit = document.getElementById('modal-form-add-remittance');
    if (modalFormRemit) {
        modalFormRemit.addEventListener('submit', function(e) {
            e.preventDefault();
            const amount = Number(document.getElementById('m-remit-amount').value);
            const sender = document.getElementById('m-remit-sender').value;
            const country = document.getElementById('m-remit-country').value;
            const date = document.getElementById('m-remit-date').value;
            const channel = document.getElementById('m-remit-channel').value;
            const notes = document.getElementById('m-remit-notes').value;

            if (amount <= 0) {
                alert("Please enter a valid positive amount.");
                return;
            }

            state.remittances.push({
                id: generateId(),
                amount, sender, country, date, channel, notes
            });

            saveToLocalStorage();
            modalFormRemit.reset();
            document.getElementById('modal-remittance').classList.remove('active');
            updateUI();
            alert("Remittance successfully recorded!");
        });
    }

    // 3. Expense Page Form
    const formExpense = document.getElementById('form-add-expense');
    if (formExpense) {
        formExpense.addEventListener('submit', function(e) {
            e.preventDefault();
            const amount = Number(document.getElementById('expense-amount').value);
            const category = document.getElementById('expense-category').value;
            const spendee = document.getElementById('expense-spendee').value;
            const date = document.getElementById('expense-date').value;
            const notes = document.getElementById('expense-notes').value;

            if (amount <= 0) {
                alert("Please enter a valid positive amount.");
                return;
            }

            state.expenses.push({
                id: generateId(),
                amount, category, spendee, date, notes
            });

            saveToLocalStorage();
            formExpense.reset();
            document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
            updateUI();
            alert("Expense successfully logged!");
        });
    }

    // 4. Expense Modal Form
    const modalFormExpense = document.getElementById('modal-form-add-expense');
    if (modalFormExpense) {
        modalFormExpense.addEventListener('submit', function(e) {
            e.preventDefault();
            const amount = Number(document.getElementById('m-expense-amount').value);
            const category = document.getElementById('m-expense-category').value;
            const spendee = document.getElementById('m-expense-spendee').value;
            const date = document.getElementById('m-expense-date').value;
            const notes = document.getElementById('m-expense-notes').value;

            if (amount <= 0) {
                alert("Please enter a valid positive amount.");
                return;
            }

            state.expenses.push({
                id: generateId(),
                amount, category, spendee, date, notes
            });

            saveToLocalStorage();
            modalFormExpense.reset();
            document.getElementById('modal-expense').classList.remove('active');
            updateUI();
            alert("Expense successfully logged!");
        });
    }

    // 5. Edit Profile Form
    const formEditProfile = document.getElementById('form-edit-profile');
    if (formEditProfile) {
        formEditProfile.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('profile-name').value.trim();
            const role = document.getElementById('profile-role').value.trim();
            const avatarText = document.getElementById('profile-avatar').value.trim();
            const avatarTheme = document.querySelector('input[name="avatar-theme"]:checked').value;

            if (!name || !role || !avatarText) {
                alert("Please fill in all required fields.");
                return;
            }

            state.userProfile = {
                name,
                role,
                avatarText: avatarText.substring(0, 3),
                avatarTheme
            };

            saveToLocalStorage();
            updateUserProfileUI();
            document.getElementById('modal-profile').classList.remove('active');
            alert("Profile updated successfully!");
        });
    }

    // Live searches & filters
    document.getElementById('remit-search').addEventListener('input', renderRemittancesTable);
    document.getElementById('expense-search').addEventListener('input', renderExpensesTable);
    document.getElementById('expense-filter-category').addEventListener('change', renderExpensesTable);
}

// --- Data Operations (Export / Import / Reset) ---
function setupDataActions() {
    // 1. Export CSV
    document.getElementById('btn-export-csv').addEventListener('click', () => {
        // Compile all rows into a unified audit list
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Type,Date,Amount (BDT),Category / Channel,Sender / Purpose,Country / Destination,Notes\n";

        state.remittances.forEach(item => {
            csvContent += `Remittance,${item.date},${item.amount},"${item.channel}","${item.sender}","${item.country}","${item.notes || ''}"\n`;
        });

        state.expenses.forEach(item => {
            csvContent += `Expense,${item.date},${item.amount},"${item.category}","${item.spendee}",N/A,"${item.notes || ''}"\n`;
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `deshbari_family_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // 2. Export JSON Database Backup
    document.getElementById('btn-export-json').addEventListener('click', () => {
        const backupData = JSON.stringify({
            remittances: state.remittances,
            expenses: state.expenses
        }, null, 2);

        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(backupData);
        const link = document.createElement("a");
        link.setAttribute("href", dataUri);
        link.setAttribute("download", `deshbari_db_backup_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // 3. Import JSON Database
    const fileInput = document.getElementById('import-json-file');
    const triggerBtn = document.getElementById('btn-trigger-import');
    
    if (triggerBtn && fileInput) {
        triggerBtn.addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(evt) {
                try {
                    const parsed = JSON.parse(evt.target.result);
                    if (parsed.remittances && Array.isArray(parsed.remittances) && 
                        parsed.expenses && Array.isArray(parsed.expenses)) {
                        
                        state.remittances = parsed.remittances;
                        state.expenses = parsed.expenses;
                        saveToLocalStorage();
                        updateUI();
                        alert("Database successfully restored from backup!");
                    } else {
                        alert("Error: Invalid database structure in backup file.");
                    }
                } catch(err) {
                    alert("Error reading JSON backup: " + err.message);
                }
            };
            reader.readAsText(file);
        });
    }

    // 4. Reset Data & Load Demo
    document.getElementById('btn-reset-data').addEventListener('click', () => {
        if (confirm("This will clear all current records and load demonstration data. Do you want to continue?")) {
            localStorage.removeItem('deshbari_remittances');
            localStorage.removeItem('deshbari_expenses');
            loadDemoData();
            updateUI();
            alert("Dashboard database reset. Demonstration logs loaded.");
        }
    });
}

// --- Theme Toggle Setup ---
function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', nextTheme);
        state.theme = nextTheme;
        localStorage.setItem('deshbari_theme', nextTheme);
        
        // Re-draw charts with new theme colors
        updateCharts();
    });
}

// --- Header Date Greeting ---
function updateHeaderInfo() {
    // Current date in header
    const dateEl = document.getElementById('header-date');
    if (dateEl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // Dynamic greeting based on time of day
    const greetEl = document.getElementById('header-greeting');
    if (greetEl) {
        const hours = new Date().getHours();
        let greeting = 'Assalamu Alaikum / আসসালামু আলাইকুম';
        if (hours >= 12 && hours < 16) greeting = 'Shubho Dupur / শুভ দুপুর';
        else if (hours >= 16 && hours < 18) greeting = 'Shubho Bikel / শুভ বিকেল';
        else if (hours >= 18 && hours < 23) greeting = 'Shubho Shondha / শুভ সন্ধ্যা';
        greetEl.textContent = greeting;
    }
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    setupNavigation();
    setupModals();
    setupForms();
    setupDataActions();
    setupThemeToggle();
    updateHeaderInfo();
    
    // Draw UI Elements
    updateUI();
});
