var mongoose = require('mongoose');

var Schema = new mongoose.Schema({
    user_id : {
        type : mongoose.Schema.Types.ObjectId,
        ref:'Users',
        required : false,
    }, 
    name:{
        type:String,
        required: false,
        default:null

    }, 
    occasion:{
        type:String,
        required: false,
        default:null

    }, 
    date:{
        type:String,
        required: false,
        default:null

    }, 
    summary:{
        type:String,
        required: false,
        default:null

    }, 
    status : {
        type:Boolean,
        default:true
    },
    mailSent : {
        type:Boolean,
        default:false
    },

    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
        timezone: "Asia/Kolkata",
    }
});
mongoose.model('reminder',Schema);
