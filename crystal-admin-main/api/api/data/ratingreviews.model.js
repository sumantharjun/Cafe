var mongoose = require("mongoose");

var Schema = mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    require: true,
  },
  userName:{
    type:String,
    default:null
  },
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "products",
    require: true,
  },
  rating:{
    type:Number,
    default:0
  },
  review:{
    type:String,
    default:null
  },
  image:{
    type:String,
    default:null
  },
  summary:{
    type:String,
    default:null
  },
  verified:{
    type:Boolean,
    default:false
  },
  created_at: {
    type: Date,
    required: false,
    default: Date.now,
  },
});

module.exports = mongoose.model("ratingreviews", Schema);
