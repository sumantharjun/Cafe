var mongoose = require('mongoose');

var Schema = new mongoose.Schema({
    admin_id : {
        type : mongoose.Schema.Types.ObjectId,
        ref:'admin',
        required : false,
    }, 
    section_name:{
        type:String,
        required: false,
        default:null

    }, 
    section_type:{
        type:String,
        required: false,
        default:null

    }, 
    priority:{
        type:Number,
        required: false,
        default:null

    }, 
    content:{
        type:String,
        required: false,
        default:null

    }, 
    products:[
        {
        type : mongoose.Schema.Types.ObjectId,
        ref:'products',
        required : false, 
        }
    ],
    heading:{
        type:String,
        required: false,
        default:null

    }, 
    view_all_url:{
        type:String,
        required: false,
        default:null

    }, 
    background_img:{
        type:String,
        required: false,
        default:null

    }, 


    status : {
        type:Boolean,
        default:true
    },
    created_at : {
        type : Date,
        required : false,
        "default" : Date.now,
        timezone: "Asia/Kolkata",
    }
});
mongoose.model('home_page',Schema);
