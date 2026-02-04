const Category = require("../entities/Category");
const sequelize = require("../config/database");
const { Op,Sequelize } = require("sequelize");

exports.create=async(req,res)=>{
    try{
    const {name, description}=req.body;
    //console.log(req.user.id);
    const user_id= req.user?.id;

    if(!user_id){
       return res.status(400).json({message:"Unauthorized"});
    }
    if(!name || !description){
      return  res.status(400).json({message:"Name and description are required"});
       
    }
    const availableCategory= await Category.findOne({where:{name}});
    if(availableCategory){
        return res.status(400).json({success:false,message:"Category already exists"});
    }
    const categoryData = await Category.create({name,description,user_id});
   return res.status(201).json({
        success:true,
        data:categoryData,
        message:"Category created successfully"
    })
}
catch(err){
   return res.status(500).json({message:err.message});
    
}
};
exports.read=async(req,res)=>{
    try{
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const {search} =req.query;

    //where clause
     const where = { user_id };
     if (search) {
  where[Op.or] = [
    Sequelize.where(
      Sequelize.fn('LOWER', Sequelize.col('name')),
      { [Op.like]: `%${search.toLowerCase()}%` }
    ),
    Sequelize.where(
      Sequelize.fn('LOWER', Sequelize.col('description')),
      { [Op.like]: `%${search.toLowerCase()}%` }
    )
  ];
}

      const categoryData = await Category.findAll({where});
     return res.status(200).json({
        success:true,
        data:categoryData,
        message:"Category fetched successfully"
       })
    }
    catch(err){
       return res.status(500).json({message:err.message});
    }
};

exports.readList=async(req,res)=>{
    try{
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    console.log("user_id",user_id)

    const categoryData = await Category.findAll({where:{user_id},
    attributes:["id","name"]
    });
     return res.status(200).json({
        success:true,
        data:categoryData,
        message:"Category List fetched successfully"
       })
    }
    catch(err){
       return res.status(500).json({message:err.message});
    }
};
exports.readOne=async(req,res)=>{
    try{
   const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
      const categoryData = await Category.findOne({where:{user_id,id:req.params.id}});

      if(!categoryData){
        return res.status(404).json({message:"Category not found"});
      
      }
     return  res.status(200).json({
        success:true,
        data:categoryData,
        message:"Category fetched successfully"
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
      const categoryData= await Category.findOne({where:{id:req.params.id,user_id}});
      if(categoryData){
      await Category.update(req.body,{where:{id:req.params.id,user_id}});
      }
      else{
        return res.status(404).json({message:"Category not found"});
      }
      return res.status(200).json({
        success:true,
        message:"Category updated successfully"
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
      const categoryData= await Category.findOne({where:{id:req.params.id,user_id,deleted_at:null}});
      if(categoryData){
        const todayDate=new Date();
      await Category.update({deleted_at:todayDate},{where:{id:req.params.id,user_id}});
      }
      else{
        return res.status(404).json({message:"Category not found"});
      }
      return res.status(200).json({
        success:true,
        message:"Category deleted successfully"
      })
    }
    catch(err){
       return res.status(500).json({message:err.message});
    }
};
