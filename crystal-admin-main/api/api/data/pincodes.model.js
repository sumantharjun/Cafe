var mongoose = require('mongoose');
var pincodesSchema = new mongoose.Schema({
    pincode : {
        type : Number,
        required : true,
    },
    status : {
        type:String,
        default:true
    },
    city : {
        type:String,
        default:null
    },
    state : {
        type:String,
        default:null
    },
    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
    timezone: "Asia/Kolkata"
    }
});
mongoose.model('pincodeses',pincodesSchema);
