# 🍃 MongoDB Aggregation Playground & Mastery Suite

An interactive Node.js application and educational suite for learning, practicing, and mastering MongoDB Aggregations. Features an in-memory MongoDB backend (no setup required!), interactive stage-by-stage pipeline visualizer, exercise challenge center with auto-grading, and comprehensive reference notes.

![License](https://img.shields.io/badge/license-ISC-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-Aggregation-forestgreen.svg)

---

## ✨ Features

- **🛠️ Aggregation Playground**: Build and execute multi-stage aggregation pipelines (`$match`, `$group`, `$project`, `$unwind`, `$lookup`, `$facet`, etc.) dynamically with JSON editor and pre-set snippets.
- **🔍 Stage-by-Stage Debugger**: Inspect step-by-step intermediate output snapshots to visualize how data transforms through each stage.
- **🏆 Challenge Center**: 10 built-in practice exercises across E-Commerce, Social Media, and Company domains with hints and automated solution checking.
- **📊 Dataset Explorer**: Browse seeded sample collections (`orders`, `products`, `users`, `employees`, `departments`, `posts`, `comments`).
- **⚡ In-Memory Mongo Server**: Starts out-of-the-box using `mongodb-memory-server` without requiring a local MongoDB daemon installed.
- **📚 Comprehensive Notes**: Includes [notes.md](./notes.md) covering pipeline stages, accumulators, indexing rules, and performance best practices.

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/NaimShk07/mongodb-aggregation-playground.git
cd mongodb-aggregation-playground
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the application
```bash
npm start
```

Open your browser and navigate to **`http://localhost:3000`** to start practicing!

---

## 📁 Repository Structure

```
.
├── server.js          # Express app & MongoMemoryServer setup
├── seedData.js        # Seed datasets for E-Commerce, Social, & Company
├── exercises.js       # Practice challenges with solutions & hints
├── notes.md           # Comprehensive MongoDB Aggregation reference notes
├── note.md            # Quick reference guide
├── public/            # Frontend Web UI (HTML, CSS, JS)
│   ├── index.html
│   ├── style.css
│   └── app.js
└── package.json
```

---

## 📖 Practice Challenges Covered

1. **Filter Completed Orders** (`$match`)
2. **Total Revenue & Order Count** (`$group`, `$sum`)
3. **Top Expensive Products** (`$project`, `$sort`, `$limit`)
4. **Unwind Purchased Items** (`$unwind`, `$group`)
5. **Join Orders with Customer Details** (`$lookup`, `$unwind`)
6. **Customer Spend & Membership Tier** (`$group`, `$lookup`)
7. **Department Salary Analytics** (`$group`, `$avg`, `$min`, `$max`)
8. **Employee Skills Breakdown** (`$unwind`, `$group`)
9. **Post Engagement Metrics** (`$lookup`, `$size`, `$addFields`)
10. **Multi-Faceted Dashboard** (`$facet`, `$bucket`)

---

## 📜 License

This project is open-source under the ISC License.
