# 🚀 FreshSync AI: The Zero-Waste Retail Transformation Platform

🏆 **Walmart Sparkathon Submission**  
**Project Status:** Functional Prototype (MVP with Simulated AI Integration)

**Team:** B. Venkata Jayani & Srudhakerthi R  
**Institution:** Saveetha School of Engineering, SIMATS (India)  
**Hackathon Theme:** Transforming Retail Supply Chains  

---

## ✨ 1. Project Overview & The Problem

### 🧩 The Problem
Large-scale grocery retailers face **massive perishable inventory waste** and **inefficient demand-supply matching**.  
Traditional systems fail to capture **real-time demand fluctuations** (due to local weather, events, etc.), resulting in:
- Billions in lost revenue  
- Erosion of customer loyalty  
- Significant environmental impact  

### 💡 Our Solution
**FreshSync AI** is a proactive, intelligent platform that replaces static forecasting with **AI-driven insights** for:
- Real-time **demand sensing**
- Automated **risk assessment**
- **Dynamic pricing** recommendations  

FreshSync enables retailers to **maximize freshness**, **reduce waste**, and **enhance sustainability**.

---

## 🧠 2. Core Innovation & Technology

FreshSync is built on a modular, ML-ready architecture capable of integrating live datasets for intelligent decision-making.

| **Pillar** | **Innovation** | **Technical Representation in Code** |
|-------------|----------------|--------------------------------------|
| **Smart Demand Sensing** | Integrates real-time external factors (weather, events, social buzz) to predict customer behavior. | Backend Python logic simulates feature creation based on user inputs. |
| **AI-Powered Forecasting** | Predicts future demand and stock levels using ML models. | Implemented ML: Scikit-learn **Linear Regression** trained on simulated historical data. |
| **Spoilage Risk Assessment** | Identifies high-risk items through predictive spoilage classification. | Implemented ML: Scikit-learn **Random Forest Classifier** for spoilage probability. |
| **Dynamic Pricing** | Recommends optimal price markdowns to maximize revenue and minimize waste. | Combines spoilage risk + demand forecast to compute recommended discount logic. |

---

## 📊 3. Key Results & Prototype Output

| **Metric (Demonstrated Output)** | **Value (Example)** | **Business Impact** |
|----------------------------------|---------------------|---------------------|
| **Estimated Spoilage Saved** | ₹734.97 | Direct cost savings & environmental benefit |
| **Dynamic Pricing Revenue Boost** | ₹48.22 | Additional revenue from optimized pricing |
| **Total SKUs Optimized** | 17 | Scale of proactive interventions |
| **Actionable Insights** | URGENT/ATTENTION alerts per Store-SKU | Enables immediate data-driven decisions |

---

## 🛠️ 4. Technical Stack

| **Category** | **Technology** | **Purpose** |
|---------------|----------------|--------------|
| **Backend / Core Logic** | Python, Flask, NumPy, Pandas | REST API handling, data simulation, and business/ML logic |
| **Machine Learning** | Scikit-learn (Linear Regression, RandomForestClassifier) | Predictive model implementation on simulated data |
| **Frontend / UI** | HTML5, CSS, JavaScript | Responsive, intuitive dashboard interface |
| **Visualization** | Chart.js | Real-time data visualization (spoilage risk, demand trends) |

---

## ⚙️ 5. Setup & Execution
1. 🔧 Clone the Repository
   ```bash
   git clone https://github.com/<your-username>/FreshSyncAI.git
   cd FreshSyncAI

### 📦 Install Dependencies
pip install Flask numpy pandas scikit-learn

### ▶️ Start the Server
python app.py

### 🌐 Access the Dashboard
Open your browser and navigate to:
👉 http://127.0.0.1:5000/


### 🧪 How to Demo the AI

1. Initial State: Dashboard loads empty, waiting for input.
2. Run Simulation:
   - Enter valid numbers (e.g., 5 Stores, 10 SKUs).
   - Click “Run FreshSync Analysis.”
3. Trigger AI Response:
   - Select a Store/SKU.
   - Check “Trigger Local Event” or “Trigger Rainy Weather.”
   - Click “Run FreshSync Analysis” again.
   - Observe how the predictive models update Demand Change and Spoilage Risk charts in real time.

---

### 🛣️ 6. Future Roadmap

- 🔗 Live Data Integration: Connect to actual POS and inventory APIs.
- ⚙️ Persistent Model Deployment: Build MLOps pipeline for continuous retraining on live data.
- 📱 Native App Development: Create mobile-friendly dashboards for in-store staff.
- ♻️ Sustainability Analytics: Add CO₂ footprint and waste reduction dashboards.

---

### 💙 Acknowledgment

Developed as part of Walmart Sparkathon 2025, aimed at driving AI-powered sustainability in the retail ecosystem.

### 📫 Contact

Team FreshSync AI
- 📍 Saveetha School of Engineering, SIMATS
- **👩‍💻 B. Venkata Jayani** — [LinkedIn](https://www.linkedin.com/in/b-venkata-jayani-089a202a7/)
- **👩‍💻 Srudhakerthi R** — [LinkedIn](https://www.linkedin.com/in/srudhakerthi-r-ab0b8129a)
