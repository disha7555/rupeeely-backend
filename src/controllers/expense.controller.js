// const Category = require("../entities/Category");
// const Expense = require("../entities/Expense");
const { Category, Expense } = require('../entities');

const sequelize = require("../config/database");
const { Op,Sequelize } = require("sequelize");
//const { includes } = require("zod");
const dayjs = require('dayjs');

exports.create=async(req,res)=>{
    try{
    const {amount, description,expense_date,category_id}=req.body;
   // console.log(req.user.id);
    const user_id= req.user?.id;

    if(!user_id){
       return res.status(400).json({message:"Unauthorized"});
    }
    if(!category_id){
        return res.status(400).json({message:"Category is required"});
        
    }

    let categoryData = await Category.findOne({where:{id:category_id,user_id}});
    if(!categoryData){
        return res.status(400).json({message:"Category not found"});
    }
    if(!amount){
      return  res.status(400).json({message:"Amount is required"});
       
    }
    if(!expense_date){
        return  res.status(400).json({message:"Expense date is required"});
        
    }
    const expenseData = await Expense.create({amount,description,category_id,user_id,expense_date});
   return res.status(201).json({
        success:true,
        data:expenseData,
        message:"Expense added successfully"
    })
}
catch(err){
   return res.status(500).json({message:err.message});
    
}
};
// exports.read=async(req,res)=>{
//     try{
//     const user_id = req.user?.id;

//     if (!user_id) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }
//       const { search, startDate, endDate } = req.query;
//           /* WHERE for Expense */
//     const expenseWhere = { user_id };

//     if (startDate && endDate) {
//       expenseWhere.expense_date = {
//         [Op.between]: [startDate, endDate]
//       };
//     }

//       /* SEARCH FILTER */
//     if (search) {
//       expenseWhere[Op.or] = [
//         Sequelize.where(
//           Sequelize.cast(Sequelize.col("amount"), "varchar"),
//           { [Op.like]: `%${search}%` }
//         ),
//         {
//           description: {
//             [Op.like]: `%${search}%`
//           }
//         }
//       ];
//     }

    

//      /* MAIN QUERY */
//     const expenses = await Expense.findAll({
//       where: expenseWhere,
//       include: [
//         {
//           model: Category,
//           as: "category",
//           attributes: ["id", "name"],
//           where: search
//             ? {
//                 name: { [Op.like]: `%${search}%` }
//               }
//             : undefined,
//           required: !!search
//         }
//       ],
//       order: [["expense_date", "DESC"]]
//     });

//      /* PAGE TOTAL (filtered data) */
//     const pageTotal = expenses.reduce(
//       (sum, e) => sum + Number(e.amount),
//       0
//     );
    
//     /* GRAND TOTAL (all user expenses) */
//     const grandTotal = await Expense.sum("amount", {
//       where: { user_id }
//     });
//     return res.status(200).json({
//       success: true,
//       data: expenses,
//       totals: {
//         page_total: pageTotal,
//         grand_total: grandTotal || 0
//       },
//       message: "Expenses fetched successfully"
//     });
// }
//     catch(err){
//        return res.status(500).json({message:err.message});
//     }
// };
exports.read = async (req, res) => {
  try {
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { search, startDate, endDate } = req.query;

  
    //    BASE WHERE (user + date only)
    //    Used for totals
   
    const baseWhere = { user_id };

    // if (startDate && endDate) {
    //   baseWhere.expense_date = {
    //     [Op.between]: [startDate, endDate]
    //   };
    // }
const start = dayjs(startDate).startOf("day").toDate();
const end = dayjs(endDate).endOf("day").toDate();

if (startDate && endDate) {
  baseWhere.expense_date = {
    [Op.between]: [start, end]
  };
}

   
    //    LIST WHERE (user + date + search)
    //    Used only for listing data
    const listWhere = { ...baseWhere };

   if (search) {
  listWhere[Op.or] = [
    Sequelize.where(
      Sequelize.cast(Sequelize.col("expenses.amount"), "char"),
      { [Op.like]: `%${search}%` }
    ),
    Sequelize.where(
      Sequelize.fn("LOWER", Sequelize.col("expenses.description")),
      { [Op.like]: `%${search.toLowerCase()}%` }
    ),
    Sequelize.where(
  Sequelize.fn("LOWER", Sequelize.col("category.name")),
  { [Op.like]: `%${search.toLowerCase()}%` }
)

  ];
}



    const expenses = await Expense.findAll({
      where: listWhere,
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        //   where: search
        //     ? { name: { [Op.like]: `%${search}%` } }
        //     : undefined,
        //   required: !!search
        }
      ],
      order: [["expense_date", "DESC"]]
    });

   
    //   FILTERED TOTAL (DATE ONLY)
 
    let filteredTotal = null;

    if (startDate && endDate) {
      filteredTotal = await Expense.sum("amount", {
        where: baseWhere
      });
    }

  
     //  GRAND TOTAL (ALL EXPENSES)
    
    const grandTotal = await Expense.sum("amount", {
      where: { user_id }
    });
   
    return res.status(200).json({
      success: true,
      data: expenses,
      totals: {
        filtered_total: filteredTotal,
        grand_total: grandTotal || 0
      },
      message: "Expenses fetched successfully"
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
exports.readOne=async(req,res)=>{
    try{
   const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
      const expenseData = await Expense.findOne({
        where:{user_id,id:req.params.id},
          include: [
    {
      model: Category,
      as: "category",
      attributes: ["id", "name"]
    }
  ]
});

      if(!expenseData){
        return res.status(404).json({message:"Expense data not found"});
      
      }
     return  res.status(200).json({
        success:true,
        data:expenseData,
        message:"Expense data fetched successfully"
       })
    }
    catch(err){
       return res.status(500).json({message:err.message});
    }
};

exports.update=async(req,res)=>{
    try{
        const user_id = req.user?.id;
        if(!user_id){
           return res.status(400).json({message:"Unauthorized"});
           
        }
      const expenseData= await Expense.findOne({where:{id:req.params.id,user_id}});
      if(expenseData){
      await Expense.update(req.body,{where:{id:req.params.id,user_id}});
      }
      else{
        return res.status(404).json({message:"Expense data not found"});
      }
      return res.status(200).json({
        success:true,
        message:"Expense data updated successfully"
      })
    }
    catch(err){
       return res.status(500).json({message:err.message});
    }
}

exports.deleteOne=async(req,res)=>{
    try{
        const user_id = req.user?.id;
        if(!user_id){
           return res.status(400).json({message:"Unauthorized"});
           
        }
      const expenseData= await Expense.findOne({where:{id:req.params.id,user_id,deleted_at:null}});
      if(expenseData){
        const todayDate=new Date();
      await Expense.update({deleted_at:todayDate},{where:{id:req.params.id,user_id}});
      }
      else{
        return res.status(404).json({message:"Expense data not found"});
      }
      return res.status(200).json({
        success:true,
        message:"Expense data deleted successfully"
      })
    }
    catch(err){
       return res.status(500).json({message:err.message});
    }
};
