# 🍃 MongoDB Aggregation Framework - Comprehensive Guide & Notes

Welcome to your MongoDB Aggregation practice suite notes! This guide covers key concepts, pipeline operators, accumulators, best practices, and real-world patterns.

---

## 📌 1. Fundamentals of MongoDB Aggregation

The MongoDB Aggregation Framework is a data processing pipeline model. Documents enter a multi-stage pipeline that transforms them into aggregated results (e.g., summaries, grouped stats, computed metrics, reshaped fields, or relational joins).

### **Key Concepts**
- **Pipeline (`[]`)**: An ordered array of stage operations processed sequentially.
- **Stage (`{ $stage: { ... } }`)**: An individual operation. Output of Stage N becomes input to Stage N+1.
- **Expressions**: Operators applied inside stages to evaluate, transform, or calculate field values.

```javascript
db.collection.aggregate([
  { $stage1: { ... } },
  { $stage2: { ... } },
  { $stage3: { ... } }
]);
```

---

## 🛠️ 2. Essential Pipeline Stages

### **1. `$match` - Document Filtering**
Filters documents to pass only those matching specified condition(s). Always place `$match` as early as possible in your pipeline to leverage database indexes and reduce downstream data size.

```json
{
  "$match": {
    "status": "completed",
    "totalAmount": { "$gte": 150 }
  }
}
```

### **2. `$group` - Grouping & Accumulation**
Groups input documents by a specified `_id` expression and applies accumulator operators ($sum, $avg, $push, etc.) to compute aggregate metrics.

```json
{
  "$group": {
    "_id": "$category",
    "totalRevenue": { "$sum": "$price" },
    "averagePrice": { "$avg": "$price" },
    "itemCount": { "$sum": 1 }
  }
}
```
> 💡 *To group all documents together without a specific key, set `_id: null`.*

### **3. `$project` - Field Reshaping & Projection**
Includes, excludes, renames, or computes new fields in the output documents.

```json
{
  "$project": {
    "_id": 0,
    "productName": "$name",
    "discountedPrice": { "$multiply": ["$price", 0.9] },
    "inStock": { "$gt": ["$stock", 0] }
  }
}
```

### **4. `$addFields` - Add Computed Fields**
Appends new fields to existing documents while preserving all original fields (unlike `$project` which resets field inclusions).

```json
{
  "$addFields": {
    "totalWithTax": { "$multiply": ["$totalAmount", 1.08] },
    "itemCount": { "$size": "$items" }
  }
}
```

### **5. `$unwind` - Deconstruct Array Fields**
Deconstructs an array field from the input documents to output a document for *each* element in the array.

```json
{
  "$unwind": {
    "path": "$items",
    "preserveNullAndEmptyArrays": false
  }
}
```

### **6. `$lookup` - Left Outer Join**
Joins documents from another collection in the same database.

```json
{
  "$lookup": {
    "from": "users",
    "localField": "userId",
    "foreignField": "_id",
    "as": "customerDetails"
  }
}
```

### **7. `$sort` & `$limit` / `$skip` - Sorting & Pagination**
Sorts documents and controls pagination boundaries.

```json
[
  { "$sort": { "totalRevenue": -1 } },
  { "$skip": 0 },
  { "$limit": 10 }
]
```

### **8. `$facet` - Multi-Pipeline Parallel Processing**
Runs multiple independent aggregation pipelines in parallel over the exact same set of input documents. Ideal for generating multi-widget dashboard metrics in a single query.

```json
{
  "$facet": {
    "priceBuckets": [
      {
        "$bucket": {
          "groupBy": "$price",
          "boundaries": [0, 50, 200, 1000],
          "default": "Other"
        }
      }
    ],
    "categorySummary": [
      { "$group": { "_id": "$category", "totalStock": { "$sum": "$stock" } } }
    ]
  }
}
```

---

## 🧮 3. Group Accumulators Reference

| Accumulator | Description | Example |
| :--- | :--- | :--- |
| `$sum` | Sums numerical values or counts (`1`) | `{ "$sum": "$totalAmount" }` |
| `$avg` | Calculates arithmetic mean | `{ "$avg": "$rating" }` |
| `$min` / `$max` | Returns minimum / maximum value | `{ "$max": "$salary" }` |
| `$push` | Collects field values into an array | `{ "$push": "$name" }` |
| `$addToSet` | Collects unique field values into a set array | `{ "$addToSet": "$tags" }` |
| `$first` / `$last` | Returns first or last element in group | `{ "$first": "$orderDate" }` |

---

## ⚡ 4. Best Practices & Performance Tuning

1. **Filter Early (`$match` first)**:
   - Place `$match` and `$sort` at the top of your pipeline so MongoDB can utilize indexes (`ESR` rule: Equality, Sort, Range).
2. **Limit Data Volume**:
   - Use `$project` or `$addFields` to strip unnecessary large fields before heavy operators like `$unwind` or `$lookup`.
3. **Memory Limits & `$allowDiskUse`**:
   - Aggregation stages have a 100 MB RAM limit per stage. If sorting or grouping large datasets, pass `{ allowDiskUse: true }`.
4. **Prefer `$addFields` over `$project`** when keeping existing properties:
   - Reduces verbosity and maintenance when schema fields grow.

---

## 🏆 5. Node.js Integration Example

Using official MongoDB Driver in Node.js:

```javascript
const { MongoClient } = require('mongodb');

async function runAggregation() {
  const client = new MongoClient('mongodb://localhost:27017');
  await client.connect();
  const db = client.db('aggregation_practice');

  const pipeline = [
    { $match: { status: 'completed' } },
    {
      $group: {
        _id: '$userId',
        totalSpent: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 }
      }
    },
    { $sort: { totalSpent: -1 } }
  ];

  const results = await db.collection('orders').aggregate(pipeline).toArray();
  console.log('Customer Spend Analytics:', results);

  await client.close();
}

runAggregation();
```

---

## 🎮 How to Run the Practice App

1. Install dependencies (already installed):
   ```bash
   npm install
   ```
2. Start the interactive practice dashboard server:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000` in your web browser:
   - **Playground**: Test custom pipelines with real-time stage-by-stage debugging.
   - **Challenge Center**: Solve 10 built-in practice exercises across E-Commerce, Social, and Company domains!
   - **Dataset Explorer**: Inspect seeded MongoDB collections (`orders`, `products`, `users`, `employees`, etc.).
