var mongoose = require('mongoose');
var moment = require("moment-timezone");
var common = require("../../common");

const cron = require("node-cron");
var OnOffDataBase = mongoose.model("email_sms_on_off");
var Admin = mongoose.model("admin");
var vendorDatabase = mongoose.model("vendors");
var Booking= mongoose.model("bookings")
var table = mongoose.model('ticket');
const { Readable } = require('stream');
const csv = require('csv-writer').createObjectCsvStringifier;
module.exports.RaiseTicket= async function (req, res){
    let orderId=req.body.order_id;
    let reason=req.body.reason;
    let remarks=req.body.remarks;
    let vendor_id=req.decoded.ID;
    var business_name = await vendorDatabase.findById(vendor_id,{business_name:1});
      if(!req.body.reason || !req.body.remarks){
        res.status(309).json({
            message:'One or more mandatory field(s) is missing'
      })
      }


        table.create({
        vendor_id:vendor_id,
        order_id:orderId,
        reason:reason,
        remarks:remarks,
        extraAmount:req.body.extraAmount ? req.body.extraAmount : 0
       },
       async function(err, data){
        if(err){
                res.status(400).json({
                    message:'Error is raising ticket',
                    data:err,
                    code:0,
                })
        }
        else{
          let notifs = await OnOffDataBase.findOne({}).lean();
          let vendor_ticket = notifs.vendor_ticket;
  
          const booking = await Booking.findOneAndUpdate(
            { "vendorData.order_id": data.order_id },
            { $push: { ticketIds: data.ticketId} },
            { new: true }
        );
        console.log('Booking with associated ticket XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX:', booking);
          let users = await Admin.find({ user_role: { $in: vendor_ticket.admin_roles } }, { username: 1, email: 1 }).lean();
  
          if (vendor_ticket.admin_email) {
            // for (var i = 0; i < users.length; i++) {
              var keys = {
                type: "admin",
                staticBy : 'byVendor',
                bookingId: data.order_id,
                TicketDetail: data.reason,
                TicketId: data.ticketId,
                template_name: "when a ticket is raised by a vendor",
                adminEmail: 'orders@seacatchindia.com',
                vendorFirm: business_name.business_name,
              };
              await common.dynamicEmail(keys);
  
            // }
          }
  

            res.status(200).json({
             message:'Record created successfully'
        })
       } 
        
       })
}

module.exports.GetAll=async function(req, res){
    var skip = req.body.skip || 0;
    var limit = req.body.limit || 5;
    var maxCount = 50;
  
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

  
    let DataFilter={};
    DataFilter["vendor_id"] = req.decoded.ID;
    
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
    

    if(req.body.reason){
        DataFilter["reason"] = req.body.reason
    }
    if(req.body.remarks){
        DataFilter["remarks"] = {$regex: req.body.remarks, $options:"i"}
    }
   

    // let records=await table.find(obj).sort({_id:-1}).skip(skip).limit(limit);
    // res.send(200).json({
    //     message:'Records found'
// })
       table
        .find(DataFilter)
        .count()
        .exec(function(err,count){
        table
            .find(DataFilter)
            .sort({_id:-1})
            .skip(skip)
            .limit(limit)
            .exec(function(err,data){
            if(err){
                res.status(500).json(err);
            }
            else{
                res.status(200).json({message:'Record(s) found' , data:data, count:count, code: 1});
            }
            })
            
        })
    
}

module.exports.GetAllByAdmin=async function(req, res){
  var skip = req.body.skip || 0;
  var limit = req.body.limit || 5;
  var maxCount = 50;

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


  let DataFilter={};
  if(req.body.vendor_id){
    DataFilter["vendor_id"] = req.body.vendor_id;
  }
  if(req.body.order_id){
    DataFilter["order_id"] = req.body.order_id;
  }
  if(req.body.dateFrom && !req.body.dateTo){
    let dateFrom = new Date(req.body.dateFrom);  
    DataFilter['created_at'] = {$gte:dateFrom};
  }
  else if(req.body.dateTo && !req.body.dateFrom){
    let dateTo = new Date(req.body.dateTo);
      DataFilter['created_at'] = {$lte :dateTo};
  }

  // else if (req.body.dateTo && req.body.dateFrom){
  //   let dateFrom = new Date(req.body.dateFrom);
  //   let dateTo = new Date(req.body.dateTo);
  //     DataFilter['created_at'] = {$gte:dateFrom,$lte :dateTo};
  // }
  else if (req.body.dateTo && req.body.dateFrom) {
    let dateFrom = new Date(req.body.dateFrom);
    let dateTo = new Date(req.body.dateTo);
  
    // Set the time portion of start date to the beginning of the day
    dateFrom.setHours(0, 0, 0, 0);
  
    // Set the time portion of end date to the last moment of the day
    dateTo.setHours(23, 59, 59, 999);
  
    DataFilter['created_at'] = { $gte: dateFrom, $lte: dateTo };
  }
  

  if(req.body.reason){
      DataFilter["reason"] = req.body.reason
  }


  if(req.body.status){
    DataFilter["status"] = req.body.status
}
  
  if(req.body.remarks){
      DataFilter["remarks"] = {$regex: req.body.remarks, $options:"i"}
  }
 

  // let records=await table.find(obj).sort({_id:-1}).skip(skip).limit(limit);
  // res.send(200).json({
  //     message:'Records found'
// })
     table
      .find(DataFilter)
      .count()
      .exec(function(err,count){
      table
          .find(DataFilter)
          .populate({
            path: 'vendor_id',
            select: 'business_name' // Specify the fields you want to populate
          })
          .sort({_id:-1})
          .skip(skip)
          .limit(limit)
          .exec(function(err,data){
          if(err){
              res.status(500).json(err);
          }
          else{
              res.status(200).json({message:'Record(s) found' , data:data, count:count, code: 1});
          }
          })
          
      })
  
}

module.exports.UpdateByAdmin = function (req, res) {
  var Id = req.body._id;
  if(!Id){
    return res.status(404).json({message:"id is mandatory"})
  }

    var updateData =  {
      status: req.body.status,
      response_remarks: req.body.response_remarks

    };
    table.findOneAndUpdate({ _id: Id }, { $set: updateData }, {new:true}).populate({path:'vendor_id', select:'email owner_name business_name'})
    .then(data=> {
   
        if(req.body.status.trim() == 'Check Now'){
          // var message = `Ticket Id: ${data.ticketId}, <br> Remarks: ${data.remarks}, <br> Flora India Response: <br> ${data.response_remarks} `
          var keys = {
            vendorName: common.toTitleCase(data.vendor_id.business_name),
            type: "vendor",
            template_name: "ticket status check now mail to vendor",
            vendorEmail: data.vendor_id.email,
            bookingId:data.order_id
  
          };
          common.dynamicEmail(keys);
        //   var params ={}
        //   params.to = data.vendor_id.email // receiver
        //   params.subject = `Response to your ticket: ${data.ticketId}`
        //   params.message = `This is in response to your ticket ${data.ticketId} <br> ${data.remarks} <br> Flora india Response: <br> ${data.response_remarks} `
        //   common.sendDynamicEmail(params);
        }
        res.status(200).json({ message: "ok", data: "", code: 1 });
        return;
 
    }).catch(err=>{
      res.status(500).json({ message: "", data: err, code: 0 });
    })
}

module.exports.DownloadTicketCsv = async function (req, res) {
  
  var skip = 0;
  var limit = Infinity;

  let DataFilter={};
  if(req.body.vendor_id){
    DataFilter["vendor_id"] = { $in: req.body.vendor_id } ;
  }
  if(req.body.order_id){
    DataFilter["order_id"] = req.body.order_id;
  }
  if(req.body.ticketId){
    DataFilter["ticketId"] = req.body.ticketId;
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
    // Set the time portion of start date to the beginning of the day
    dateFrom.setHours(0, 0, 0, 0);
  
    // Set the time portion of end date to the last moment of the day
    dateTo.setHours(23, 59, 59, 999);
      DataFilter['created_at'] = {$gte:dateFrom,$lte :dateTo};
  }
  

  if(req.body.reason){
      DataFilter["reason"] ={ $in: req.body.reason } 
  }


  if(req.body.status){
    DataFilter["status"] = req.body.status
}
  
  if(req.body.remarks){
      DataFilter["remarks"] = {$regex: req.body.remarks, $options:"i"}
  }
 

 
  const data=table
      .find(DataFilter)
      .count()
      .exec(function(err,count){
      table
          .find(DataFilter)
          .populate({
            path: 'vendor_id',
            select: 'business_name' // Specify the fields you want to populate
          })
          .sort({_id:-1})
          .skip(skip)
          .limit(limit)
          .exec(function(err,data){
          if(err){
              res.status(500).json(err);
          }
          else{
            var file_Name = 'tickets_sheet'
            var report = file_Name + ".csv";
          
            const csvStringifier = csv({
              header: [
                {
                  id: "created_at",
                  title: "Date",
                },
                {
                  id: "vendor_id",
                  title: "Vendor",
                },
                {
                  id: "ticketId",
                  title: "Ticket Id",
                },
                {
                  id: "order_id",
                  title: "Order Id",
                },
                {
                  id: "status",
                  title: "Status",
                },
                {
                  id: "reason",
                  title: "Reason",
                },
                {
                  id: "remarks",
                  title: "Comment",
                },
                {
                  id: "extraAmount",
                  title: "Extra Price",
                },
                
                {
                  id: "response_remarks",
                  title: "Response",
                },
                // {
                //   id: "status",
                //   title: "Status",
                // },
          
              ],
                
            });
              // res.status(200).json({message:'Record(s) found' , data:data, count:count, code: 1});
              var jsonData = [];
              for (var i = 0; i < data.length; i++) {
           
              jsonData.push({
                vendor_id: data[i]?.vendor_id.business_name,
                remarks: data[i].remarks,               
                order_id:data[i].order_id,
                reason: data[i].reason,
                response_remarks:data[i].response_remarks,
                status: data[i].status,
                created_at: new Date(data[i].created_at).toLocaleDateString(),
             ticketId:data[i].ticketId,
             extraAmount:`${data[i]?.extraAmount ? data[i]?.extraAmount : ''}`
              });
            }
            // console.log(jsonData);
              // Write the CSV data
              const csvData = `${csvStringifier.getHeaderString()}${csvStringifier.stringifyRecords(jsonData)}`;
                      res.setHeader('Content-Type', 'text/csv');
                      res.setHeader('Content-Disposition', `attachment; filename="ticket.csv"`);
                      const stream = Readable.from(csvData);
                      stream.pipe(res);
          
              // return res.json({data});
          }
          })
          
      })
   
        
 


       
};


var VendorTicket = cron.schedule(
  "*/59 * * * *",
  // "* * * * *",


  async () => {
    if (global.IS_APP_4 == true) {

    try {
      console.log("vendor ticket SLA breach mail");
      //$expr: { $lte: ["$AvailableQuantity", "$productThreshold"] },
      const now = new Date(); // Get the current date and time
      const twoHoursBefore = new Date(now);
      twoHoursBefore.setHours(now.getHours() - 1);

      const today = new Date();
      today.setHours(9, 0, 0, 0); // Set the time to 9:00 AM

      const todayEnd = new Date();
      todayEnd.setHours(18, 0, 0, 0); // Set the time to 6:00 PM

      const docs = await table.find({status:"Open",created_at:{$lte:twoHoursBefore, $gte:today}}).populate({path:'vendor_id',select:'business_name vendor_unique_id'})

      

      if ( docs.length>0 && todayEnd >= now) {
        var ticketData = ``;
        for(let j=0;j<docs.length;j++){
          ticketData += `${docs[j].vendor_id.business_name} (${docs[j].vendor_id.vendor_unique_id}) has put ticket for ${docs[j].order_id} with remarks ${docs[j].remarks}.`
        }
        let notifs = await OnOffDataBase.findOne({}).lean();
        let vendor_ticket = notifs.vendor_ticket;



        let users = await Admin.find({ user_role: { $in: vendor_ticket.admin_roles } }, { username: 1, email: 1 }).lean();

        if (vendor_ticket.admin_email) {
          // for (var i = 0; i < users.length; i++) {
            var keys = {
              ProductDetail: ticketData,
              type: "admin",
              template_name: "vendor ticket SLA breach",
              adminEmail:'orders@seacatchindia.com',
              adminName: 'Team',
            };
            await common.dynamicEmail(keys);

            // ThresholdLogger.info("admin name, email ", users[i].username, users[i].email, " mail run successfully");
            // var keys = {
            //   ProductDetail: ProductDetail,
            //   type: "admin",
            //   template_name: "products threshold mail to admin",
            //   adminEmail: 'ishwer.sharma@tech9logy.in',
            //   adminName: 'ishwer',
            // };
            // ThresholdLogger.info("admin name, email ", 'ishwer', 'ishwer.sharma@tech9logy.in', " mail run successfully");
           
            // await common.dynamicEmail(keys, ThresholdLogger);
          }
        }

        
      // }
    } catch (err) {
      errorLogger.error(err, "\n", "\n");
      console.log("catch error ::::: ", err);
    }
  }
  else {
    // Export an empty object or handle differently for other instances
    console.log('VendorTicket running on another port');
  }
  
  },
  {
    scheduled: false,
    timezone: "Asia/Kolkata",
  }
);
VendorTicket.start();