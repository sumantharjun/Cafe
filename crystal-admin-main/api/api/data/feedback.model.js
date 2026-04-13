var mongoose = require("mongoose");
var autoIncrement = require("mongoose-auto-increment");
var feedbackSchema = new mongoose.Schema({
    name: {
        type: String,
        required: false,
        lowercase: true,
    },
    attachment: {
        type: String,
        required: false,
    },
    email: {
        type: String,
        default: true,
    },
    mobile: {
        type: String,
        required: false,
    },
    uniqueId: {
        type: String,
        required: false,
    },
    city: {
        type: String,
        default: true,
    },
    feedback: {
        type: String,
        required: false,
    },
    ticketId:{
        type:String
     },
    booking_id: {
        type: String,
        default: null,
    },
    orderId:{
        type:String,
        required: false,
    },
    status:{
        type: String,
        enum:[
            'Open',
            'WIP',
            'Resolved',
            'Closed',
        ],
        default:'Open'
    },
    reason:{
        type: String,
        enum:[
            'Request',
            'Enquiries',
            'Feedback',
            'Payments',
            'Others',
        ],
        default:'Request'
    },
    created_at: {
        type: Date,
        required: false,
        default: Date.now,
    timezone: "Asia/Kolkata"
    },
});
feedbackSchema.plugin(autoIncrement.plugin, {
    model: "feedback",
    field: "ticketAutoId",
    startAt: 1, // Starting ticket number
    incrementBy: 1, // Increment by 1
  });

  // Pre-save middleware
  feedbackSchema.pre('save', function (next) {
    this.ticketId = `CTIC-${this.ticketAutoId.toString()}`;

    next(); // Call next() to proceed with the save operation
  });
mongoose.model("feedback", feedbackSchema);
