var mongoose = require('mongoose');
var autoIncrement = require("mongoose-auto-increment");


var ticketSchema= new mongoose.Schema({
   vendor_id:{
             type:mongoose.Schema.Types.ObjectId,
             ref:'vendors'
    },
    order_id:{
        type:String
        
    },
    reason:{
        type:String
    },
    extraAmount:{
        type:Number
    },
    remarks:{
       type:String
    },
    response_remarks:{
        type:String
     },
    ticketId:{
        type:String
     },
    status:{
        type:String,
        "default":"Open"
    },
    created_at : {
        type : Date,
        "default" : Date.now,
    timezone: "Asia/Kolkata"
    }
});
ticketSchema.plugin(autoIncrement.plugin, {
    model: "ticket",
    field: "ticketAutoId",
    startAt: 1, // Starting ticket number
    incrementBy: 1, // Increment by 1
  });

  // Pre-save middleware
  ticketSchema.pre('save', function (next) {
    this.ticketId = `TIC-${this.ticketAutoId.toString()}`;
    console.log(this.ticketId);

    next(); // Call next() to proceed with the save operation
  });

mongoose.model('ticket', ticketSchema);