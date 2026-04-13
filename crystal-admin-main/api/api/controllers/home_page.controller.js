var mongoose = require("mongoose");
var table = mongoose.model("home_page");
var multer = require("multer");
const fs = require("fs");
const path = require("path");



var common = require("../../common");

var fileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/upload/");
  },
  filename: function (req, file, cb) {
    var ext = file.mimetype.split("/");
    cb(null, uniqueId(10) + "" + Date.now() + "." + ext[1]);
  },
});
var upload = multer({
  storage: fileStorage,
}).any();

function uniqueId(length) {
  var result = "";
  var characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  var charactersLength = characters.length;
  for (var i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

function getImageName(files, image) {
  for (var j = 0; j < files.length; j++) {
    if (files[j].originalname == image) {
      return files[j].filename;
    }
  }
}


module.exports.GetAll = async function (req, res) {

  const data = await table.find({}).populate({path:'products',select:'product_name'}).sort({priority:1});
  const newData = JSON.parse(JSON.stringify(data));
  for(let i of newData){
    for(let j=0;j<i.products.length;j++){
      i.products[j].label = i.products[j].product_name
      i.products[j].value = i.products[j]._id
      }
  }
            
  res.status(200).json({ message: "ok", data: newData, code: 1 });
          
      }
module.exports.GetAllFrontEnd = async function (req, res) {

  const data = await table.find({status:true}).populate('products').sort({priority:1});

            
  res.status(200).json({ message: "ok", data: data, code: 1 });
          
            }

module.exports.update = async function (req, res) {
  // upload(req, res, async function (err) {
  //       var images = {}
  //       for (var j = 0; j < req.files.length; j++) {
  //         if (req.files[j].fieldname.includes("image")) {
  //           images[req.files[j].fieldname]=req.files[j].filename ;
  //         }
  //       }
        var data = req.body
        var updateDataArray = []
        var updatedData;
        await table.deleteMany({$or:[{status:true},{status:false}]});
        for(i=0; i<data.length;i++)
        {
            updatedData = {
            admin_id: req.decoded.ID,
            section_name: data[i].section_name,
            section_type:data[i].section_type,
            priority:data[i].priority,
            content:data[i].content,
            // products:JSON.parse(data[i].products),
            // products:data[i].products,
            products:data[i].products?.length > 0 ? data[i].products.map((cur)=>cur.value) : [],
            heading:data[i].heading,
            view_all_url:data[i].view_all_url,
            // background_img: images.length>0 ? images["image"+i] : data[i].background_img
            background_img: data[i].background_img,
            status: data[i].status,
          }
          updateDataArray.push(updatedData)

        }

        await table.insertMany(updateDataArray)

  
      return res.status(200).json({
        message: "ok",
        data: "updated successfully",
        code: 1,
        allErrors: [],
        status: "ok",
    })
  
  
    // }).catch((err) => {
    //   return res.status(500).json({
    //     status: "error",
    //     data: err
    //   });
  
    // })



}

module.exports.getAllImages = async function (req, res) {
  const imageDirectory = "./public/upload/";
  fs.readdir(imageDirectory, (err, files) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
    const imageFiles = files
      .filter(file => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
      .map(file => ({
        name: file,
        path: path.join(imageDirectory, file),
        stats: fs.statSync(path.join(imageDirectory, file)),
      }))
      .sort((a, b) => b.stats.mtimeMs - a.stats.mtimeMs);

    const latestImages = imageFiles.map(file => file.name);

    return res.json({ images: latestImages });
  });
};

module.exports.uploadImages = async function (req, res) {
  upload(req, res, async function (err) {
    if(err){
      return res.status(500).json({msg:'upload failed'})
    }
        var images = []
        for (var j = 0; j < req.files.length; j++) {
          if (req.files[j].fieldname.includes("image")) {
            images.push(req.files[j].filename) ;
          }
        }
        return res.status(200).json({
          message: "ok",
          data: images[0],
          code: 1,
          allErrors: [],
          status: "ok",
        })
  })
}