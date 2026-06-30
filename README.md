# DeshBari (দেশবাড়ি) - Remittance & Family Expense Tracker
Link: https://desh-bari.vercel.app/

DeshBari (দেশবাড়ি) is a premium, mobile-first financial management dashboard built purely using **HTML, CSS, and Vanilla JavaScript**. It is designed specifically for expatriates sending money back to Bangladesh and their families who manage household budgets.

## 🌟 Core Features

- **Remittance Logger**: Log inbound foreign remittances with sender name, source country (KSA, UAE, UK, USA, etc.), receiving bank/channel (bKash, Nagad, Islami Bank, Western Union), BDT amount, date, and notes.
- **Family Expense Tracker**: Record daily family expenses with structured categories (Food, Education, Healthcare, Rent, Utilities, Transport, Shopping) and purposes.
- **Interactive KPI Dashboard**: Get instant calculations for:
  - **Current Balance**: Remittances minus expenses.
  - **Total Remittance & Transaction Count**.
  - **Total Expenses & Transaction Count**.
  - **Savings Rate %**: Net remaining percentage with color indicators.
- **Dynamic Analytics (Chart.js)**:
  - Line graphs illustrating monthly income vs monthly expense trends.
  - Doughnut charts highlighting expense percentage breakdown by category.
- **Financial Insights**: Personalized suggestions based on savings rates and sector-wise spending percentages.
- **Spreadsheet/Reports Export**: Download full financial logs instantly as a `.csv` sheet.
- **Database Backup & Restore**: Backup all transaction logs in JSON and restore them onto any browser.
- **Local Persistence**: Works entirely client-side, storing all records in the browser's `localStorage`.
- **Responsive Layout**: Designed with a mobile-first bottom navigation panel, which scales into a full sidebar for desktop.
- **Bilingual Interface**: Integrates both English and Bengali headings (Hind Siliguri and Outfit fonts).
- **Dark/Light Mode**: Smooth transitions for a stunning dark/light dashboard aesthetic.

## 🛠️ Tech Stack

- **Structure**: Semantic HTML5
- **Styling**: Vanilla CSS3 (featuring glassmorphism, floating glow effects, and micro-animations)
- **Charts**: [Chart.js](https://www.chartjs.org/) via CDN
- **Fonts**: Google Fonts (Outfit & Hind Siliguri)
- **Data Store**: Web Storage API (`localStorage`)

## 🚀 How to Run Locally

Since this is a client-side static web application, you can run it in multiple ways:

### Option 1: Direct Open
Simply double-click `index.html` to open the application in any modern web browser.

### Option 2: Live Server (Recommended)
If you have Node.js installed, you can launch a local development server for hot-reloading:

1. Clone or download this project.
2. In your terminal, run:
   ```bash
   npm install
   ```
3. Run the start command:
   ```bash
   npm start
   ```
4. Open the displayed URL (e.g., `http://localhost:8080`) in your browser.

## 📸 Portfolio Showcasing

This project is pre-loaded with mock demonstration data (expatriate remittances and typical family expense logs) on its first load. Users can explore all charts, KPI calculations, and list records instantly. Click **"Clear All Records & Load Demo Data"** on the Analytics tab to restore this demo data anytime.

## 📝 License
This project is licensed under the MIT License.
