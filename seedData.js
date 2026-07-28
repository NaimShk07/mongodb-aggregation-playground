/**
 * Seed data for MongoDB Aggregation Practice
 */

const seedData = {
  ecommerce: {
    users: [
      { _id: "u101", name: "Alice Smith", email: "alice@example.com", membership: "Gold", city: "New York", age: 28 },
      { _id: "u102", name: "Bob Jones", email: "bob@example.com", membership: "Silver", city: "Los Angeles", age: 34 },
      { _id: "u103", name: "Charlie Brown", email: "charlie@example.com", membership: "Gold", city: "Chicago", age: 22 },
      { _id: "u104", name: "Diana Prince", email: "diana@example.com", membership: "Platinum", city: "New York", age: 31 },
      { _id: "u105", name: "Evan Wright", email: "evan@example.com", membership: "Silver", city: "Chicago", age: 45 },
      { _id: "u106", name: "Fiona Gallagher", email: "fiona@example.com", membership: "Bronze", city: "Boston", age: 26 }
    ],
    products: [
      { _id: "p201", name: "Wireless Headphones", category: "Electronics", price: 150, tags: ["audio", "gadget", "wireless"], stock: 45 },
      { _id: "p202", name: "Mechanical Keyboard", category: "Electronics", price: 120, tags: ["computer", "hardware", "rgb"], stock: 20 },
      { _id: "p203", name: "Ergonomic Chair", category: "Furniture", price: 350, tags: ["office", "furniture", "comfort"], stock: 12 },
      { _id: "p204", name: "Stainless Steel Water Bottle", category: "Home", price: 25, tags: ["kitchen", "eco", "fitness"], stock: 100 },
      { _id: "p205", name: "Running Shoes", category: "Footwear", price: 95, tags: ["sports", "shoes", "running"], stock: 30 },
      { _id: "p206", name: "Smart Watch", category: "Electronics", price: 220, tags: ["gadget", "fitness", "wearable"], stock: 15 }
    ],
    orders: [
      {
        _id: "o301",
        userId: "u101",
        items: [
          { productId: "p201", quantity: 1, unitPrice: 150 },
          { productId: "p204", quantity: 2, unitPrice: 25 }
        ],
        totalAmount: 200,
        status: "completed",
        orderDate: new Date("2026-01-15T10:30:00Z"),
        shippingCity: "New York"
      },
      {
        _id: "o302",
        userId: "u102",
        items: [
          { productId: "p202", quantity: 1, unitPrice: 120 }
        ],
        totalAmount: 120,
        status: "completed",
        orderDate: new Date("2026-01-18T14:20:00Z"),
        shippingCity: "Los Angeles"
      },
      {
        _id: "o303",
        userId: "u101",
        items: [
          { productId: "p203", quantity: 1, unitPrice: 350 },
          { productId: "p206", quantity: 1, unitPrice: 220 }
        ],
        totalAmount: 570,
        status: "completed",
        orderDate: new Date("2026-02-01T09:15:00Z"),
        shippingCity: "New York"
      },
      {
        _id: "o304",
        userId: "u103",
        items: [
          { productId: "p205", quantity: 2, unitPrice: 95 }
        ],
        totalAmount: 190,
        status: "pending",
        orderDate: new Date("2026-02-10T11:00:00Z"),
        shippingCity: "Chicago"
      },
      {
        _id: "o305",
        userId: "u104",
        items: [
          { productId: "p201", quantity: 2, unitPrice: 150 },
          { productId: "p202", quantity: 1, unitPrice: 120 },
          { productId: "p206", quantity: 1, unitPrice: 220 }
        ],
        totalAmount: 640,
        status: "completed",
        orderDate: new Date("2026-02-14T16:45:00Z"),
        shippingCity: "New York"
      },
      {
        _id: "o306",
        userId: "u105",
        items: [
          { productId: "p204", quantity: 4, unitPrice: 25 }
        ],
        totalAmount: 100,
        status: "cancelled",
        orderDate: new Date("2026-02-20T08:30:00Z"),
        shippingCity: "Chicago"
      }
    ]
  },
  social: {
    posts: [
      {
        _id: "post1",
        authorId: "u101",
        title: "Mastering MongoDB Aggregations",
        tags: ["mongodb", "database", "backend"],
        likes: ["u102", "u103", "u104"],
        createdAt: new Date("2026-01-10T12:00:00Z")
      },
      {
        _id: "post2",
        authorId: "u102",
        title: "Top 10 Node.js Performance Tips",
        tags: ["nodejs", "javascript", "backend"],
        likes: ["u101", "u104", "u105", "u106"],
        createdAt: new Date("2026-01-12T15:30:00Z")
      },
      {
        _id: "post3",
        authorId: "u104",
        title: "Building Modern Web Applications",
        tags: ["webdev", "javascript", "frontend"],
        likes: ["u101", "u103"],
        createdAt: new Date("2026-01-20T09:45:00Z")
      }
    ],
    comments: [
      { _id: "c1", postId: "post1", authorId: "u102", text: "Great article!", rating: 5, createdAt: new Date("2026-01-10T13:00:00Z") },
      { _id: "c2", postId: "post1", authorId: "u103", text: "Very helpful pipeline breakdown.", rating: 5, createdAt: new Date("2026-01-10T14:15:00Z") },
      { _id: "c3", postId: "post2", authorId: "u101", text: "Point #3 saved my project!", rating: 4, createdAt: new Date("2026-01-12T16:00:00Z") },
      { _id: "c4", postId: "post3", authorId: "u105", text: "Would love to hear more about CSS.", rating: 3, createdAt: new Date("2026-01-21T10:00:00Z") }
    ]
  },
  company: {
    departments: [
      { _id: "d1", name: "Engineering", budget: 500000, location: "Building A" },
      { _id: "d2", name: "Marketing", budget: 200000, location: "Building B" },
      { _id: "d3", name: "Design", budget: 150000, location: "Building B" }
    ],
    employees: [
      { _id: "e1", name: "Sarah Connor", departmentId: "d1", role: "Senior Backend Developer", salary: 110000, skills: ["Node.js", "MongoDB", "Docker"], joiningYear: 2021 },
      { _id: "e2", name: "John Doe", departmentId: "d1", role: "Frontend Developer", salary: 85000, skills: ["React", "TypeScript", "CSS"], joiningYear: 2023 },
      { _id: "e3", name: "Kyle Reese", departmentId: "d1", role: "DevOps Engineer", salary: 105000, skills: ["Kubernetes", "AWS", "Docker"], joiningYear: 2022 },
      { _id: "e4", name: "Ellen Ripley", departmentId: "d2", role: "Marketing Director", salary: 120000, skills: ["SEO", "Analytics", "Campaigns"], joiningYear: 2020 },
      { _id: "e5", name: "Arthur Dent", departmentId: "d2", role: "Content Strategist", salary: 65000, skills: ["Copywriting", "SEO"], joiningYear: 2024 },
      { _id: "e6", name: "Trillian Astra", departmentId: "d3", role: "UI/UX Designer", salary: 90000, skills: ["Figma", "UI", "Prototyping"], joiningYear: 2022 }
    ]
  }
};

module.exports = seedData;
