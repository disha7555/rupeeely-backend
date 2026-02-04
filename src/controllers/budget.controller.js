const Budget = require("../entities/Budget");
const Category = require("../entities/Category");
const Expense = require("../entities/Expense");
const { Op, Sequelize } = require("sequelize");


exports.create = async (req, res) => {
    try {
        const user_id = req.user?.id;
        if (!user_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { category_id, amount, month, year } = req.body;

        if (!category_id || !amount || !month || !year) {
            return res.status(400).json({
                message: "Category, amount, month and year are required",
            });
        }

        const existingBudget = await Budget.findOne({
            where: {
                user_id,
                category_id,
                month,
                year,
                deleted_at: null,
            },
        });

        if (existingBudget) {
            return res.status(400).json({
                success: false,
                message: "Budget already exists for this category and month",
            });
        }

        const budgetData = await Budget.create({
            user_id,
            category_id,
            amount,
            month,
            year,
        });

        return res.status(201).json({
            success: true,
            data: budgetData,
            message: "Budget created successfully",
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};


exports.read = async (req, res) => {
    try {
        const user_id = req.user?.id;
        if (!user_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { month, year } = req.query;

        const where = {
            user_id,
            deleted_at: null,
        };

        if (month) where.month = month;
        if (year) where.year = year;

        const budgetData = await Budget.findAll({
            where,
            include: [
                {
                    model: Category,
                    attributes: ["id", "name"],
                },
            ],
            order: [["category_id", "ASC"]],
        });

        return res.status(200).json({
            success: true,
            data: budgetData,
            message: "Budgets fetched successfully",
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};


exports.readOne = async (req, res) => {
    try {
        const user_id = req.user?.id;
        if (!user_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const budgetData = await Budget.findOne({
            where: {
                id: req.params.id,
                user_id,
                deleted_at: null,
            },
             include: [
                {
                    model: Category,
                    as:"category",
                    attributes: ["id", "name"],
                },
            ],
        });

        if (!budgetData) {
            return res.status(404).json({ message: "Budget not found" });
        }

        return res.status(200).json({
            success: true,
            data: budgetData,
            message: "Budget fetched successfully",
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

exports.update = async (req, res) => {
    try {
        const user_id = req.user?.id;
        if (!user_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const budgetData = await Budget.findOne({
            where: {
                id: req.params.id,
                user_id,
                deleted_at: null,
            },
        });

        if (!budgetData) {
            return res.status(404).json({ message: "Budget not found" });
        }

        await Budget.update(req.body, {
            where: { id: req.params.id, user_id },
        });

        return res.status(200).json({
            success: true,
            message: "Budget updated successfully",
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

exports.deleteOne = async (req, res) => {
    try {
        const user_id = req.user?.id;
        if (!user_id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const budgetData = await Budget.findOne({
            where: {
                id: req.params.id,
                user_id,
                deleted_at: null,
            },
        });

        if (!budgetData) {
            return res.status(404).json({ message: "Budget not found" });
        }

        await Budget.update(
            { deleted_at: new Date() },
            { where: { id: req.params.id, user_id } }
        );

        return res.status(200).json({
            success: true,
            message: "Budget deleted successfully",
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};



// exports.monthlySummary = async (req, res) => {
//     try {
//         const user_id = req.user?.id;
//         if (!user_id) {
//             return res.status(401).json({ message: "Unauthorized" });
//         }

//         const { month, year } = req.query;
//         if (!month || !year) {
//             return res.status(400).json({
//                 message: "month and year are required",
//             });
//         }

//         const summary = await Budget.findAll({
//             where: {
//                 user_id,
//                 month,
//                 year,
//                 deleted_at: null,
//             },
//             attributes: [
//                 "id",
//                 "category_id",
//                 "amount",
//                 [
//                     Sequelize.fn(
//                         "IFNULL",
//                         Sequelize.fn("SUM", Sequelize.col("expenses.amount")),
//                         0
//                     ),
//                     "spent",
//                 ],
//             ],
//             include: [
//                 {
//                     model: Category,
//                     as: "category",
//                     attributes: ["id", "name"],
//                 },
//                 {
//                     model: Expense,
//                     as: "expenses",
//                     attributes: [],
//                     required: false,
//                     where: {
//                         user_id,
//                         deleted_at: null,
//                         [Sequelize.Op.and]: [
//                             Sequelize.where(
//                                 Sequelize.fn("MONTH", Sequelize.col("expenses.expense_date")),
//                                 month
//                             ),
//                             Sequelize.where(
//                                 Sequelize.fn("YEAR", Sequelize.col("expenses.expense_date")),
//                                 year
//                             ),
//                         ],
//                     },
//                 },
//             ],
//             group: [
//                 Sequelize.col("budget.id"),
//                 Sequelize.col("category.id")
//             ],


//         });




//         return res.status(200).json({
//             success: true,
//             data: summary,
//             message: "Monthly budget summary fetched successfully",
//         });
//     } catch (err) {
//         return res.status(500).json({ message: err.message });
//     }
// };
// exports.monthlySummary = async (req, res) => {
//   try {
//     const user_id = req.user?.id;
//     if (!user_id) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     const { month, year } = req.query;
//     if (!month || !year) {
//       return res.status(400).json({
//         message: "month and year are required",
//       });
//     }

//     const summary = await Budget.findAll({
//       where: {
//         user_id,
//         month,
//         year,
//         deleted_at: null,
//       },
//       attributes: [
//         "id",
//         "category_id",
//         "amount",
//         [
//           Sequelize.fn(
//             "IFNULL",
//             Sequelize.fn("SUM", Sequelize.col("expenses.amount")),
//             0
//           ),
//           "spent",
//         ],
//       ],
//       include: [
//         {
//           model: Category,
//           as: "category",
//           attributes: ["id", "name"],
//         },
//         {
//           model: Expense,
//           as: "expenses",
//           attributes: [],
//           required: false,
//           where: {
//             user_id,
//             deleted_at: null,
//             [Sequelize.Op.and]: [
//               Sequelize.where(
//                 Sequelize.fn("MONTH", Sequelize.col("expenses.expense_date")),
//                 month
//               ),
//               Sequelize.where(
//                 Sequelize.fn("YEAR", Sequelize.col("expenses.expense_date")),
//                 year
//               ),
//             ],
//           },
//         },
//       ],
//       group: [
//         'budget.id',           // ← lowercase if model defined as 'budget'
//         'budget.category_id',
//         'budget.amount',
//         'category.id',
//         'category.name'
//       ],
//       subQuery: false, // optional but helpful
//       // logging: console.log
//     });

//     return res.status(200).json({
//       success: true,
//        summary,
//       message: "Monthly budget summary fetched successfully",
//     });
//   } catch (err) {
//     console.error("Error:", err);
//     return res.status(500).json({ message: err.message });
//   }
// };

// exports.monthlySummary = async (req, res) => {
//   try {
//     const user_id = req.user?.id;
//     if (!user_id) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     const { month, year,search  } = req.query;
//     if (!month || !year) {
//       return res.status(400).json({
//         message: "month and year are required",
//       });
//     }
//     // base where for Budget
//     const budgetWhere = {
//       user_id,
//       month,
//       year,
//       deleted_at: null,
//     };

//        // search on budget amount
//     if (search) {
//       budgetWhere[Op.or] = [
//         Sequelize.where(
//           Sequelize.cast(Sequelize.col("budgets.amount"), "CHAR"),
//           { [Op.like]: `%${search}%` }
//         ),
//       ];
//     }


//     // const summary = await Budget.findAll({
//     //   where: {
//     //     user_id,
//     //     month,
//     //     year,
//     //     deleted_at: null,
//     //   },
//     //   attributes: [
//     //     "id",
//     //     "category_id",
//     //     "amount",
//     //     [
//     //       Sequelize.fn(
//     //         "IFNULL",
//     //         Sequelize.fn("SUM", Sequelize.col("expenses.amount")),
//     //         0
//     //       ),
//     //       "spent",
//     //     ],
//     //   ],
//     //   include: [
//     //     {
//     //       model: Category,
//     //       as: "category",
//     //       attributes: ["id", "name"],
//     //     },
//     //     {
//     //       model: Expense,
//     //       as: "expenses",
//     //       attributes: [],
//     //       required: false,
//     //       where: {
//     //         user_id,
//     //         deleted_at: null,
//     //         [Sequelize.Op.and]: [
//     //           Sequelize.where(
//     //             Sequelize.fn("MONTH", Sequelize.col("expenses.expense_date")),
//     //             month
//     //           ),
//     //           Sequelize.where(
//     //             Sequelize.fn("YEAR", Sequelize.col("expenses.expense_date")),
//     //             year
//     //           ),
//     //         ],
//     //       },
//     //     },
//     //   ],
//     //   group: [
//     //     '`budgets`.`id`',
//     //     '`budgets`.`category_id`',
//     //     '`budgets`.`amount`',
//     //     '`category`.`id`',
//     //     '`category`.`name`'
//     //   ],
//     //   subQuery: false,
//     //   // logging: console.log
//     // });
//       const summary = await Budget.findAll({
//       where: budgetWhere,
//       attributes: [
//         "id",
//         "category_id",
//         "amount",
//         [
//           Sequelize.fn(
//             "IFNULL",
//             Sequelize.fn("SUM", Sequelize.col("expenses.amount")),
//             0
//           ),
//           "spent",
//         ],
//       ],
//       include: [
//         {
//           model: Category,
//           as: "category",
//           attributes: ["id", "name"],
//           // search on category name
//           ...(search && {
//             where: {
//               name: { [Op.like]: `%${search}%` },
//             },
//           }),
//         },
//         {
//           model: Expense,
//           as: "expenses",
//           attributes: [],
//           required: false,
//           where: {
//             user_id,
//             deleted_at: null,
//             [Op.and]: [
//               Sequelize.where(
//                 Sequelize.fn("MONTH", Sequelize.col("expenses.expense_date")),
//                 month
//               ),
//               Sequelize.where(
//                 Sequelize.fn("YEAR", Sequelize.col("expenses.expense_date")),
//                 year
//               ),
//             ],
//           },
//         },
//       ],
//       group: [
//         "`budgets`.`id`",
//         "`budgets`.`category_id`",
//         "`budgets`.`amount`",
//         "`category`.`id`",
//         "`category`.`name`",
//       ],
//       subQuery: false,
//     });

//     return res.status(200).json({
//       success: true,
//        summary,
//       message: "Monthly budget summary fetched successfully",
//     });
//   } catch (err) {
//     console.error("Error:", err);
//     return res.status(500).json({ message: err.message });
//   }
// };

exports.monthlySummary = async (req, res) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { month, year, search } = req.query;
    if (!month || !year) {
      return res.status(400).json({
        message: "month and year are required",
      });
    }

    const where = {
      user_id,
      month,
      year,
      deleted_at: null,
    };

    // 🔥 unified search (budget OR category)
    if (search) {
      where[Op.or] = [
        Sequelize.where(
          Sequelize.cast(Sequelize.col("budgets.amount"), "CHAR"),
          { [Op.like]: `%${search}%` }
        ),
         Sequelize.where(
  Sequelize.fn("LOWER", Sequelize.col("category.name")),
  { [Op.like]: `%${search.toLowerCase()}%` }
)
      ];
    }
// const budgetWhere = {
//   user_id,
//   month,
//   year,
//   deleted_at: null,
// };

// let categoryWhere = null;

// if (search) {
//   budgetWhere[Op.or] = [
//     Sequelize.where(
//       Sequelize.cast(Sequelize.col("budgets.amount"), "CHAR"),
//       { [Op.like]: `%${search}%` }
//     ),
//   ];

//   categoryWhere = {
//     name: { [Op.like]: `%${search}%` },
//   };
// }

    const summary = await Budget.findAll({
      where,
      attributes: [
        "id",
        "category_id",
        "amount",
        [
  Sequelize.fn(
    "IFNULL",
    Sequelize.fn("SUM", Sequelize.col("expenses.amount")),
    0
  ),
  "spent",
],

      ],
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
          required: false, // IMPORTANT
        },
        {
          model: Expense,
          as: "expenses",
          attributes: [],
          required: false,
          where: {
            user_id,
            deleted_at: null,
            [Op.and]: [
              Sequelize.where(
                Sequelize.fn("MONTH", Sequelize.col("expenses.expense_date")),
                month
              ),
              Sequelize.where(
                Sequelize.fn("YEAR", Sequelize.col("expenses.expense_date")),
                year
              ),
            ],
          },
        },
      ],
      group: [
        "budgets.id",
        "budgets.category_id",
        "budgets.amount",
        "category.id",
        "category.name",
      ],
      subQuery: false,
    });
// const summary = await Budget.findAll({
//   where: budgetWhere,
//   attributes: [
//     "id",
//     "category_id",
//     "amount",
//     [
//       Sequelize.fn(
//         "IFNULL",
//         Sequelize.fn("SUM", Sequelize.col("expenses.amount")),
//         0
//       ),
//       "spent",
//     ],
//   ],
//   include: [
//     {
//       model: Category,
//       as: "category",
//       attributes: ["id", "name"],
//       required: !!categoryWhere, // 🔑 important
//       ...(categoryWhere && { where: categoryWhere }),
//     },
//     {
//       model: Expense,
//       as: "expenses",
//       attributes: [],
//       required: false,
//       where: {
//         user_id,
//         deleted_at: null,
//         [Op.and]: [
//           Sequelize.where(
//             Sequelize.fn("MONTH", Sequelize.col("expenses.expense_date")),
//             month
//           ),
//           Sequelize.where(
//             Sequelize.fn("YEAR", Sequelize.col("expenses.expense_date")),
//             year
//           ),
//         ],
//       },
//     },
//   ],
//   group: [
//     "budgets.id",
//     "budgets.category_id",
//     "budgets.amount",
//     "category.id",
//     "category.name",
//   ],
//   subQuery: false,
// });

    return res.status(200).json({
      success: true,
      summary,
      message: "Monthly budget summary fetched successfully",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};
