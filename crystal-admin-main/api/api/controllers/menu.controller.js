// imports
const mongoose = require("mongoose");
const Category = mongoose.model("categories");
const Product = mongoose.model("products");
const Menu= mongoose.model("menu");
const common = require("../../common");
//Function to add catgeory in the header on the website
module.exports.addCategoryInMenu = async (req, res) =>{
    let name= req.body.name;
    let parent= req.body.parent;
    let slug= req.body.slug;
  try{
  
    if(!name){
      return res.status(500).json({message:'Category name is mandatory'});
    }
    else if(name){
      const parent = await Category.findById(name);
      if (!name) {
        return res.status(404).json({ message: 'Category does not exist.' });
      }
    }
    if(parent){
      const parent = await Category.findById(parent);
      if (!parent) {
        return res.status(404).json({ message: 'Parent category not found.' });
      }
  
    }
    Menu.create({
        category_name:name,
        parent:parent,
        slug:slug,
        priority: +req.body.priority,
        category_code: req.body.category_code,
        ShowInHeader:true
    })
    res.status(200).json({
     message: "ok",
    data: "category added",
    code: 1,})
  }catch(err){
    res.status(503).json(err)
  }
  }

  module.exports.removeCategoryFromMenu = async (req, res ) =>{
  
        try {
          var categoryId = req.body.categoryId;
          var categoryName = req.body.categoryName;
          let DataFilter = {};
          if (categoryId) {
            DataFilter._id = categoryId;
          }
          if (categoryName) {
            DataFilter.category_name = categoryName;
          }
          let category = await Menu.findOne(DataFilter);
          if (!category) {
            return res.status(404).json({
              message: "No category found in db",
            });
          }
        //   categoryId = category._id;
        //   // console.log("::::: category ::::::::", category);
        //   let childCategories = await Category.find({ "ancestors._id": categoryId });
        //   // console.log("::::: category ::::::::", childCategories);
        //   if (childCategories.length > 0) {
        //     return res.status(400).json({
        //       message: "error",
        //       data: "This category contains sub-category. You need to delete it first.",
        //       code: 0,
        //     });
        //   }
        //   let products = await Product.find({ product_categories: categoryId });
        //   if (products.length > 0) {
        //     return res.status(400).json({
        //       message: "error",
        //       data: "This category contains products. You need to delete them first.",
        //       code: 0,
        //     });
        //   }
        //   console.log("::::: all okay ::::::::");
      
          let deleted = await Menu.deleteOne({ _id: categoryId });
          return res.status(200).json({
            message: "ok",
            data: "Removed Successfully.",
            code: 1,
          });
        } catch (err) {
          return res.status(500).json({
            message: "error",
            data: "Something went wrong.",
            error: err,
            code: 0,
          });
        }
      
  }