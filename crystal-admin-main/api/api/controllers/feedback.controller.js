var mongoose = require("mongoose");
var table = mongoose.model("feedback");
var Admin = mongoose.model("admin");
var Roles = mongoose.model("role");
var multer = require("multer");
const common = require("../../common");
const OnOffDataBase = mongoose.model("email_sms_on_off");
const { Readable } = require('stream');
const csv = require('csv-writer').createObjectCsvStringifier;
const cron = require("node-cron");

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

module.exports.AddOne = (req, res) => {
  upload(req, res, async (err) => {
    try {
      let notifs = await OnOffDataBase.findOne({}).lean();
      let feedback_notifs = notifs?.feedback;
      // console.log("feedback::::::::::", notifs, feedback_notifs);

      var attachment = "";
      if (req.files) {
        for (var j = 0; j < req.files.length; j++) {
          if (req.files[j].fieldname === "attachment") {
            attachment = req.files[j].filename;
          }
        }
      }

      var booking_id = req.body.booking_id;
      if (booking_id != "null" && booking_id && booking_id.length > 0) {
        var bookingId = req.body.booking_id;
      } else {
        var bookingId = null;
      }
      if(!req.body.name || !req.body.email || !req.body.feedback){
        return res.status(400).json({message:'name, email and feedback are mandatory fields', error:'error'})
      }
      let count = await table.count()
      table.create(
        {
          uniqueId:`FIQ${1000 + count}`,
          name: req.body.name, 
          email: req.body.email,
          mobile: req.body.mobile,
          city: req.body.city,
          feedback: req.body.feedback,
          booking_id: bookingId,
          attachment: attachment,
          status:req.body.status,
          reason: req.body.reason,
          orderId: req.body.orderId
        },
        async function (err, data) {
          if (err) {
            res.status(400).json(err);
          } else { 
            if (+feedback_notifs?.user_email) {
              var keys = {
                userName : common.toTitleCase(req.body.name),                
                userMobile : req.body.mobile,
                feedback : common.toTitleCase(req.body.feedback),
                // userCity : common.toTitleCase(req.body.city),
                // bookingId: bookingId,
                // attachment:attachment,
                type:'user',
                template_name : 'feedback mail to user',
                userEmail : req.body.email,
              }
              common.dynamicEmail(keys);
            }
            // if (+feedback_notifs?.admin_email) {
            //   let users = await Admin.find(
            //     { user_role: { $in: feedback_notifs.admin_roles } },
            //     { username: 1, email: 1 }
            //   ).lean();

            //   users.forEach((user) => {
            //     var keys = {
            //       userName : common.toTitleCase(req.body.name),                
            //       userMobile : req.body.mobile,
            //       feedback : common.toTitleCase(req.body.feedback),
            //       // userCity : common.toTitleCase(req.body.city),
            //       bookingId: bookingId,
            //       attachment:attachment,
            //       type:'admin',
            //       template_name : 'feedback mail to admin',
            //       userEmail : req.body.email,
            //       adminEmail: user.email,
            //       adminName:user.username,                    
            //     }
            //     common.dynamicEmail(keys);
            //   });
            // }
            var keys = {
              userName : common.toTitleCase(req.body.name),                
              userMobile : req.body.mobile,
              feedback : common.toTitleCase(req.body.feedback),
              // userCity : common.toTitleCase(req.body.city),
              // bookingId: bookingId,
              // attachment:attachment,
              type:'admin',
              template_name : 'feedback mail to admin',
              userEmail : req.body.email,
              adminEmail: 'serve@seacatchindia.com',
              adminName:'seacatchindia Team',                    
            }
            common.dynamicEmail(keys);

            return res.status(200).json({
              message: "ok",
              data: "query submitted successfully",
              code: 1,
            });
          }
        }
      );
    } catch (err) {
      console.log("errrrrrr", err);
    }
  });
};

module.exports.GetAll = function (req, res) {
  console.log('123')
  var skip = 0;
  var limit = 0;
  var maxCount = 50;
  var name = null;
  var email = null;
  var mobile = null;
  if (req.body && req.body.skip) {
    skip = parseInt(req.body.skip);
  }

  if (req.body && req.body.limit) {
    limit = parseInt(req.body.limit, 10);
  }

  if (limit > maxCount) {
    res.status(400).json({
      message: "Count limit of " + maxCount + " exceeded",
    });
    return;
  }

  if (req.body.name) {
    var name = req.body.name;
  }
  if (req.body.email) {
    var email = req.body.email;
  }
  if (req.body.mobile) {
    var mobile = req.body.mobile;
  }
  if (req.body.city) {
    var city = req.body.city;
  }
  if (req.body.status) {
    var status = req.body.status;
  }

  if (req.body.reason) {
    var reason = req.body.reason;
  }

  if (req.body.orderId) {
    var orderId = req.body.orderId;
  }


  

  var DataFilter = {};
  if (name != null) {
    DataFilter["name"] = { $regex: name, $options: "i" };
  }
  if (email != null) {
    DataFilter["email"] = { $regex: email, $options: "i" };
  }
  if (mobile != null) {
    //DataFilter['mobile'] = mobile
    DataFilter["$where"] = `/^${mobile}.*/.test(this.mobile)`;
  }
  if (city != null) {
    DataFilter["city"] = { $regex: city, $options: "i" };
  }
  if (status != null) {
    DataFilter["status"] = status;
  }

  if (reason != null) {
    DataFilter["reason"] = reason;
  }
  if (req.body.uniqueId) {
    DataFilter["uniqueId"] = req.body.uniqueId;
  }
  if (req.body.orderId) {
    DataFilter["orderId"] = req.body.orderId;
  }
  if(req.body.dateFrom && !req.body.dateTo){
    let dateFrom = new Date(req.body.dateFrom);  
    DataFilter['created_at'] = {$gte:dateFrom};
  }
  else if(req.body.dateTo && !req.body.dateFrom){
    let dateTo = new Date(req.body.dateTo);
      DataFilter['created_at'] = {$lte :dateTo};
  }

  else if (req.body.dateTo && req.body.dateFrom){
    let dateFrom = new Date(req.body.dateFrom);
    let dateTo = new Date(req.body.dateTo);
      DataFilter['created_at'] = {$gte:dateFrom,$lte :dateTo};
  }
  
  table
    .find(DataFilter)
    .count()
    .exec(function (err, count) {
      table
        .find(DataFilter)
        // .populate("booking_id")
        .skip(skip)
        .limit(limit)
        .sort({ created_at: "desc" })
        .exec(function (err, data) {
          if (err) {
            res.status(500).json(err);
          } else {
            res.status(200).json({ message: "ok", data: data, count: count, code: 1 });
          }
        });
    });
};

module.exports.GetAllDownloadCSV = async function (req, res) {
  
  var skip = 0;
  var limit = Infinity;
  var name = null;
  var email = null;
  var mobile = null;
  if (req.body && req.body.skip) {
    skip = parseInt(req.body.skip);
  }

  if (req.body && req.body.limit) {
    limit = parseInt(req.body.limit, 10);
  }


  if (req.body.name) {
    var name = req.body.name;
  }
  if (req.body.email) {
    var email = req.body.email;
  }
  if (req.body.mobile) {
    var mobile = req.body.mobile;
  }
  if (req.body.city) {
    var city = req.body.city;
  }
  if (req.body.status) {
    var status = req.body.status;
  }

  if (req.body.reason) {
    var reason = req.body.reason;
  }

  if (req.body.orderId) {
    var orderId = req.body.orderId;
  }

  

  var DataFilter = {};
  if (name != null) {
    DataFilter["name"] = { $regex: name, $options: "i" };
  }
  if (email != null) {
    DataFilter["email"] = { $regex: email, $options: "i" };
  }
  if (mobile != null) {
    //DataFilter['mobile'] = mobile
    DataFilter["$where"] = `/^${mobile}.*/.test(this.mobile)`;
  }
  if (city != null) {
    DataFilter["city"] = { $regex: city, $options: "i" };
  }
  if (status != null) {
    DataFilter["status"] = status;
  }
  if (orderId != null) {
    DataFilter["orderId"] = orderId;
  }
  if (reason != null) {
    DataFilter["reason"] = reason;
  }
  if(req.body.dateFrom && !req.body.dateTo){
    let dateFrom = new Date(req.body.dateFrom);  
    DataFilter['created_at'] = {$gte:dateFrom};
  }
  else if(req.body.dateTo && !req.body.dateFrom){
    let dateTo = new Date(req.body.dateTo);
      DataFilter['created_at'] = {$lte :dateTo};
  }

  else if (req.body.dateTo && req.body.dateFrom){
    let dateFrom = new Date(req.body.dateFrom);
    let dateTo = new Date(req.body.dateTo);
      DataFilter['created_at'] = {$gte:dateFrom,$lte :dateTo};
  }
  
  const data = await table.find(DataFilter)
        // .populate("booking_id")
        .skip(skip)
        .limit(limit)
        .sort({ created_at: "desc" })

    var file_Name = 'queries_sheet'
    var report = file_Name + ".csv";
  
    const csvStringifier = csv({
      header: [
        {
          id: "created_at",
          title: "Date",
        },
        {
          id: "ID",
          title: "ID",
        },
        {
          id:"orderId",
          title:"Order Id"
        },
        {
          id: "name",
          title: "Name",
        },
        {
          id: "mobile",
          title: "Phone",
        },
        {
          id: "email",
          title: "Email",
        },
        {
          id: "reason",
          title: "Reason",
        },
        {
          id: "feedback",
          title: "Query",
        },
        {
          id: "status",
          title: "Status",
        },
  
      ],
        
    });
  
    var products;
        
    var jsonData = [];
    for (var i = 0; i < data.length; i++) {
 console.log("12 data", data[i] )
    jsonData.push({
      ID: data[i]?.uniqueId,
      orderId: data[i]?.orderId,
      name: data[i].name,
      email: data[i].email,
      mobile: data[i].mobile,
      reason: data[i].reason,
      feedback: data[i].feedback,
      status: data[i].status,
      created_at: new Date(data[i].created_at).toLocaleDateString(),
   
    });
  }
  // console.log(jsonData);
    // Write the CSV data
    const csvData = `${csvStringifier.getHeaderString()}${csvStringifier.stringifyRecords(jsonData)}`;
    // Set response headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${report}"`);
  
    // Stream the CSV content to the client
    const stream = Readable.from(csvData);
    stream.pipe(res);

    // return res.json({data});


       
};

module.exports.Update = function (req, res) {
  upload(req, res, function (err) {
    var Id = req.body._id;
    var attachment = "";
    if (req.files) {
      for (var j = 0; j < req.files.length; j++) {
        if (req.files[j].fieldname === "attachment") {
          attachment = req.files[j].filename;
        }
      }
    }
    table.findById(Id).exec(function (err, data) {
      if (err) {
        res.status(404).json({ message: "err", data: err, code: 0 });
        return;
      } else if (!data) {
        res.status(404).json({ message: "id not found in the database", data: "", code: 0 });
        return;
      }

      if (attachment) {
        attachment = attachment;
      } else {
        attachment = data.attachment;
      }

      // if (booking_id != "null" && booking_id && booking_id.length > 0) {
      //   var bookingId = req.body.booking_id;
      // } else {
      //   var bookingId = null;
      // }
      var name = data.name
      var email = data.email
      var reason = data.reason;
      var ticketId = data.ticketId
      var updateData = {
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        city: data.city,
        feedback: data.feedback,
        booking_id: data.booking_id,
        status:req.body.status,
        reason: data.reason,
      };
      table.update({ _id: Id }, { $set: updateData }, function (err, data) {
        if (err) {
          res.status(500).json({ message: "", data: err, code: 0 });
        } else {
          if(req.body.status == 'Resolved'){
            // var params = {}
            // params.to = email // receiver
            // params.subject = 'Ticket Resolved'
            // params.message = `Your ticket for: <br> ${feedback} <br>`
            // if(booking_id){
            //   params.message += `(for ${booking_id}) `
            // }
            // params.message += `has been resolved`

            // common.sendDynamicEmail(params);

            var keys = {
              userName: common.toTitleCase(name),
              TicketDetail: reason,
              type: "user",
              template_name: "ticket resolved mail to user",
              userEmail: email,
              TicketId: ticketId
    
            };
            common.dynamicEmail(keys);
          }
          res.status(200).json({ message: "ok", data: "", code: 1 });
          return;
        }
      });
    });
  });
};

module.exports.DeleteOne = function (req, res) {
  var Id = req.body._id;

  table.findByIdAndRemove(Id).exec(function (err, data) {
    if (err) {
      res.status(404).json({ message: "", data: err, code: 0 });
    } else {
      res.status(200).json({ message: "ok", data: "", code: 1 });
      return;
    }
  });
};

//Customer Query SLA Breach Email Cron commented
// var CustomerFeedback = cron.schedule(
//   "*/59 * * * *",
 


//   async () => {
//     if (global.IS_APP_4 == true) {

//     try {
//       console.log("customer feedback SLA breach mail");

//       const now = new Date(); 
//       const oneHourBefore = new Date(now);
//       oneHourBefore.setHours(now.getHours() - 1); 

//       const docs = await table.find({
//         status: "Open",
//         created_at: { $lte: oneHourBefore }
//       });


//       if ( docs.length>0 ) {
//         var ticketData = ``;
//         for(let j=0;j<docs.length;j++){
//           ticketData += `${docs[j].name} has sent a feedback with query Id ${docs[j].ticketId} for ${docs[j].orderId} with remarks - ${docs[j].feedback}.<br><br>`
//         }



//             var keys = {
//               ProductDetail: ticketData,
//               type: "admin",
//               template_name: "customer feedback SLA breach",
//               adminEmail:'orders@seacatchindia.com',
           
//               adminName: 'Team',
//             };
//             await common.dynamicEmail(keys);



//         }


     
//     } catch (err) {
//       errorLogger.error(err, "\n", "\n");
//       console.log("catch error ::::: ", err);
//     }
//   }
//   else {
 
//     console.log('CustomerFeedback running on another port');
//   }

//   },
//   {
//     scheduled: false,
//     timezone: "Asia/Kolkata",
//   }
// );
// CustomerFeedback.start();
