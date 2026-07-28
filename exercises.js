/**
 * MongoDB Aggregation Practice Challenges
 */

const exercises = [
  {
    id: "ex-1",
    title: "1. Filter Completed Orders ($match)",
    difficulty: "Beginner",
    domain: "ecommerce",
    collection: "orders",
    concept: "$match",
    description: "Filter all orders where status is 'completed' and totalAmount is greater than or equal to 200.",
    hints: [
      "Use the $match stage.",
      "Combine 'status: \"completed\"' and 'totalAmount: { $gte: 200 }'."
    ],
    solutionPipeline: [
      {
        $match: {
          status: "completed",
          totalAmount: { $gte: 200 }
        }
      }
    ]
  },
  {
    id: "ex-2",
    title: "2. Total Revenue & Order Count by Status ($group)",
    difficulty: "Beginner",
    domain: "ecommerce",
    collection: "orders",
    concept: "$group, $sum",
    description: "Group orders by status and compute the total revenue ($sum of totalAmount) and order count ($sum: 1) for each status.",
    hints: [
      "Set _id to '$status' in the $group stage.",
      "Use { $sum: '$totalAmount' } for total revenue and { $sum: 1 } for order count."
    ],
    solutionPipeline: [
      {
        $group: {
          _id: "$status",
          totalRevenue: { $sum: "$totalAmount" },
          orderCount: { $sum: 1 }
        }
      },
      {
        $sort: { totalRevenue: -1 }
      }
    ]
  },
  {
    id: "ex-3",
    title: "3. Top 3 Most Expensive Products ($project & $sort)",
    difficulty: "Beginner",
    domain: "ecommerce",
    collection: "products",
    concept: "$project, $sort, $limit",
    description: "Select product name, category, and price. Sort by price descending and limit to top 3 products.",
    hints: [
      "Use $project to include name, category, price and exclude _id if needed.",
      "Use $sort with { price: -1 } and $limit: 3."
    ],
    solutionPipeline: [
      {
        $project: {
          _id: 0,
          name: 1,
          category: 1,
          price: 1
        }
      },
      { $sort: { price: -1 } },
      { $limit: 3 }
    ]
  },
  {
    id: "ex-4",
    title: "4. Unwind Purchased Items ($unwind)",
    difficulty: "Intermediate",
    domain: "ecommerce",
    collection: "orders",
    concept: "$unwind, $group",
    description: "Unwind the 'items' array in orders, then group by productId to calculate total quantity sold across all orders.",
    hints: [
      "First apply stage: { $unwind: '$items' }",
      "Then stage: { $group: { _id: '$items.productId', totalSold: { $sum: '$items.quantity' } } }"
    ],
    solutionPipeline: [
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          totalQuantitySold: { $sum: "$items.quantity" }
        }
      },
      { $sort: { totalQuantitySold: -1 } }
    ]
  },
  {
    id: "ex-5",
    title: "5. Join Orders with Customer Details ($lookup)",
    difficulty: "Intermediate",
    domain: "ecommerce",
    collection: "orders",
    concept: "$lookup, $unwind, $project",
    description: "Join each order with its corresponding user from the 'users' collection. Display order ID, totalAmount, customer name, and customer membership.",
    hints: [
      "Use $lookup with from: 'users', localField: 'userId', foreignField: '_id', as: 'customerDetails'.",
      "Use $unwind on '$customerDetails'.",
      "Use $project to shape the output."
    ],
    solutionPipeline: [
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "customer"
        }
      },
      { $unwind: "$customer" },
      {
        $project: {
          orderId: "$_id",
          totalAmount: 1,
          status: 1,
          customerName: "$customer.name",
          membership: "$customer.membership"
        }
      }
    ]
  },
  {
    id: "ex-6",
    title: "6. Customer Spend & Membership Tier ($group & $addFields)",
    difficulty: "Intermediate",
    domain: "ecommerce",
    collection: "orders",
    concept: "$group, $lookup, $addFields",
    description: "Calculate total money spent per customer. Join with 'users' collection to display user name, email, membership, and totalSpent.",
    hints: [
      "Filter completed orders first with $match.",
      "Group by userId, sum totalAmount.",
      "Lookup user details and flatten with $unwind or $arrayElemAt."
    ],
    solutionPipeline: [
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$userId",
          totalSpent: { $sum: "$totalAmount" },
          orderCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          userName: "$user.name",
          membership: "$user.membership",
          totalSpent: 1,
          orderCount: 1
        }
      },
      { $sort: { totalSpent: -1 } }
    ]
  },
  {
    id: "ex-7",
    title: "7. Department Salary Analytics ($group & $avg)",
    difficulty: "Intermediate",
    domain: "company",
    collection: "employees",
    concept: "$group, $avg, $min, $max",
    description: "Calculate average, minimum, and maximum salary per department. Join department name from 'departments' collection.",
    hints: [
      "Group by departmentId and calculate avgSalary ($avg), minSalary ($min), maxSalary ($max).",
      "Lookup department name using from: 'departments'."
    ],
    solutionPipeline: [
      {
        $group: {
          _id: "$departmentId",
          employeeCount: { $sum: 1 },
          avgSalary: { $avg: "$salary" },
          minSalary: { $min: "$salary" },
          maxSalary: { $max: "$salary" }
        }
      },
      {
        $lookup: {
          from: "departments",
          localField: "_id",
          foreignField: "_id",
          as: "dept"
        }
      },
      { $unwind: "$dept" },
      {
        $project: {
          _id: 0,
          departmentName: "$dept.name",
          budget: "$dept.budget",
          employeeCount: 1,
          avgSalary: { $round: ["$avgSalary", 2] },
          minSalary: 1,
          maxSalary: 1
        }
      }
    ]
  },
  {
    id: "ex-8",
    title: "8. Unwind Employee Skills ($unwind & $group)",
    difficulty: "Intermediate",
    domain: "company",
    collection: "employees",
    concept: "$unwind, $group",
    description: "Find the count of employees who possess each skill across the entire company.",
    hints: [
      "Unwind '$skills' array.",
      "Group by skill string and calculate count using { $sum: 1 }."
    ],
    solutionPipeline: [
      { $unwind: "$skills" },
      {
        $group: {
          _id: "$skills",
          employeeCount: { $sum: 1 },
          employees: { $push: "$name" }
        }
      },
      { $sort: { employeeCount: -1 } }
    ]
  },
  {
    id: "ex-9",
    title: "9. Post Engagement Metrics ($lookup & $size)",
    difficulty: "Advanced",
    domain: "social",
    collection: "posts",
    concept: "$lookup, $addFields, $size",
    description: "For each post, calculate total likes count, comments count, and average comment rating.",
    hints: [
      "Add likeCount using { $size: { $ifNull: ['$likes', []] } }.",
      "Lookup comments from 'comments' collection matching postId = _id.",
      "Use $addFields with $avg on '$comments.rating'."
    ],
    solutionPipeline: [
      {
        $lookup: {
          from: "comments",
          localField: "_id",
          foreignField: "postId",
          as: "postComments"
        }
      },
      {
        $addFields: {
          likeCount: { $size: { $ifNull: ["$likes", []] } },
          commentCount: { $size: "$postComments" },
          avgRating: { $avg: "$postComments.rating" }
        }
      },
      {
        $project: {
          title: 1,
          tags: 1,
          likeCount: 1,
          commentCount: 1,
          avgRating: { $round: [{ $ifNull: ["$avgRating", 0] }, 1] }
        }
      }
    ]
  },
  {
    id: "ex-10",
    title: "10. Multi-faceted Dashboard ($facet)",
    difficulty: "Advanced",
    domain: "ecommerce",
    collection: "products",
    concept: "$facet, $bucket",
    description: "Categorize products simultaneously into: 1) Price Buckets (Budget < 50, Mid 50-200, Premium 200+), 2) Category Summary with total stock.",
    hints: [
      "Use $facet stage with two sub-pipelines: 'priceBuckets' and 'byCategory'.",
      "In priceBuckets, use $bucket stage with boundaries [0, 50, 200, 1000].",
      "In byCategory, group by '$category' and sum '$stock'."
    ],
    solutionPipeline: [
      {
        $facet: {
          priceBuckets: [
            {
              $bucket: {
                groupBy: "$price",
                boundaries: [0, 50, 200, 1000],
                default: "Other",
                output: {
                  count: { $sum: 1 },
                  products: { $push: "$name" }
                }
              }
            }
          ],
          byCategory: [
            {
              $group: {
                _id: "$category",
                totalStock: { $sum: "$stock" },
                avgPrice: { $avg: "$price" }
              }
            }
          ]
        }
      }
    ]
  }
];

module.exports = exercises;
