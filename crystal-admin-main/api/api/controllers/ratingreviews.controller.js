var mongoose = require("mongoose");
var table = mongoose.model("ratingreviews");
var User = mongoose.model("Users");
var bookingDataBase = mongoose.model("bookings");
var multer = require("multer");
var common = require("../../common.js");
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

module.exports.AddOne = async function (req, res) {
  upload(req, res, async function (err) {
    let { product_id, rating } = req.body;
    
    if (product_id == "" || !product_id || product_id == undefined || product_id == null) {
      common.formValidate("product_id", res);
      return false;
    }
    if (rating == "" || !rating || rating == undefined || rating == null) {
      common.formValidate("rating", res);
      return false;
    }

    var error = "";
    let Filter = { user_id: req.decoded.ID,  product_id: req.body.product_id };
    let GetFilter = await table.find(Filter).lean();
    let Purchased = await bookingDataBase.findOne({ "bookingdetail.product_id": product_id, payment:{$ne:'Failed'}, user_id: req.decoded.ID }).lean();
    if (GetFilter.length > 0) {
      error = "You have already reviewed this product";
    }
    if (!Purchased) {
      error = "As you have not purchased this product so you can't review it";
    }
    var errorArray = Object.keys(error).length;
    if (error) {
      return res.status(400).json({
        message: "error",
        data: error,
        code: 0,
      });
    } else {
      var image = "";
      if (req.files) {
        for (var j = 0; j < req.files.length; j++) {
          if (req.files[j].fieldname === "image") {
            image = req.files[j].filename;
          }
        }
      }

      const user = await User.findById(req.decoded.ID)

      table.create(
        {
          user_id: req.decoded.ID,
          product_id: req.body.product_id,
          userName: user.name,
          rating: req.body.rating,
          review: req.body.review,
          summary: req.body.summary,
          image: image,
        },
        function (err, data) {
          if (err) {
            res.status(400).json({ message: "error", data: "Somthing went wrong", code: 0 });
          } else {
            res.status(200).json({ message: "ok", data: data, code: 1 });
          }
        }
      );
    }
  });
};

module.exports.GetAll = function (req, res) {
  var skip = 0;
  var limit = 5;
  var maxCount = 50;
  var DataFilter = {}
  if (req.body && req.body.skip) {
    skip = parseInt(req.body.skip);
  }

  if (req.body && req.body.limit) {
    limit = parseInt(req.body.limit, 10);
  }

  if (req.body && req.body.product_id){
    DataFilter['product_id'] = req.body.product_id
  }

  if (req.body.verified == true || req.body.verified == false ){
    DataFilter['verified'] = req.body.verified
  }

  if (limit > maxCount) {
    res.status(400).json({
      message: "Count limit of " + maxCount + " exceeded",
    });
    return;
  }

  table
    .find(DataFilter)
    .count()
    .exec(function (err, count) {
      table
        .find(DataFilter)
        .skip(skip)

        .limit(limit)
        .sort({ created_at: "desc" }).populate({path:'product_id', select:'product_name'})
        .exec(function (err, data) {
          if (err) {
            res.status(500).json(err);
          } else {
            res.status(200).json({ message: "ok", data: data, count: count, code: 1 });
          }
        });
    });
};

module.exports.Update = async function (req, res) {
  var updateData = {}
  var id = req.body.id
  if(!id){
    return res.status(400).json({msg:'pls enter review id'})
  }
  if(req.body.user_id){
    updateData.user_id = req.body.user_id
  }
  if(req.body.userName){
    updateData.userName = req.body.userName
  }


  if(req.body.product_id){
    updateData.product_id = req.body.product_id
  }

  if(req.body.rating){
    updateData.rating = req.body.rating
  }

  if(req.body.review){
    updateData.review = req.body.review
  }


  if(req.body.summary){
    updateData.summary = req.body.summary
  }

  if(req.body.verified == true || req.body.verified == false){
    updateData.verified = req.body.verified
  }
  await table.findByIdAndUpdate(id,updateData);
  return res.status(200).json({msg: 'review updated',code:1})

}