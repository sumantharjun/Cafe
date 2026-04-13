var mongoose = require("mongoose");
var moment = require("moment");
var multer = require("multer");
var vendorDataJson = require("../../jsons/vendorData.json");
var vendorDataJsonV2 = require("../../jsons/vendorDataV2.json");
var Admin = mongoose.model("admin");

const { Readable } = require('stream');
const csv = require('csv-writer').createObjectCsvStringifier;
const cheerio = require('cheerio');

var table = mongoose.model("vendors");
var bookingDataBase = mongoose.model("bookings");

var common = require("../../common");

let jwt = require("jsonwebtoken");
var nodemailer = require("nodemailer");

const readXlsxFile = require('read-excel-file/node');
// const readXlsxFile = require('read-excel-file');
const storageForExcel = multer.memoryStorage(); // Store the file in memory
const uploadExcel = multer({ storageForExcel });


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

module.exports.VendorDashboard = async function (req, res) {
  const vendor_id =  mongoose.Types.ObjectId(req.decoded.ID);
  
  let today = moment.utc(new Date());

  let todayMonth = today.format("MM");
  let todayYear = today.format("YYYY");
  let monthStart = `${todayYear}-${todayMonth}-01`;
  monthStart = new Date( monthStart + "T00:00:00.000+00:00");
  const daysInMonth = moment.utc([todayYear, todayMonth-1]).daysInMonth();
  let monthEnd = `${todayYear}-${todayMonth}-${daysInMonth}`;
  monthEnd = new Date( monthEnd + "T00:00:00.000+00:00");

  todayDate = today.format("YYYY-MM-DD");
  todayDate = new Date(`${todayDate}` + "T00:00:00.000+00:00");

  let tomorrowDate = today.clone().add(1, 'days'); 
  tomorrowDate = tomorrowDate.format("YYYY-MM-DD");
  tomorrowDate = new Date(`${tomorrowDate}` + "T00:00:00.000+00:00");
 
  let bookingNumbers = await bookingDataBase.aggregate([
    {
      $match: {
        "vendorData.vendor_id": vendor_id,
      },
    },
    {
      $facet: {
        totalCount: [
          {
            $count: "count",
          },
        ],
        standardDeliveryCount: [
          {
            $match: {
              "deliverySlot": "standardDelivery",
            },
          },
          {
            $count: "count",
          },
        ],
        fixedTimeDeliveryCount: [
          {
            $match: {
              "deliverySlot": "fixedTimeDelivery",
            },
          },
          {
            $count: "count",
          },
        ],
        midNightDeliveryCount: [
          {
            $match: {
              "deliverySlot": "midNightDelivery",
            },
          },
          {
            $count: "count",
          },
        ],
        todayTotalCount: [
          {
            $match: {
              "DeliveryDate": todayDate,
            },
          },
          {
            $count: "count",
          },
        ],
        todayStandardDeliveryCount: [
          {
            $match: {
              "deliverySlot": "standardDelivery",
              "DeliveryDate": todayDate,

            },
          },
          {
            $count: "count",
          },
        ],
        todayFixedTimeDeliveryCount: [
          {
            $match: {
              "deliverySlot": "fixedTimeDelivery",
              "DeliveryDate": todayDate,

            },
          },
          {
            $count: "count",
          },
        ],
        todayMidNightDeliveryCount: [
          {
            $match: {
              "deliverySlot": "midNightDelivery",
              "DeliveryDate": todayDate,

            },
          },
          {
            $count: "count",
          },
        ],
        tomorrowTotalCount: [
          {
            $match: {
              "DeliveryDate": tomorrowDate,
            },
          },
          {
            $count: "count",
          },
        ],
        tomorrowStandardDeliveryCount: [
          {
            $match: {
              "deliverySlot": "standardDelivery",
              "DeliveryDate": tomorrowDate,

            },
          },
          {
            $count: "count",
          },
        ],
        tomorrowFixedTimeDeliveryCount: [
          {
            $match: {
              "deliverySlot": "fixedTimeDelivery",
              "DeliveryDate": tomorrowDate,

            },
          },
          {
            $count: "count",
          },
        ],
        tomorrowMidNightDeliveryCount: [
          {
            $match: {
              "deliverySlot": "midNightDelivery",
              "DeliveryDate": tomorrowDate,

            },
          },
          {
            $count: "count",
          },
        ],
        monthTotalCount: [
          {
            $match: {
              "DeliveryDate": {$gte: monthStart, $lte:monthEnd},
            },
          },
          {
            $count: "count",
          },
        ],
        monthStandardDeliveryCount: [
          {
            $match: {
              "deliverySlot": "standardDelivery",
              "DeliveryDate": {$gte: monthStart, $lte:monthEnd},

            },
          },
          {
            $count: "count",
          },
        ],
        monthFixedTimeDeliveryCount: [
          {
            $match: {
              "deliverySlot": "fixedTimeDelivery",
              "DeliveryDate": {$gte: monthStart, $lte:monthEnd},

            },
          },
          {
            $count: "count",
          },
        ],
        monthMidNightDeliveryCount: [
          {
            $match: {
              "deliverySlot": "midNightDelivery",
              "DeliveryDate": {$gte: monthStart, $lte:monthEnd},

            },
          },
          {
            $count: "count",
          },
        ],
      },
    },
    {
      $project: {
        standardDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$standardDeliveryCount.count", 0] }, 0] },
        fixedTimeDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$fixedTimeDeliveryCount.count", 0] }, 0] },
        midNightDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$midNightDeliveryCount.count", 0] }, 0] },
        totalCount: { $ifNull: [{ $arrayElemAt: ["$totalCount.count", 0] }, 0] },

        todayStandardDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$todayStandardDeliveryCount.count", 0] }, 0] },
        todayFixedTimeDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$todayFixedTimeDeliveryCount.count", 0] }, 0] },
        todayMidNightDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$todayMidNightDeliveryCount.count", 0] }, 0] },
        todayTotalCount: { $ifNull: [{ $arrayElemAt: ["$todayTotalCount.count", 0] }, 0] },
        
        tomorrowStandardDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$tomorrowStandardDeliveryCount.count", 0] }, 0] },
        tomorrowFixedTimeDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$tomorrowFixedTimeDeliveryCount.count", 0] }, 0] },
        tomorrowMidNightDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$tomorrowMidNightDeliveryCount.count", 0] }, 0] },
        tomorrowTotalCount: { $ifNull: [{ $arrayElemAt: ["$tomorrowTotalCount.count", 0] }, 0] },

        monthStandardDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$monthStandardDeliveryCount.count", 0] }, 0] },
        monthFixedTimeDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$monthFixedTimeDeliveryCount.count", 0] }, 0] },
        monthMidNightDeliveryCount: { $ifNull: [{ $arrayElemAt: ["$monthMidNightDeliveryCount.count", 0] }, 0] },
        monthTotalCount: { $ifNull: [{ $arrayElemAt: ["$monthTotalCount.count", 0] }, 0] },

      },
    },
  ]);

  return res.status(200).json({data:bookingNumbers});



}

module.exports.VendorDashboardPerformance = async function (req, res) {
  const vendor_id =  mongoose.Types.ObjectId(req.decoded.ID);
  let DataFilter = {};
  DataFilter['vendorData.vendor_id'] = vendor_id;

  
  // if(req.body.dateFrom && !req.body.dateTo){
  //   let dateFrom = moment.utc(new Date(req.body.dateFrom));
  //   dateFrom = dateFrom.format("YYYY-MM-DD");
  //   dateFrom = new Date(`${dateFrom}` + "T00:00:00.000+00:00");
  
  //   DataFilter['DeliveryDate'] = {$gte:dateFrom};
  // }
  // else if(req.body.dateTo && !req.body.dateFrom){
  //   let dateTo = moment.utc(new Date(req.body.dateTo));
  //   dateTo = dateTo.format("YYYY-MM-DD");
  //   dateTo = new Date(`${dateTo}` + "T00:00:00.000+00:00");
  //     DataFilter['DeliveryDate'] = {$lte :dateTo};
  // }

  // else if (req.body.dateTo && req.body.dateFrom){
  //   //date format should be 2023-08-27
  //   let dateFrom = moment.utc(new Date(req.body.dateFrom));
  //   dateFrom = dateFrom.format("YYYY-MM-DD");
  //   dateFrom = new Date(`${dateFrom}` + "T00:00:00.000+00:00");


  //   let dateTo = moment.utc(new Date(req.body.dateTo));
  //   dateTo = dateTo.format("YYYY-MM-DD");
  //   dateTo = new Date(`${dateTo}` + "T00:00:00.000+00:00");
  // }
  if(req.body.dateFrom && !req.body.dateTo){
    let dateFrom = new Date(req.body.dateFrom);  
    DataFilter['DeliveryDate'] = {$gte:dateFrom};
  }
  else if(req.body.dateTo && !req.body.dateFrom){
    let dateTo = new Date(req.body.dateTo);
      DataFilter['DeliveryDate'] = {$lte :dateTo};
  }

  else if (req.body.dateTo && req.body.dateFrom){
    let dateFrom = new Date(req.body.dateFrom);
    let dateTo = new Date(req.body.dateTo);
      DataFilter['DeliveryDate'] = {$gte:dateFrom,$lte :dateTo};
  }


  
      let acknowldege = {count:0,sum:0};
    let unAcknowldeged = {count:0,sum:0}
    let onHold = {count:0,sum:0}
    let Delivered = {count:0,sum:0}
    let outForDelivery = {count:0,sum:0}
    let total = {count:0,sum:0}

    // let bookingNumbers = await bookingDataBase.find(DataFilter,{vendorData:1,_id:0});

    // var vendorData;
    // for(let i=0;i<bookingNumbers.length;i++){
    //   vendorData = bookingNumbers[i].vendorData
    //   for(let j=0; j<vendorData.length;j++){
    //     if(vendorData[j].vendor_id == req.decoded.ID ){
    //       // console.log(vendorData[j].status,'#########',vendorData[j] );
    //       total.count++
    //       total.sum += vendorData[j].vendor_total_order_value
    //       if (vendorData[j].status == "Acknowledged"){
    //         acknowldege.count++
    //         acknowldege.sum += vendorData[j].vendor_total_order_value
    //         }
    //       else if (vendorData[j].status == "Unacknowledged"){
    //         unAcknowldeged.count++
    //         unAcknowldeged.sum += vendorData[j].vendor_total_order_value
    //         }
    //       else if (vendorData[j].status == "On Hold"){
    //         onHold.count++
    //         onHold.sum += vendorData[j].vendor_total_order_value
    //         }
    //       else if (vendorData[j].status == "Out For Delivery"){
    //         outForDelivery.count++
    //         outForDelivery.sum += vendorData[j].vendor_total_order_value
    //         }
    //       else if (vendorData[j].status == "Delivered"){
    //         Delivered.count++
    //         Delivered.sum += vendorData[j].vendor_total_order_value
    //         }
    //   }
    //   }

    // }
 
  
   


let bookingNumber = await bookingDataBase.aggregate([
  {
    $match: {
      "vendorData.vendor_id": vendor_id,
      ...DataFilter
    },
  },
  {
    $unwind: "$vendorData"
  },
  {
    $match: {
      "vendorData.vendor_id": vendor_id,
      ...DataFilter
    },
  },
  {
    $group: {
      _id: "$vendorData.status",
      count: { $sum: 1 },
      sum: { $sum: "$vendorData.vendor_total_order_value" }
    }
  },
  {
    $group: {
      _id: null,
      TotalCount: { $sum: "$count" },
      TotalSum: { $sum: "$sum" },
      StatusCounts: {
        $push: {
          status: "$_id",
          count: "$count",
          sum: "$sum"
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      TotalCount: 1,
      TotalSum: 1,
      StatusCounts: 1
    }
  }
  ]);
 
  if (bookingNumber[0]){

    total.count = bookingNumber[0].TotalCount
    total.sum = bookingNumber[0].TotalSum

      for( let i of (bookingNumber[0].StatusCounts)){
    if(i.status == 'Unacknowledged'){
      unAcknowldeged.count = i.count
      unAcknowldeged.sum = i.sum
    }
    else if(i.status == 'Acknowledged'){
      acknowldege.count = i.count
      acknowldege.sum = i.sum  

    }
    else if(i.status == 'Out For Delivery'){
      outForDelivery.count = i.count
      outForDelivery.sum = i.sum  

    }
    else if(i.status == 'Delivered'){
      Delivered.count = i.count
      Delivered.sum = i.sum  

    }
    else if(i.status == 'On Hold'){
      onHold.count = i.count
      onHold.sum = i.sum  

    }

  }

  }



      const data = {"acknowldege":acknowldege, "unAcknowldeged":unAcknowldeged, "onHold":onHold, 
    "delivered":Delivered, "outForDelivery":outForDelivery, "total":total  }



  return res.status(200).json({data:data});



}
module.exports.SearchOrder = async function (req, res) {

    var skip = req.body.skip || 0;
    var limit = req.body.limit || 5;
    var maxCount = 50;
    if (req.body.receiverName) {
      var receiverName = req.body.receiverName.trim();
    }
    if (req.body.receiverPhone) {
      var receiverPhone = req.body.receiverPhone.trim();
    }
    if (req.body && req.body.skip) {
      skip = parseInt(req.body.skip);
    }
  
    if (req.body && req.body.limit) {
      limit = parseInt(req.body.limit, 10);
    }
  
    // if (limit > maxCount) {
    //   res.status(400).json({
    //     message: "Count limit of " + maxCount + " exceeded",
    //   });
    //   return;
    // }
    let DataFilter = {}
    DataFilter['$unwind'] = { path: "$vendorData", preserveNullAndEmptyArrays: true };

    DataFilter['vendorData.vendor_id'] = mongoose.Types.ObjectId(req.decoded.ID);

    if(req.body.order_id){
        DataFilter['vendorData.order_id'] = req.body.order_id;
    }
    if(req.body.shipping_city){
        DataFilter['shipping_address.city'] = {$regex : req.body.shipping_city, $options:'i'};
    }
    if(req.body.shipping_address){
        DataFilter['shipping_address.street'] = {$regex : req.body.shipping_address, $options:'i'};
    }
    if(req.body.price_from){
        DataFilter['vendorData.vendor_total_order_value'] = {$gte:req.body.price_from};
    }
    if(req.body.price_to){
        DataFilter['vendorData.vendor_total_order_value'] = {$lte:req.body.price_to};
    }
    if(req.body.delivery_boy){
        DataFilter['vendorData.delivery_boy'] = req.body.delivery_boy;
    }
    if(req.body.status){
        DataFilter['vendorData.status'] = req.body.status;
    }
    if(req.body.deliverySlot){
      DataFilter['deliverySlot'] = req.body.deliverySlot;
  } 
  if (receiverName) {
    DataFilter["shipping_address.name"] = { $regex: receiverName, $options: "i" };
  }
  if (receiverPhone) {
    DataFilter["shipping_address.telephone"] = { $regex: receiverPhone, $options: "i" };
  }

    if(req.body.dateFrom && !req.body.dateTo){
      let dateFrom = new Date(req.body.dateFrom);  
      // Reduce 5 hours
      dateFrom.setHours(dateFrom.getHours() - 5);

    // Reduce 30 minutes
    dateFrom.setMinutes(dateFrom.getMinutes() - 30);
      DataFilter['DeliveryDate'] = {$gte:dateFrom};
    }
    else if(req.body.dateTo && !req.body.dateFrom){
      let dateTo = new Date(req.body.dateTo);

      dateTo.setHours(dateTo.getHours() - 5);

      // Reduce 30 minutes
      dateTo.setMinutes(dateTo.getMinutes() - 30);
      dateTo = new Date(dateTo.getTime() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 59 * 1000); // Add 23:59:59

        DataFilter['DeliveryDate'] = {$lte :dateTo};
    }
  
    else if (req.body.dateTo && req.body.dateFrom){
      let dateFrom = new Date(req.body.dateFrom);
      // Reduce 5 hours
      dateFrom.setHours(dateFrom.getHours() - 5);

      // Reduce 30 minutes
      dateFrom.setMinutes(dateFrom.getMinutes() - 30);      
      let dateTo = new Date(req.body.dateTo);
      
      dateTo.setHours(dateTo.getHours() - 5);

      // Reduce 30 minutes
      dateTo.setMinutes(dateTo.getMinutes() - 30);
      dateTo = new Date(dateTo.getTime() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 59 * 1000); // Add 23:59:59
        DataFilter['DeliveryDate'] = {$gte:dateFrom,$lte :dateTo};
        console.log(dateTo);
    }
    
    bookingDataBase
        .find(DataFilter)
        .count()
        .exec(function (err, count) {
            bookingDataBase
            .find(DataFilter)
            .populate({
                path: 'vendorData.delivery_boy',
                select: 'name mobile whatsAppNo ' // Specify the fields you want to populate
              })
            .populate({
              path: 'vendorData.products.product_id',
              select: 'simpleData.images configurableData  groupData.images SKUCode' // Specify the fields you want to populate
            })
            .skip(skip)
            .limit(limit)
            .sort({ 'vendorData.created_at': "desc" })
            .exec(async function (err, data) {
            if (err) {
                return res.status(500).json(err);
            } else {
                var edata = data.map((uniData) => {
                    uniData.vendorData =  uniData.vendorData.reduce((arr,vendor) => { if(vendor.vendor_id.toString() == req.decoded.ID){ 
  
                    arr.push(vendor)} return arr},[]);
                    return uniData;
                })
                // var edata = data;
                edata = JSON.parse(JSON.stringify(edata))
                const beta = edata.map((uniData) => {
                  uniData.vendorData =  uniData.vendorData.reduce((arr,vendor) => {
                  products = vendor.products.map((pro) => {
                    console.log(pro)
                    if(pro.product_id){
                      
                    if (pro.TypeOfProduct=="simple"){ pro['images'] = pro.product_id.simpleData.images;
                        }
                    else if (pro.TypeOfProduct=="configurable"){
                      if(pro.product_id.configurableData){
                        pro.images = pro.product_id.configurableData[0]?.images 

                      // for( let i=0; i< pro.product_id.configurableData?.length;i++){

                      //   if(pro.product_id.configurableData[i]?.variant_name == pro.variant_name){
                      //     pro.images = pro.product_id.configurableData[i]?.images 
                      //     }
                      //   }
                      }
                      }
                    else if (pro.TypeOfProduct=="group"){pro.images = pro.product_id.groupData.images }
                    return pro
                    }

                  });
                  vendor.products= products;

                  arr.push(vendor) ;return arr},[]);
                  return uniData;
              })


                return res.status(200).json({ message: "ok", data: beta, count: count, code: 1 });
            }
            });
        });

}
module.exports.SearchOrder2 = async function (req, res) {

  var skip = req.body.skip || 0;
  var limit = req.body.limit || 5;
  var maxCount = 50;
  if (req.body.receiverName) {
    var receiverName = req.body.receiverName.trim();
  }
  if (req.body.receiverPhone) {
    var receiverPhone = req.body.receiverPhone.trim();
  }
  if (req.body && req.body.skip) {
    skip = parseInt(req.body.skip);
  }

  if (req.body && req.body.limit) {
    limit = parseInt(req.body.limit, 10);
  }
  let DataFilter = {}
  DataFilter['$unwind'] = { path: "$vendorData", preserveNullAndEmptyArrays: true };

  DataFilter['vendorData.vendor_id'] = mongoose.Types.ObjectId(req.decoded.ID);

  if(req.body.order_id){
      DataFilter['vendorData.order_id'] = req.body.order_id;
  }
  if(req.body.shipping_city){
      DataFilter['shipping_address.city'] = {$regex : req.body.shipping_city, $options:'i'};
  }
  if(req.body.shipping_address){
      DataFilter['shipping_address.street'] = {$regex : req.body.shipping_address, $options:'i'};
  }
  if(req.body.price_from){
      DataFilter['vendorData.vendor_total_order_value'] = {$gte:req.body.price_from};
  }
  if(req.body.price_to){
      DataFilter['vendorData.vendor_total_order_value'] = {$lte:req.body.price_to};
  }
  if(req.body.delivery_boy){
      DataFilter['vendorData.delivery_boy'] = req.body.delivery_boy;
  }
  if(req.body.status){
      DataFilter['vendorData.status'] = req.body.status;
  }
  if(req.body.deliverySlot){
    DataFilter['deliverySlot'] = req.body.deliverySlot;
} 
if (receiverName) {
  DataFilter["shipping_address.name"] = { $regex: receiverName, $options: "i" };
}
if (receiverPhone) {
  DataFilter["shipping_address.telephone"] = { $regex: receiverPhone, $options: "i" };
}

  if(req.body.dateFrom && !req.body.dateTo){
    let dateFrom = new Date(req.body.dateFrom);  
    // Reduce 5 hours
    dateFrom.setHours(dateFrom.getHours() - 5);

  // Reduce 30 minutes
  dateFrom.setMinutes(dateFrom.getMinutes() - 30);
    DataFilter['DeliveryDate'] = {$gte:dateFrom};
  }
  else if(req.body.dateTo && !req.body.dateFrom){
    let dateTo = new Date(req.body.dateTo);

    dateTo.setHours(dateTo.getHours() - 5);

    // Reduce 30 minutes
    dateTo.setMinutes(dateTo.getMinutes() - 30);
    dateTo = new Date(dateTo.getTime() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 59 * 1000); // Add 23:59:59

      DataFilter['DeliveryDate'] = {$lte :dateTo};
  }

  else if (req.body.dateTo && req.body.dateFrom){
    let dateFrom = new Date(req.body.dateFrom);
    // Reduce 5 hours
    dateFrom.setHours(dateFrom.getHours() - 5);

    // Reduce 30 minutes
    dateFrom.setMinutes(dateFrom.getMinutes() - 30);      
    let dateTo = new Date(req.body.dateTo);
    
    dateTo.setHours(dateTo.getHours() - 5);

    // Reduce 30 minutes
    dateTo.setMinutes(dateTo.getMinutes() - 30);
    dateTo = new Date(dateTo.getTime() + 23 * 60 * 60 * 1000 + 59 * 60 * 1000 + 59 * 1000); // Add 23:59:59
      DataFilter['DeliveryDate'] = {$gte:dateFrom,$lte :dateTo};
      console.log(dateTo);
  }
  
 




      bookingDataBase
      .countDocuments(DataFilter)
      .exec(function (err, count) {
        if (err) {
          return res.status(500).json(err);
        } else {
          bookingDataBase
            .find(DataFilter)
            .exec(function (err, data) {
              if (err) {
                return res.status(500).json(err);
              } else {
                let count2 = 0;
                data.forEach(result => {
                  if (Array.isArray(result.vendorData)) {
                    count2 += result.vendorData.filter((cc)=>cc.vendor_id.toString() == req.decoded.ID).length;
                  }
                });
    
                bookingDataBase
                  .find(DataFilter)
                  .populate({
                    path: 'vendorData.delivery_boy',
                    select: 'name mobile whatsAppNo' // Specify the fields you want to populate
                  })
                  .populate({
                    path: 'vendorData.products.product_id',
                    select: 'simpleData.images configurableData groupData.images SKUCode' // Specify the fields you want to populate
                  })
                  .skip(skip)
                  .limit(limit)
                  .sort({ 'vendorData.created_at': "desc" })
                  .exec(async function (err, data) {
                    if (err) {
                      return res.status(500).json(err);
                    } else {
                      let edata = [];
    
                      for (let uniData of data) {
                        for (let vendor of uniData.vendorData) {
                          if (vendor.vendor_id.toString() == req.decoded.ID) {
                            edata.push({ ...uniData._doc, vendorData: [vendor] });
                          }
                        }
                      }
    
                      const beta = edata.map((uniData) => {
                        uniData.vendorData = uniData.vendorData.reduce((arr, vendor) => {
                          let products = vendor.products.map((pro) => {
                            if (pro.product_id) {
                              if (pro.TypeOfProduct == "simple") {
                                pro['images'] = pro.product_id.simpleData.images;
                              } else if (pro.TypeOfProduct == "configurable") {
                                if (pro.product_id.configurableData) {
                                  pro.images = pro.product_id.configurableData[0]?.images;
                                }
                              } else if (pro.TypeOfProduct == "group") {
                                pro.images = pro.product_id.groupData.images;
                              }
                              return pro;
                            }
                          });
                          vendor.products = products;
                          arr.push(vendor);
                          return arr;
                        }, []);
                        return uniData;
                      });
    
                      return res.status(200).json({
                        message: "ok",
                        data: beta,
                        count: count,
                        totalVendorDataCount2: count2,
                        code: 1
                      });
                    }
                  });
              }
            });
        }
      });

}

module.exports.updateVendorOrderCourierStatus = async function (req, res) {
  const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
  const order_id = req.body.order_id
  const courier_id = req.body.courier_id
  const courier_status = req.body.courier_status
  
  
if(!order_id || !courier_id ){
  return res.status(400).json({message:"please enter order id and courier id", error:'error'});
}

    await bookingDataBase.findOneAndUpdate(  {
    'vendorData.order_id': order_id
  },
  {
    $set: {
      'vendorData.$.courier_status': courier_status,
      'vendorData.$.courier_id': courier_id

    }
  },{new: true}).lean()
  .then(async (bookingData) => {
    if(req.body.courier_status == 'Delivered'){
      let smsData = {}
      smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} for ${bookingData.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`;
      
      smsData.mobile = bookingData.userMobile;
     
      common.sendSMS(smsData.text,smsData.mobile);

      count = 0;
      for(j=0;j<bookingData.vendorData.length;j++){
        if(bookingData.vendorData[j].status == 'Delivered'){
            count++
        }
      }
      if(count == bookingData.vendorData.length){
        await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Delivered'}})
      }else if(bookingData.BookingStatusByAdmin != 'Out For Delivery'){
        await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Out For Delivery'}})

        let smsData = {}
        smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} is Out for Delivery and we will confirm once it is Delivered. seacatchindia.com - CGSPL`;

        smsData.mobile = bookingData.userMobile;
       
        common.sendSMS(smsData.text,smsData.mobile);

      }
    }
      var currentStatus = await bookingDataBase.findOne(
        {
          'vendorData': {
            $elemMatch: {
              'order_id': order_id
            }
          }
        },
        {
          'vendorData.$': 1
        }
      )
          
          var vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
          // console.log(vendorOrderDetail)
          for(j of vendorOrderDetail){
            for(k of bookingData.bookingdetail){
              if(j.product_id.toString() ==  k.product_id.toString()){
                j.product_images = k.product_images
              }
            }

          }
          // console.log(vendorOrderDetail)
          // return res.status(200);

          var orderDetails = {
            name: bookingData.userName,
            booking_code: bookingData.booking_code,
            createDate: bookingData.createDate,
            BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
            products: vendorOrderDetail,
            address:    
            [bookingData.shipping_address.name ,
            bookingData.shipping_address.houseNo,
            bookingData.shipping_address.street,
            bookingData.shipping_address.locality,
            bookingData.shipping_address.city,
            bookingData.shipping_address.district,
            bookingData.shipping_address.state,
            bookingData.shipping_address.pincode,
            bookingData.shipping_address.country,
            bookingData.shipping_address.telephone].filter((cc)=>cc).join(', '),      
            // paymentMethod: bookingData.paymentmethod,
            paymentStatus: bookingData.payment,
            courier_id : req.body.courier_id,
            courier_status: req.body.courier_status,
          };
          var ProductDetail = await common.OrderCourierStatusUpdateDetails(orderDetails);
          var keys = {
            userName: bookingData.userName,
            // DriverName: currentStatus.vendorData[0].delivery_boy.name || '',
            // DriverMobile: currentStatus.vendorData[0].delivery_boy.mobile || '',
            bookingId: bookingData.booking_code,
            OrderDetail: ProductDetail,
            type: "user",
            template_name: "order courier status update mail to user",
            userEmail: bookingData.userEmail,
          };
          common.dynamicEmail(keys);
          console.log('pass');

    

    return res.status(200).json({
      message: "ok",
      data: "order updated successfully",
      code: 1,
      allErrors: [],
      status: "ok",
      response: bookingData,
  })


  }).catch((err) => {
    return res.status(500).json({
      status: "error",
      data: err
    });

  })
}

// module.exports.CourierDataExcelUploadByVendor = async function (req, res) {
//   try{
//     // uploadExcel(req, res, async function (err) {
//     const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
//     var count;
//     var vendorOrderDetail, detail_of_recipient, ProductDetail, keys;
//     var currentStatus,currentOldStatus;
//     if (!req.file) {
//       return res.status(400).json({ error: 'No file uploaded' });
//     }
  
//     const excelFile = req.file.buffer;
//     const parseOptions = {
//       // Configure your parsing options here
//       // delimiter: ',', // If needed
//       // encoding: 'utf8', // If needed
//     };
  
//     readXlsxFile(excelFile, parseOptions).then(async (rows) => {
//       // Assuming the first row is the header and contains column names
//       const [header, ...data] = rows;
//       console.log(rows)
//       const dataToSave = data.map((row) => {
//         return {
//           order_id: row[0], // Adjust the index based on your Excel columns
//           courier_id: row[1],
//           courier_status: row[2],
//         };
//       });
  
     
//     for(i=0;i<dataToSave.length;i++){
//       currentStatus = await bookingDataBase.findOne(
//         {
//           'vendorData': {
//             $elemMatch: {
//               'order_id': dataToSave[i].order_id,
//               // 'vendor_id':vendor_id
//             }
//           }
//         },
//         {
//           'vendorData.$': 1
//         }
//       ).populate({path:'vendorData.delivery_boy', select:'name mobile'});;
//       currentOldStatus = currentStatus?.vendorData[0].status
//       console.log('currentStatus',currentOldStatus);
//     //  if(currentOldStatus == 'Out For Delivery' && (status == 'Unacknowledged' || status == 'Acknowledged' || status == 'On Hold') ){
//     //     continue;
//     //   }else if(currentOldStatus == 'Delivered' && (status == 'Unacknowledged' || status == 'Acknowledged' || status == 'On Hold' || status == 'Out For Delivery') ){
//     //     continue;
//     //   }
//       await bookingDataBase.findOneAndUpdate( {
//         'vendorData.order_id': dataToSave[i].order_id,
//         'vendorData.vendor_id':vendor_id
//       },
//       {
//         $set: {
         
//           'vendorData.$.courier_status': dataToSave[i].courier_status,
//           'vendorData.$.courier_id': dataToSave[i].courier_id
    
  
//         }
  
//       },{new: true}).lean()
  
//       .then(async (bookingData) => {
 
//         if(dataToSave[i].courier_status == 'Delivered'){

//           let smsData = {}
//           smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} for ${bookingData.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`;
          
//           smsData.mobile = bookingData.userMobile;
         
//           common.sendSMS(smsData.text,smsData.mobile);


//           count = 0;
//             for(j=0;j<bookingData.vendorData.length;j++){
//               if(bookingData.vendorData[j].status == 'Delivered'){
//                   count++
//               }
//             }
//             if(count == bookingData.vendorData.length){
//               await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Delivered'}})
//             }

//              vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
//              detail_of_recipient = JSON.parse(JSON.stringify(currentStatus.vendorData[0].detail_of_recipient))
  
//             // console.log(vendorOrderDetail)
//             for(j of vendorOrderDetail){
//               for(k of bookingData.bookingdetail){
//                 if(j.product_id.toString() ==  k.product_id.toString()){
//                   j.product_images = k.product_images
//                   console.log('image',k.product_images);
//                 }
//               }
  
//             }
//             // console.log(vendorOrderDetail)
//             // return res.status(200);
  
//              orderDetails = {
//               name: bookingData.userName,
//               booking_code: bookingData.booking_code,
//               createDate: bookingData.createDate,
//               BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
//               products: vendorOrderDetail,
//               address:    
//               bookingData.shipping_address.name + ', ' +
//               bookingData.shipping_address.houseNo+ ', ' +
//               bookingData.shipping_address.street+ ', ' +
//               bookingData.shipping_address.locality+ ', ' +
//               bookingData.shipping_address.city+ ', ' +
//               bookingData.shipping_address.district+ ', ' +
//               bookingData.shipping_address.state+ ', ' +
//               bookingData.shipping_address.pincode+ ', ' +
//               bookingData.shipping_address.country+ ', ' +
//               bookingData.shipping_address.telephone,                      
//               paymentStatus: bookingData.payment,
  
//               deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
//               detail_of_recipient,
//             };
//              ProductDetail = await common.OrderDeliveredDetails(orderDetails);
  
//              keys = {
//               userName: bookingData.userName,
//               bookingId: bookingData.booking_code,
//               OrderDetail: ProductDetail,
//               type: "user",
//               template_name: "order delivered mail to user",
//               userEmail: bookingData.userEmail,
//             };
//             common.dynamicEmail(keys);
  

//         }
//         if(dataToSave[i].courier_status == 'Out For Delivery'){
//               if(bookingData.BookingStatusByAdmin != 'Out For Delivery'){
//                 await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Out For Delivery'}})
//               }

//               let smsData = {}
//               smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} is Out for Delivery and we will confirm once it is Delivered. seacatchindia.com - CGSPL`;
      
//               smsData.mobile = bookingData.userMobile;
             
//               common.sendSMS(smsData.text,smsData.mobile);


//               vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
//               // console.log(vendorOrderDetail)
//               for(j of vendorOrderDetail){
//                 for(k of bookingData.bookingdetail){
//                   if(j.product_id.toString() ==  k.product_id.toString()){
//                     j.product_images = k.product_images
//                     console.log('image',k.product_images);
//                   }
//                 }
  
//               }
//               // console.log(vendorOrderDetail)
//               // return res.status(200);
  
//                orderDetails = {
//                 name: bookingData.userName,
//                 booking_code: bookingData.booking_code,
//                 createDate: bookingData.createDate,
//                 BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
//                 products: vendorOrderDetail,
//                 address:    
//                 bookingData.shipping_address.name + ', ' +
//                 bookingData.shipping_address.houseNo+ ', ' +
//                 bookingData.shipping_address.street+ ', ' +
//                 bookingData.shipping_address.locality+ ', ' +
//                 bookingData.shipping_address.city+ ', ' +
//                 bookingData.shipping_address.district+ ', ' +
//                 bookingData.shipping_address.state+ ', ' +
//                 bookingData.shipping_address.pincode+ ', ' +
//                 bookingData.shipping_address.country+ ', ' +
//                 bookingData.shipping_address.telephone,      
//                 // paymentMethod: bookingData.paymentmethod,
//                 paymentStatus: bookingData.payment,
//                 // gst: bookingData.gst ? bookingData.gst : 0,
//                 // allGstLists: bookingData.allGstLists,
//                 // taxType: bookingData.taxType,
//                 // totalCartPrice: bookingData.totalCartPriceWithoutGST ? bookingData.totalCartPriceWithoutGST : 0,
//                 // deliveryCharges: bookingData.deliveryCharges ? bookingData.deliveryCharges : 0,
//                 // adminDiscount: bookingData.adminDiscount ? bookingData.adminDiscount : 0,
//                 // discountAmount: bookingData.discountAmount ? bookingData.discountAmount : 0,
//                 // redeemDiscount: bookingData.redeemDiscount ? bookingData.redeemDiscount : 0,
//                 // referralDiscount: bookingData.referralDiscount ? bookingData.referralDiscount : 0,
//                 // codCharges: bookingData.codCharges ? bookingData.codCharges : 0,
//                 // total_payment: bookingData.total_payment ? bookingData.total_payment : 0,
//                 deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
//               };
//                ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
  
//                keys = {
//                 userName: bookingData.userName,
//                 // DriverName: currentStatus.vendorData[0].delivery_boy.name,
//                 // DriverMobile: currentStatus.vendorData[0].delivery_boy.mobile,
//                 bookingId: bookingData.booking_code,
//                 OrderDetail: ProductDetail,
//                 type: "user",
//                 template_name: "order out for delivery mail to user",
//                 userEmail: bookingData.userEmail,
//               };
//               common.dynamicEmail(keys);
  
//         }
        
        
  
//       }).catch((err) => {
//         return res.status(500).json({
//           status: "error",
//           data: err
//         });
    
//       })
//     }
  

//     return res.status(200).json({
//       message: "ok",
//       data: "order updated successfully",
//       code: 1,
//       allErrors: [],
//       status: "ok"
//     })
//   });
  
//     // })
//   }catch(err) {
//       return res.status(500).json({
//         status: "error",
//         data: err
//       });
  
//     }
 
// }
module.exports.CourierDataExcelUploadByVendor = async function (req, res) {
  try{
    // uploadExcel(req, res, async function (err) {
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
  
    // const excelFile = req.file.buffer;
    
    // const parseOptions = {
    //   // Configure your parsing options here
    //   // delimiter: ',', // If needed
    //   // encoding: 'utf8', // If needed
    // };

    // readXlsxFile(excelFile, parseOptions).then(async (rows) => {
    //   // Assuming the first row is the header and contains column names
    //   const [header, ...data] = rows;
    //   console.log(rows)
    //   const dataToSave = data.map((row) => {
    //     return {
    //       order_id: row[0], // Adjust the index based on your Excel columns
    //       courier_id: row[1],
    //       courier_status: row[2],
    //     };
    //   });
    // Use readXlsxFile instead of read
    const rows = await readXlsxFile(req.file.buffer);

    // Assuming the first row contains column names
    const columnNames = rows[0];

    // Process data and map rows using column names
    var rowData;
    const mappedData = rows.slice(1).map((row) => {
      rowData = {};
      columnNames.forEach((columnName, index) => {
        rowData[columnName] = row[index];
      });
      return rowData;
    });
    // return res.json({mappedData});
 // // S NO	Order ID	Delivery Date	RECIPIENT NAME	Delivery City	Recipient details	Delivery Pin code	Receiver Phone No.	Ship Date	Courier Name	AWB NO.	Received By name (Relationship)	Date/Time Received

    let dataToSave = [];
    for(j of mappedData){
      dataToSave.push({
        "order_id" : j["Order ID"],
        "delivery_date" : j["Delivery Date"],
        "recipient_name" : j["RECIPIENT NAME"],
        "delivery_city" : j["Delivery City"],
        "recipient_details" : j["Recipient details"],
        "delivery_pincode" : j["Delivery Pin code"],
        "receiver_phone" : j["Receiver Phone No."],
        "ship_date" : j["Ship Date"],
        "courier_name" : j["Courier Name"],
        "AWB_no" : j["AWB NO."],
        "receiver_name_relation" : j["Received By name (Relationship)"],
        "receiving_date" : j["Date/Time Received"],


      })

    }
     
    for(i=0;i<dataToSave.length;i++){

      await bookingDataBase.findOneAndUpdate( {
        'vendorData.order_id': dataToSave[i].order_id,
        'vendorData.vendor_id':vendor_id
      },
      {
        $set: {
          'vendorData.$.courier_data': dataToSave[i],
        }
  
      },{new: true}).lean()
  
      .then(async (bookingData) => {
          if(bookingData){

            keys = {
              userName: bookingData.userName,
              bookingId: bookingData.booking_code,
              dlvrDate: new Date(dataToSave[i].delivery_date).toDateString(),
              trackingId: dataToSave[i].AWB_no,
              trackingLink: "",
              type: "user",
              template_name: "courier data update mail to user",
              userEmail: bookingData.userEmail,
            };
            common.dynamicEmail(keys);
          }
          else{

          }

  
        }).catch((err) => {
        return res.status(500).json({
          status: "error",
          data: err.message
        });
    
      })
    }
  

    return res.status(200).json({
      message: "ok",
      data: "order updated successfully",
      code: 1,
      allErrors: [],
      status: "ok"
    })

  
    // })
  }catch(err) {
      return res.status(500).json({
        status: "error",
        data: err.message
      });
  
    }
 
}
module.exports.updateVendorOrderStatus = async function (req, res) {
  const vendor_id = mongoose.Types.ObjectId(req.decoded.ID);
  const order_id = req.body.order_id;
  const status = req.body.status;

  if (!order_id) {
    return common.formValidate("order_id", res);
  }

  try {
    // Find the current status of the order
    const currentStatus = await bookingDataBase.findOne(
      {
        'vendorData': {
          $elemMatch: {
            'order_id': order_id,
            'vendor_id': vendor_id
          }
        }
      },
      {
        'vendorData.$': 1
      }
    ).populate({ path: 'vendorData.delivery_boy', select: 'name mobile' })
     .populate({ path: 'vendorData.vendor_id', select: 'business_name' });

    if (!currentStatus || !currentStatus.vendorData || currentStatus.vendorData.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }
console.log("Current booking status-old ", currentStatus)
console.log("111111111 new sts ", status)
    const currentOldStatus = currentStatus.vendorData[0].status;

    // Validation based on current status
    if ((currentOldStatus === 'Acknowledged' && status === 'Unacknowledged') ||
        (currentOldStatus === 'Out For Delivery' && (status === 'Unacknowledged' || status === 'Acknowledged')) ||
        (currentOldStatus === 'Delivered' && (status === 'Unacknowledged' || status === 'Acknowledged' || status === 'On Hold' || status === 'Out For Delivery'))) {
      return res.status(400).json({ message: `You cannot change order status from ${currentOldStatus} back to ${status}` });
    }

    // Prepare comment data
    const commentDataArray = [{
      comment: `Vendor order status is updated for vendor order id: ${order_id} to ${status}`,
      by: `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`,
      createDate:Date.now()
    }];

    // Update the order status and add comments
    const result = await bookingDataBase.findOneAndUpdate(
      {
        vendorData: {
          $elemMatch: {
            order_id: order_id,
            vendor_id: vendor_id
          }
        }
      },
      [
        {
          $set: {
            vendorData: {
              $map: {
                input: "$vendorData",
                as: "vd",
                in: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$$vd.order_id", order_id] },
                        { $eq: ["$$vd.vendor_id", vendor_id] }
                      ]
                    },
                    {
                      $mergeObjects: ["$$vd", { status: status }]
                    },
                    "$$vd"
                  ]
                }
              }
            }
          }
        },
        {
          $addFields: {
            comments: {
              $concatArrays: ["$comments", commentDataArray]
            }
          }
        }
      ],
      { new: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Order not found" });
    }
console.log("RESULT consoled ", result)
    // Additional actions based on the new status
    // For example: Acknowledged, Delivered, Out For Delivery
    // These actions will include the logic to handle specific status changes, send SMS, emails, etc.

    // Example for Acknowledged status
    if (status === 'Acknowledged') {
      await common.reduceQtyFormproductAndInventory(currentStatus._id, req.decoded.ID);
      let count = 0;
      for (let vd of result.vendorData) {
        console.log("VD from vendorData of result", vd)
        if (vd.status === 'Acknowledged' ) {
          if(vd.order_id!=order_id){

            count++;
          }
          console.log("-----", count)
        }
        console.log("Ack count", count)
      }
      if ((count +1) === result.vendorData.filter((o) => 
        o.status === 'Acknowledged' || o.status === 'Out For Delivery' || o.status === 'Delivered'
      ).length) {        await bookingDataBase.findOneAndUpdate({ _id: currentStatus._id }, { $set: { BookingStatusByAdmin: 'Acknowledged' } });
      }
    }

    // Example for Delivered status
    if (status === 'Delivered') {
      let smsData = {
        text: `Dear ${currentStatus.userName}, Your Order ${currentStatus.booking_code} for ${currentStatus.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`,
        mobile: currentStatus.userMobile
      };
      common.sendSMS(smsData.text, smsData.mobile);

      let count = 0;
      for (let vd of currentStatus.vendorData) {
        if (vd.status === 'Delivered') {
          count++;
        }
      }
      if (count === currentStatus.vendorData.length) {
        await bookingDataBase.findOneAndUpdate({ _id: currentStatus._id }, { $set: { BookingStatusByAdmin: 'Delivered' } });
        let keys = {
          userName: currentStatus.userName,
          bookingId: currentStatus.booking_code,
          type: "user",
          template_name: "after delivery feedback mail to user",
          userEmail: currentStatus.userEmail,
        };
        common.dynamicEmail(keys);
      }

      // Send product details to the user
      let vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products));
      for (let j of vendorOrderDetail) {
        for (let k of currentStatus.bookingdetail) {
          if (j.product_id.toString() === k.product_id.toString()) {
            j.product_images = k.product_images;
          }
        }
      }
      let orderDetails = { products: vendorOrderDetail };
      let ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
      let orderDate = new Date(currentStatus.createDate).toDateString().split(' ');
      let orderDateParts = `${orderDate[0]}, ${orderDate[1]}. ${orderDate[2]}, ${orderDate[3]}`;

      let keys = {
        userName: currentStatus.userName,
        bookingId: currentStatus.booking_code,
        OrderDetail: ProductDetail,
        type: "user",
        template_name: "order delivered mail to user",
        userEmail: currentStatus.userEmail,
        orderDate: orderDateParts,
        orderTotal: currentStatus.total_payment,
        shipToName: currentStatus.shipping_address.name,
        shipToPhone: currentStatus.shipping_address.telephone,
        shippingAddress: [
          currentStatus.shipping_address.houseNo,
          currentStatus.shipping_address.street,
          currentStatus.shipping_address.locality,
          currentStatus.shipping_address.city,
          currentStatus.shipping_address.district,
          currentStatus.shipping_address.state,
          currentStatus.shipping_address.country
        ].filter(cc => cc).join(', '),
        shippingPin: currentStatus.shipping_address.pincode,
      };
      common.dynamicEmail(keys);
    }

    // Example for Out For Delivery status
    if (status === 'Out For Delivery') {
      if (currentStatus.BookingStatusByAdmin !== 'Out For Delivery') {
        await bookingDataBase.findOneAndUpdate({ _id: currentStatus._id }, { $set: { BookingStatusByAdmin: 'Out For Delivery' } });
      }
      let smsData = {
        text: `Dear ${currentStatus.userName}, Your Order ${currentStatus.booking_code} is Out for Delivery and we will confirm once it is Delivered. seacatchindia.com - CGSPL`,
        mobile: currentStatus.userMobile
      };
      common.sendSMS(smsData.text, smsData.mobile);
      let vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products));
      for (let j of vendorOrderDetail) {
        for (let k of currentStatus.bookingdetail) {
          if (j.product_id.toString() === k.product_id.toString()) {
            j.product_images = k.product_images;
          }
        }
      }
      let orderDetails = { products: vendorOrderDetail };
      let ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
      let orderDate = new Date(currentStatus.DeliveryDate).toDateString().split(' ');
      let orderDateParts = `${orderDate[0]}, ${orderDate[1]}. ${orderDate[2]}, ${orderDate[3]}`;
      let keys = {
        userName: currentStatus.userName,
        bookingId: currentStatus.booking_code,
        OrderDetail: ProductDetail,
        type: "user",
        template_name: "order out for delivery mail to user",
        userEmail: currentStatus.userEmail,
        dlvrDate: orderDateParts,
        orderTotal: currentStatus.total_payment,
        shipToName: currentStatus.shipping_address.name,
        shipToPhone: currentStatus.shipping_address.telephone,
        shippingAddress: [
          currentStatus.shipping_address.houseNo,
          currentStatus.shipping_address.street,
          currentStatus.shipping_address.locality,
          currentStatus.shipping_address.city,
          currentStatus.shipping_address.district,
          currentStatus.shipping_address.state,
          currentStatus.shipping_address.country
        ].filter(cc => cc).join(', '),
        shippingPin: currentStatus.shipping_address.pincode,
      };
      common.dynamicEmail(keys);
    }

    return res.status(200).json({
      message: "Order updated successfully",
      data: "Order updated successfully",
      code: 1,
      allErrors: [],
      status: "ok",
      response: currentStatus,
    });

  } catch (err) {
    return res.status(500).json({
      status: "error",
      data: err.message
    });
  }
}

module.exports.assignDriverToOrderByVendor = async function (req, res) {
  upload(req, res, async function (err) {
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
    const order_id = req.body.order_id
    const driver_id = req.body.driver_id
    const status = "Out For Delivery"
    let images = [];

    
  
    if (!order_id || !vendor_id || !driver_id) {
      return res.status(400).json({message:"vendor id, order id and driver id are mandatory"})
    
      }
        for (var j = 0; j < req.files.length; j++) {
          if (req.files[j].fieldname === "order_images") {
            images.push( req.files[j].filename );
          }
        }

        var currentStatus = await bookingDataBase.findOne(
          {
            'vendorData': {
              $elemMatch: {
                'order_id': order_id
              }
            }
          },
          {
            'vendorData.$': 1
          }
        ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
        .populate({path:'vendorData.vendor_id', select:'business_name'});


        var commentDataArray = [];var commentData;
        commentData = {}
        commentData.comment = `Vendor order status is updated for vendor order id :${order_id} to ${status} `
        commentData.by = `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`
        commentData.createDate = Date.now()
        commentDataArray.push(commentData)
  
      await bookingDataBase.findOneAndUpdate(  {
      'vendorData.order_id': order_id
    },
    {
      $set: {
        'vendorData.$.delivery_boy': driver_id,
        'vendorData.$.status': status,
        'vendorData.$.order_images': images

      },
      $push:{ comments: {$each:commentDataArray } }
    },{new: true}).lean()
    .then(async (bookingData) => {
      if(bookingData.BookingStatusByAdmin != 'Out For Delivery' ){
        await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Out For Delivery'}})
      }
           
      var vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
      // console.log(vendorOrderDetail)
      for(j of vendorOrderDetail){
        for(k of bookingData.bookingdetail){
          if(j.product_id.toString() ==  k.product_id.toString()){
            j.product_images = k.product_images
          }
        }

      }
      // console.log(vendorOrderDetail)
      // return res.status(200);

      var orderDetails = {
        name: bookingData.userName,
        booking_code: bookingData.booking_code,
        // createDate: bookingData.createDate,
        // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
        products: vendorOrderDetail,
        // address:    
        // bookingData.shipping_address.name + ', ' +
        // bookingData.shipping_address.houseNo+ ', ' +
        // bookingData.shipping_address.street+ ', ' +
        // bookingData.shipping_address.locality+ ', ' +
        // bookingData.shipping_address.city+ ', ' +
        // bookingData.shipping_address.district+ ', ' +
        // bookingData.shipping_address.state+ ', ' +
        // bookingData.shipping_address.pincode+ ', ' +
        // bookingData.shipping_address.country+ ', ' +
        // bookingData.shipping_address.telephone,      
        // paymentMethod: bookingData.paymentmethod,
        // paymentStatus: bookingData.payment,
        // gst: bookingData.gst ? bookingData.gst : 0,
        // allGstLists: bookingData.allGstLists,
        // taxType: bookingData.taxType,
        // totalCartPrice: bookingData.totalCartPriceWithoutGST ? bookingData.totalCartPriceWithoutGST : 0,
        // deliveryCharges: bookingData.deliveryCharges ? bookingData.deliveryCharges : 0,
        // adminDiscount: bookingData.adminDiscount ? bookingData.adminDiscount : 0,
        // discountAmount: bookingData.discountAmount ? bookingData.discountAmount : 0,
        // redeemDiscount: bookingData.redeemDiscount ? bookingData.redeemDiscount : 0,
        // referralDiscount: bookingData.referralDiscount ? bookingData.referralDiscount : 0,
        // codCharges: bookingData.codCharges ? bookingData.codCharges : 0,
        // total_payment: bookingData.total_payment ? bookingData.total_payment : 0,
        // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
      };
      var ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
      var orderDate =  new Date(bookingData.DeliveryDate).toDateString().split(' ')
      var orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`

      var keys = {
        userName: bookingData.userName,
        // DriverName: currentStatus.vendorData[0].delivery_boy.name || '',
        // DriverMobile: currentStatus.vendorData[0].delivery_boy.mobile || '',
        bookingId: bookingData.booking_code,
        OrderDetail: ProductDetail,
        type: "user",
        template_name: "order out for delivery mail to user",
        userEmail: bookingData.userEmail,

        dlvrDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
        orderTotal:bookingData.total_payment,
        shipToName: bookingData.shipping_address.name,
        shipToPhone: bookingData.shipping_address.telephone,
        shippingAddress:
        [bookingData.shipping_address.houseNo,
        bookingData.shipping_address.street,
        bookingData.shipping_address.locality,
        bookingData.shipping_address.city,
        bookingData.shipping_address.district,
        bookingData.shipping_address.state,
        bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
        shippingPin:bookingData.shipping_address.pincode,

      };
      common.dynamicEmail(keys);
  
  
      return res.status(200).json({
        message: "ok",
        data: "driver assigned successfully",
        code: 1,
        allErrors: [],
        status: "ok",
        response: bookingData,
    })
  
  
    }).catch((err) => {
      return res.status(500).json({
        status: "error",
        data: err
      });
  
    })
  });
}
module.exports.assignCourierToOrderByVendor = async function (req, res) {
  upload(req, res, async function (err) {
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
    const order_id = req.body.order_id
    const Products = req.body.Products ? JSON.parse(req.body.Products) : ""

    let status = ""
    let images = [];

    
  
    if (!order_id || !vendor_id  || !Array.isArray(Products) || Products.length == 0) {
      return res.status(400).json({message:"vendor id, order id and Courier, AWB, Products are mandatory"})
    
      }
        for (var j = 0; j < req.files.length; j++) {
          if (req.files[j].fieldname === "order_images") {
            images.push( req.files[j].filename );
          }
        }
// console.log(Products)
let mappedProds = Products.map((cc)=>{
  if(cc?.checked){
    return {
      ...cc, shipmentImages:[...images], product_id : cc.product_id._id, ship_date: Date.now()
    }
  } else {
    return {
      ...cc,  product_id : cc.product_id._id
    }
  }
})
status = mappedProds.every((cc)=>cc.AWB) ? "Dispatched" : "Partially Dispatched"
        var currentStatus = await bookingDataBase.findOne(
          {
            'vendorData': {
              $elemMatch: {
                'order_id': order_id
              }
            }
          },
          {
            'vendorData.$': 1
          }
        ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
        .populate({path:'vendorData.vendor_id', select:'business_name'});


        var commentDataArray = [];var commentData;
        commentData = {}
        // commentData.comment = `Vendor order status is updated for vendor order id :${order_id} to ${status} `
        commentData.comment = `Vendor Dispatched ${mappedProds.filter((cc)=>cc.checked).map((cc)=>cc.product_name).join(", ")} by ${mappedProds.filter((cc)=>cc.checked)[0]?.courier_name} and the AWB number is ${mappedProds.filter((cc)=>cc.checked)[0]?.AWB}`
        commentData.by = `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`
        commentData.createDate = Date.now()
        commentDataArray.push(commentData)
  
      await bookingDataBase.findOneAndUpdate(  {
      'vendorData.order_id': order_id
    },
    {
      $set: {
        'vendorData.$.status': status,
        'vendorData.$.products': mappedProds
      },
      $push:{ comments: {$each:commentDataArray } }
    },{new: true}).lean()
    .then(async (bookingData) => {
      // if(bookingData.BookingStatusByAdmin != 'Out For Delivery'){
      //   await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Out For Delivery'}})
      // }
      var vendorOrderDetail = JSON.parse(JSON.stringify(mappedProds.filter((cc)=>cc.checked)))
      for(j of vendorOrderDetail){
        for(k of bookingData.bookingdetail){
          if(j.product_id.toString() ==  k.product_id.toString()){
            j.product_images = k.product_images
          }
        }
      }
      var orderDetails = {
        name: bookingData.userName,
        booking_code: bookingData.booking_code,
        products: vendorOrderDetail,
      };
      var ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
      var orderDate =  new Date(bookingData.DeliveryDate).toDateString().split(' ')
      var keys = {
        Products:Products.filter((cc)=>cc.checked).map((ccc)=>ccc.product_name).join(", "),
        AWB_Number:Products.filter((cc)=>cc.checked)[0].AWB,
        trackingLink:`https://www.fedex.com/fedextrack/system-error?trknbr=456987=${Products.filter((cc)=>cc.checked)[0].AWB}`,
        Courier:Products.filter((cc)=>cc.checked)[0]?.courier_name,
        userName: bookingData.userName,
        bookingId: bookingData.booking_code,
        OrderDetail: ProductDetail,
        type: "user",
        template_name: "order dispatched mail to user",
        userEmail: bookingData.userEmail,
        shipToName: bookingData.shipping_address.name,
        shipToPhone: bookingData.shipping_address.telephone,
        shippingAddress:
        [bookingData.shipping_address.houseNo,
        bookingData.shipping_address.street,
        bookingData.shipping_address.locality,
        bookingData.shipping_address.city,
        bookingData.shipping_address.district,
        bookingData.shipping_address.state,
        bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
        shippingPin:bookingData.shipping_address.pincode,
      };
      common.dynamicEmail(keys);
      return res.status(200).json({
        message: "ok",
        data: "driver assigned successfully",
        code: 1,
        allErrors: [],
        status: "ok",
        response: bookingData,
    })
    }).catch((err) => {
      console.log(err)
      return res.status(500).json({
        status: "error",
        data: err
      });
  
    })
  });
}
module.exports.DeliveredOrderByVendor = async function (req, res) {
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
    const order_id = req.body.order_id
    const Products = req.body.Products

    let status = ""
    let images = [];

    
  
    if (!order_id || !vendor_id  || !Array.isArray(Products) || Products.length == 0) {
      return res.status(400).json({message:"vendor id, order id and Courier, AWB, Products are mandatory"})
    
      }
let mappedProds = Products.map((cc)=>{
  if(cc?.checked){
    return {
      ...cc, status:"Delivered", product_id : cc.product_id._id, auto_capture_receiving_date: Date.now()
    }
  } else {
    return {
      ...cc,  product_id : cc.product_id._id
    }
  }
})

        var currentStatus = await bookingDataBase.findOne(
          {
            'vendorData': {
              $elemMatch: {
                'order_id': order_id
              }
            }
          },
          {
            'vendorData.$': 1
          }
        ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
        .populate({path:'vendorData.vendor_id', select:'business_name'});


        var commentDataArray = [];var commentData;
        commentData = {}
        // commentData.comment = `Vendor order status is updated for vendor order id :${order_id} to ${status} `
        commentData.comment = `Vendor Delivered ${mappedProds.filter((cc)=>cc.checked).map((cc)=>cc.product_name).join(", ")} on ${mappedProds.filter((cc)=>cc.checked)[0]?.receiving_date}`
        commentData.by = `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`
        commentData.createDate = Date.now()
        commentDataArray.push(commentData)
        status = mappedProds.every((cc)=>cc.status == "Delivered") ? "Delivered" : "Partially Delivered"
      await bookingDataBase.findOneAndUpdate(  {
      'vendorData.order_id': order_id
    },
    {
      $set: {
        'vendorData.$.status': status,
        'vendorData.$.products': mappedProds
      },
      $push:{ comments: {$each:commentDataArray } }
    },{new: true}).lean()
    .then(async (bookingData) => {
      let venProdCount = 0
      for (let v of bookingData.vendorData){
        if(v.status == "Delivered"){
          venProdCount += v.products.length
        }
        // venProdCount += mappedProds.filter((cc)=>cc.status == "Delivered").length
      }
     status = venProdCount == bookingData.bookingdetail.length ? "Delivered" : "Partially Delivered"
     if(status=='Delivered'){
      await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:status}}).lean()
      .then(async (bookingData) => {
        let smsData = {}
        smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} for ${bookingData.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`;
        
        smsData.mobile = bookingData.userMobile;
       
        common.sendSMS(smsData.text,smsData.mobile);
console.log("SMS SENT")
        count = 0;
          for(j=0;j<bookingData.vendorData.length;j++){
            if(bookingData.vendorData[j].status == 'Delivered'){
                count++
            }
          }
          if(count == bookingData.vendorData.length){
            await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Delivered'}})
            var keys = {
              userName: bookingData.userName,
              bookingId: bookingData.booking_code,
              type: "user",
              template_name: "after delivery feedback mail to user",
              userEmail: bookingData.userEmail,
            };
            common.dynamicEmail(keys);
          }

          var vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))

          // console.log(vendorOrderDetail)
          for(j of vendorOrderDetail){
            for(k of bookingData.bookingdetail){
              if(j.product_id.toString() ==  k.product_id.toString()){
                j.product_images = k.product_images
                console.log('image',k.product_images);
              }
            }

          }
          // console.log(vendorOrderDetail)
          // return res.status(200);

          var orderDetails = {
            // name: bookingData.userName,
            // booking_code: bookingData.booking_code,
            // createDate: bookingData.createDate,
            // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
            products: vendorOrderDetail,
            // address:    
            // bookingData.shipping_address.name + ', ' +
            // bookingData.shipping_address.houseNo+ ', ' +
            // bookingData.shipping_address.street+ ', ' +
            // bookingData.shipping_address.locality+ ', ' +
            // bookingData.shipping_address.city+ ', ' +
            // bookingData.shipping_address.district+ ', ' +
            // bookingData.shipping_address.state+ ', ' +
            // bookingData.shipping_address.pincode+ ', ' +
            // bookingData.shipping_address.country+ ', ' +
            // bookingData.shipping_address.telephone,           
            // paymentStatus: bookingData.payment,

            // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
            // detail_of_recipient,
          };
          var ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
          var orderDate =  new Date(bookingData.createDate).toDateString().split(' ')
          var orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`
    
          var keys = {
            userName: bookingData.userName,
            bookingId: bookingData.booking_code,
            OrderDetail: ProductDetail,
            type: "user",
            template_name: "order delivered mail to user",
            userEmail: bookingData.userEmail,

            orderDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
            orderTotal:bookingData.total_payment,
            shipToName: bookingData.shipping_address.name,
            shipToPhone: bookingData.shipping_address.telephone,
            shippingAddress:
            [bookingData.shipping_address.houseNo,
            bookingData.shipping_address.street,
            bookingData.shipping_address.locality,
            bookingData.shipping_address.city,
            bookingData.shipping_address.district,
            bookingData.shipping_address.state,
            bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
            shippingPin:bookingData.shipping_address.pincode,
          };
          common.dynamicEmail(keys);
          console.log("EMAIL SENT to",bookingData.userEmail)

  
  
      return res.status(200).json({
        message: "ok",
        data: "Status updated successfully",
        code: 1,
        allErrors: [],
        status: "ok",
        response: bookingData,
    })
  
  
    })
    }
     
     else{
      await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:status}})}
        
      return res.status(200).json({
        message: "ok",
        data: "Status updated successfully",
        code: 1,
        allErrors: [],
        status: "ok",
        response: bookingData,
    })
    }).catch((err) => {
      console.log(err)
      return res.status(500).json({
        status: "error",
        data: err
      });
  
    })
  
}
module.exports.DeliveredOrderByVendor2 = async function (req, res) {
  const vendor_id = req.body.vendor_id
  const order_id = req.body.order_id
  const Products = req.body.Products

  let status = ""
  let images = [];

  

  if (!order_id || !vendor_id  || !Array.isArray(Products) || Products.length == 0) {
    return res.status(400).json({message:"vendor id, order id and Courier, AWB, Products are mandatory"})
  
    }
let mappedProds = Products.map((cc)=>{
if(cc?.checked){
  return {
    ...cc, status:"Delivered", product_id : cc.product_id, auto_capture_receiving_date: Date.now()
  }
} else {
  return {
    ...cc,  product_id : cc.product_id
  }
}
})

      var currentStatus = await bookingDataBase.findOne(
        {
          'vendorData': {
            $elemMatch: {
              'order_id': order_id
            }
          }
        },
        {
          'vendorData.$': 1
        }
      ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
      .populate({path:'vendorData.vendor_id', select:'business_name'});


      var commentDataArray = [];var commentData;
      commentData = {}
      // commentData.comment = `Vendor order status is updated for vendor order id :${order_id} to ${status} `
      commentData.comment = `Admin marked Vendor order ${order_id} to Delivered`
      var admin_id = req.decoded.ID;
      var adminData = await Admin.findOne({_id:admin_id},{username:1})
      commentData.by = `Admin ${adminData.username}`
      commentData.createDate = Date.now()
      commentDataArray.push(commentData)
      status = mappedProds.every((cc)=>cc.status == "Delivered") ? "Delivered" : "Partially Delivered"
    await bookingDataBase.findOneAndUpdate(  {
    'vendorData.order_id': order_id
  },
  {
    $set: {
      'vendorData.$.status': status,
      'vendorData.$.products': mappedProds
    },
    $push:{ comments: {$each:commentDataArray } }
  },{new: true}).lean()
  .then(async (bookingData) => {
    let venProdCount = 0
    for (let v of bookingData.vendorData){
      if(v.status == "Delivered"){
        venProdCount += v.products.length
      }
      // venProdCount += mappedProds.filter((cc)=>cc.status == "Delivered").length
    }
   status = venProdCount == bookingData.bookingdetail.length ? "Delivered" : "Partially Delivered"
   console.log("STATUS OF ORDER", status)
   if(status=='Delivered'){
      await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:status}}).lean()
      .then(async (bookingData) => {
        let smsData = {}
        smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} for ${bookingData.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`;
        
        smsData.mobile = bookingData.userMobile;
       
        common.sendSMS(smsData.text,smsData.mobile);
console.log("SMS SENT")
        count = 0;
          for(j=0;j<bookingData.vendorData.length;j++){
            if(bookingData.vendorData[j].status == 'Delivered'){
                count++
            }
          }
          if(count == bookingData.vendorData.length){
            await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Delivered'}})
            var keys = {
              userName: bookingData.userName,
              bookingId: bookingData.booking_code,
              type: "user",
              template_name: "after delivery feedback mail to user",
              userEmail: bookingData.userEmail,
            };
            common.dynamicEmail(keys);
          }

          var vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))

          // console.log(vendorOrderDetail)
          for(j of vendorOrderDetail){
            for(k of bookingData.bookingdetail){
              if(j.product_id.toString() ==  k.product_id.toString()){
                j.product_images = k.product_images
                console.log('image',k.product_images);
              }
            }

          }
          // console.log(vendorOrderDetail)
          // return res.status(200);

          var orderDetails = {
            // name: bookingData.userName,
            // booking_code: bookingData.booking_code,
            // createDate: bookingData.createDate,
            // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
            products: vendorOrderDetail,
            // address:    
            // bookingData.shipping_address.name + ', ' +
            // bookingData.shipping_address.houseNo+ ', ' +
            // bookingData.shipping_address.street+ ', ' +
            // bookingData.shipping_address.locality+ ', ' +
            // bookingData.shipping_address.city+ ', ' +
            // bookingData.shipping_address.district+ ', ' +
            // bookingData.shipping_address.state+ ', ' +
            // bookingData.shipping_address.pincode+ ', ' +
            // bookingData.shipping_address.country+ ', ' +
            // bookingData.shipping_address.telephone,           
            // paymentStatus: bookingData.payment,

            // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
            // detail_of_recipient,
          };
          var ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
          var orderDate =  new Date(bookingData.createDate).toDateString().split(' ')
          var orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`
    
          var keys = {
            userName: bookingData.userName,
            bookingId: bookingData.booking_code,
            OrderDetail: ProductDetail,
            type: "user",
            template_name: "order delivered mail to user",
            userEmail: bookingData.userEmail,

            orderDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
            orderTotal:bookingData.total_payment,
            shipToName: bookingData.shipping_address.name,
            shipToPhone: bookingData.shipping_address.telephone,
            shippingAddress:
            [bookingData.shipping_address.houseNo,
            bookingData.shipping_address.street,
            bookingData.shipping_address.locality,
            bookingData.shipping_address.city,
            bookingData.shipping_address.district,
            bookingData.shipping_address.state,
            bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
            shippingPin:bookingData.shipping_address.pincode,
          };
          common.dynamicEmail(keys);
          console.log("EMAIL SENT to",bookingData.userEmail)

  
  
      return res.status(200).json({
        message: "ok",
        data: "Status updated successfully",
        code: 1,
        allErrors: [],
        status: "ok",
        response: bookingData,
    })
  
  
    })
    }
   else {

     await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:status}})
     console.log("1211- entered else condition")
     return res.status(200).json({
       message: "ok",
       data: "Status updated successfully",
       code: 1,
       allErrors: [],
       status: "ok",
       response: bookingData,
   })
   }
 })
   
  .catch((err) => {
    console.log(err)
    return res.status(500).json({
      status: "error",
      data: err
    });

  })

}

module.exports.assignDriverToMultipleOrderByVendor = async function (req, res) {
  upload(req, res, async function (err) {
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
    const order_ids = req.body.order_ids
    const driver_id = req.body.driver_id
    const status = "Out For Delivery"

     
    var orderDetails
    var ProductDetail 
    var orderDate
    var orderDateParts
    var keys
    var updatedOrders = []
  
    if (!order_ids || !vendor_id || !driver_id) {
      return res.status(400).json({message:"vendor id, order id and driver id are mandatory"})
    
      }
      var commentDataArray = [];var commentData;var currentStatus;
      var oldStatus; 
      for(let order_id of  order_ids){

         currentStatus = await bookingDataBase.findOne(
          {
            'vendorData': {
              $elemMatch: {
                'order_id': order_id
              }
            }
          },
          {
            'vendorData.$': 1
          }
        ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
        .populate({path:'vendorData.vendor_id', select:'business_name'});

        oldStatus = currentStatus.vendorData[0].status;

        if(oldStatus == 'Unacknowledged' || oldStatus == 'Acknowledged' || oldStatus == 'On Hold'){
          updatedOrders.push(order_id);

        commentDataArray = [];
        commentData = {}
        commentData.comment = `Vendor order status is updated for vendor order id :${order_id} to ${status} `
        commentData.by = `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`
        commentData.createDate = Date.now()
        commentDataArray.push(commentData)
  
      await bookingDataBase.findOneAndUpdate(  {
      'vendorData.order_id': order_id
    },
    {
      $set: {
        'vendorData.$.delivery_boy': driver_id,
        'vendorData.$.status': status,
        // 'vendorData.$.order_images': images

      },
      $push:{ comments: {$each:commentDataArray } }
    },{new: true}).lean()
    .then(async (bookingData) => {
      if(bookingData.BookingStatusByAdmin != 'Out For Delivery' ){
        await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Out For Delivery'}})
      }
           
      var vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
      // console.log(vendorOrderDetail)
      for(j of vendorOrderDetail){
        for(k of bookingData.bookingdetail){
          if(j.product_id.toString() ==  k.product_id.toString()){
            j.product_images = k.product_images
          }
        }

      }
      // console.log(vendorOrderDetail)
      // return res.status(200);

      orderDetails = {
        name: bookingData.userName,
        booking_code: bookingData.booking_code,
        // createDate: bookingData.createDate,
        // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
        products: vendorOrderDetail,
        // address:    
        // bookingData.shipping_address.name + ', ' +
        // bookingData.shipping_address.houseNo+ ', ' +
        // bookingData.shipping_address.street+ ', ' +
        // bookingData.shipping_address.locality+ ', ' +
        // bookingData.shipping_address.city+ ', ' +
        // bookingData.shipping_address.district+ ', ' +
        // bookingData.shipping_address.state+ ', ' +
        // bookingData.shipping_address.pincode+ ', ' +
        // bookingData.shipping_address.country+ ', ' +
        // bookingData.shipping_address.telephone,      
        // paymentMethod: bookingData.paymentmethod,
        // paymentStatus: bookingData.payment,
        // gst: bookingData.gst ? bookingData.gst : 0,
        // allGstLists: bookingData.allGstLists,
        // taxType: bookingData.taxType,
        // totalCartPrice: bookingData.totalCartPriceWithoutGST ? bookingData.totalCartPriceWithoutGST : 0,
        // deliveryCharges: bookingData.deliveryCharges ? bookingData.deliveryCharges : 0,
        // adminDiscount: bookingData.adminDiscount ? bookingData.adminDiscount : 0,
        // discountAmount: bookingData.discountAmount ? bookingData.discountAmount : 0,
        // redeemDiscount: bookingData.redeemDiscount ? bookingData.redeemDiscount : 0,
        // referralDiscount: bookingData.referralDiscount ? bookingData.referralDiscount : 0,
        // codCharges: bookingData.codCharges ? bookingData.codCharges : 0,
        // total_payment: bookingData.total_payment ? bookingData.total_payment : 0,
        // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
      };
      ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
      orderDate =  new Date(bookingData.DeliveryDate).toDateString().split(' ')
      orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`

      keys = {
        userName: bookingData.userName,
        // DriverName: currentStatus.vendorData[0].delivery_boy.name || '',
        // DriverMobile: currentStatus.vendorData[0].delivery_boy.mobile || '',
        bookingId: bookingData.booking_code,
        OrderDetail: ProductDetail,
        type: "user",
        template_name: "order out for delivery mail to user",
        userEmail: bookingData.userEmail,

        dlvrDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
        orderTotal:bookingData.total_payment,
        shipToName: bookingData.shipping_address.name,
        shipToPhone: bookingData.shipping_address.telephone,
        shippingAddress:
        [bookingData.shipping_address.houseNo,
        bookingData.shipping_address.street,
        bookingData.shipping_address.locality,
        bookingData.shipping_address.city,
        bookingData.shipping_address.district,
        bookingData.shipping_address.state,
        bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
        shippingPin:bookingData.shipping_address.pincode,

      };
      common.dynamicEmail(keys);
  
 
  
  
    }).catch((err) => {
      return res.status(500).json({
        status: "error",
        data: err
      });
  
    })
   }
  }
    return res.status(200).json({
      message: "ok",
      data: "driver assigned successfully",
      code: 1,
      allErrors: [],
      status: "ok",
      response: updatedOrders,
  })
  });
}

module.exports.updateDetailOfRecepient = async function (req, res) {
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
    const order_id = req.body.order_id
  
    if (!order_id || !vendor_id) {
      return res.status(400).json({message:"vendor id, order id are mandatory"})
    
      }
    const detail_of_recipient =  {
        name: req.body.name,
        phone: req.body.phone,
        relations: req.body.relations,
        delivery_time: req.body.delivery_time,
    
      }
    const status = "Delivered"

  
    var currentStatus = await bookingDataBase.findOne(
      {
        'vendorData': {
          $elemMatch: {
            'order_id': order_id,

          }
        }
      },
      {
        'vendorData.$': 1
      }
    ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
    .populate({path:'vendorData.vendor_id', select:'business_name'});

    var commentDataArray = [];var commentData;
      commentData = {}
      commentData.comment = `Vendor order status is updated for vendor order id :${order_id} to ${status} `
      commentData.by = `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`
      commentData.createDate = Date.now()
      commentDataArray.push(commentData)
      
  

  
      await bookingDataBase.findOneAndUpdate(  {
      'vendorData.order_id': order_id,
      'vendorData.vendor_id':vendor_id

    },
    {
      $set: {
        'vendorData.$.detail_of_recipient': detail_of_recipient,
        'vendorData.$.status': status

      },
      $push:{ comments: {$each:commentDataArray } }

    },{new: true}).lean()
    .then(async (bookingData) => {
        let smsData = {}
        smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} for ${bookingData.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`;
        
        smsData.mobile = bookingData.userMobile;
       
        common.sendSMS(smsData.text,smsData.mobile);

        count = 0;
          for(j=0;j<bookingData.vendorData.length;j++){
            if(bookingData.vendorData[j].status == 'Delivered'){
                count++
            }
          }
          if(count == bookingData.vendorData.length){
            await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Delivered'}})
            var keys = {
              userName: bookingData.userName,
              bookingId: bookingData.booking_code,
              type: "user",
              template_name: "after delivery feedback mail to user",
              userEmail: bookingData.userEmail,
            };
            common.dynamicEmail(keys);
          }

          var vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))

          // console.log(vendorOrderDetail)
          for(j of vendorOrderDetail){
            for(k of bookingData.bookingdetail){
              if(j.product_id.toString() ==  k.product_id.toString()){
                j.product_images = k.product_images
                console.log('image',k.product_images);
              }
            }

          }
          // console.log(vendorOrderDetail)
          // return res.status(200);

          var orderDetails = {
            // name: bookingData.userName,
            // booking_code: bookingData.booking_code,
            // createDate: bookingData.createDate,
            // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
            products: vendorOrderDetail,
            // address:    
            // bookingData.shipping_address.name + ', ' +
            // bookingData.shipping_address.houseNo+ ', ' +
            // bookingData.shipping_address.street+ ', ' +
            // bookingData.shipping_address.locality+ ', ' +
            // bookingData.shipping_address.city+ ', ' +
            // bookingData.shipping_address.district+ ', ' +
            // bookingData.shipping_address.state+ ', ' +
            // bookingData.shipping_address.pincode+ ', ' +
            // bookingData.shipping_address.country+ ', ' +
            // bookingData.shipping_address.telephone,           
            // paymentStatus: bookingData.payment,

            // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
            // detail_of_recipient,
          };
          var ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
          var orderDate =  new Date(bookingData.createDate).toDateString().split(' ')
          var orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`
    
          var keys = {
            userName: bookingData.userName,
            bookingId: bookingData.booking_code,
            OrderDetail: ProductDetail,
            type: "user",
            template_name: "order delivered mail to user",
            userEmail: bookingData.userEmail,

            orderDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
            orderTotal:bookingData.total_payment,
            shipToName: bookingData.shipping_address.name,
            shipToPhone: bookingData.shipping_address.telephone,
            shippingAddress:
            [bookingData.shipping_address.houseNo,
            bookingData.shipping_address.street,
            bookingData.shipping_address.locality,
            bookingData.shipping_address.city,
            bookingData.shipping_address.district,
            bookingData.shipping_address.state,
            bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
            shippingPin:bookingData.shipping_address.pincode,
          };
          common.dynamicEmail(keys);


  
  
      return res.status(200).json({
        message: "ok",
        data: "recepient added successfully",
        code: 1,
        allErrors: [],
        status: "ok",
        response: bookingData,
    })
  
  
    }).catch((err) => {
      return res.status(500).json({
        status: "error",
        data: err
      });
  
    })
}

module.exports.AddOne = function (req, res) {
  function trimRequestBody(reqBody) {
    for (const key in reqBody) {
      if (typeof reqBody[key] === 'string') {
        reqBody[key] = reqBody[key].trim();
      }
    }
  }
  
  // Assuming req.body is your request body object
  trimRequestBody(req.body);
  const {
    business_name,
    owner_name,
    GSTIN,
    email,
    phone,
    alter_phone,
    landline,
    password,
    state,
    city,
    zipcode,
    address,
    deals_into,
    shop_timing,
    pinCodes,
    bankDetails,
    upiId,
    communications_way

  } = req.body
  if(!email || !phone || !password|| !pinCodes || !business_name|| !owner_name){
    return res.status(400).json({message:"Email, Phone, Password, pinCodes, Business Name and Owner Name are mandatory fields!"})
  }
    var error = {};

    const cityName = city.substring(0, 2).toUpperCase();
    const ownerName = owner_name.substring(0, 2).toUpperCase();
    const businessName = business_name.substring(0, 2).toUpperCase();
    let phoneNumber = phone.toString();
    phoneNumber = phoneNumber[phoneNumber.length - 2] + phoneNumber[phoneNumber.length - 1]
    const vendor_unique_id = cityName + businessName + ownerName + phoneNumber
    let emailfilterarr = [{email: req.body.email},{phone:phone}]
    if(GSTIN){
      emailfilterarr.push({GSTIN: GSTIN})
    }
    var emailFilter = { $or:emailfilterarr };


    table.find(emailFilter)
        .exec()
        .then((GetFilter) => {
            if (GetFilter.length > 0) {
                error["email"] = "email or GSTIN already exist";
            }
            var errorArray = Object.keys(error).length;
            if (errorArray > 0) {
                return res.status(400).json({
                    message: "error",
                    data: [error],
                    code: 0,
                });
            } else {
              table.find({vendor_unique_id: vendor_unique_id})
              .exec()
              .then((GetFilter) => {
                  if (GetFilter.length > 0) {
                      error["vendor_unique_id"] = "duplicate vendor id!, please try with different phone number";
                  }
                  var errorArray = Object.keys(error).length;
                  if (errorArray > 0) {
                      return res.status(400).json({
                          message: "error",
                          data: [error],
                          code: 0,
                      });
                  }
                })
                table.create(
                    {
                      business_name,
                      owner_name,
                      GSTIN,
                      email,
                      phone,
                      alter_phone,
                      landline,
                      password,
                      state,
                      city,
                      zipcode,
                      address,
                      deals_into,
                      shop_timing,
                      pinCodes,
                      bankDetails,
                      upiId,
                      vendor_unique_id,
                      communications_way
                    },
                    function (err, data) {
                        if (err) {
                            res.status(400).json(err);
                        } else {
                          var keys = {
                            // vendorName: common.toTitleCase(`${owner_name+'( '+business_name+' )'}`) || '',
                            vendorName: common.toTitleCase(business_name),
                            // userMobile: mobile,
                            type: "vendor",
                            template_name: "new vendor registration mail to vendor",
                            vendorEmail: data.email,
                            UserPassword: data.password,
                            userEmail:data.email                        
                          };
                          common.dynamicEmail(keys);
                          // var params ={}
                          // params.to = email // receiver
                          // params.subject = 'New Vendor Registration'
                          // params.message = `Welcome ${owner_name+'( '+business_name+' )'} to Flora India`
                          // common.sendDynamicEmail(params);
                            res.status(201).json({
                                message: "ok",
                                data: data,
                                code: 1,
                            });
                        }
                    }
                );
            }
        })
        .catch(function (err) {
            res.status(400).json(err);
        });
};

module.exports.UploadVendor = async function (req, res) {
  try{
  // {"vendors_id":"16","vendor_name":"Floral Fragrance (Ahemdabad)","email_address":"floralfrag@gmail.com","first_name":"Randhir","last_name":"Sultania","user_name":"floral","password":"floral@419","mobile":"7484059727","telephone_number":"7940059419","sms_to_number":"9725499419","communications_way":"Email","start_time":"09:42","end_time":"17:41","address":"No GF/4, Akshar Dhara 2 Opp.Dhananjay Tower|Anandnagar Road, Satellite","state":"Gujarat","city":"Ahmadabad City,Ahmedabad","zipcode":"380001,380002,380004,380005,380006,380007,380008,380009,380013,380014,380015,380016,380018,380019,380021,380022,380023,380024,380026,380027,380028,380050,380051,380052,380054,380055,380061,380063,382330,382340,382345,382350,382405,382415,382430,382443,382470,382475,382480,382481,380060","payment_mode":"","created_at":"2022-11-18 04:12:20"},  try{
    for(var i of vendorDataJson){
      var business_name = i.vendor_name;
      var owner_name = i.first_name + " " + i.last_name;
      // var GSTIN = i.vendors_id;
      var email = i.email_address;
      var phone = i.mobile;
      var alter_phone = i.sms_to_number;
      var landline = i.telephone_number;
      var password = i.password;
      var communications_way = i.communications_way;
      var state = i.state;
      var city = i.city;
      // var zipcode = i.vendors_id;
      var address = i.address;
      // var deals_into = i.vendors_id;
      var shop_timing = i.start_time + " - " + i.end_time;
      // var bankDetails = i.vendors_id;
      // var upiId = i.vendors_id;
      var magentoVendorId = i.vendors_id;
      var magentoAccountDetail = i.payment_mode;
      var magentoCreateDate = i.created_at.split(" ")[0]
      var created_at = new Date(magentoCreateDate);
      var pinCodes = [];
      var zips = i.zipcode.split(',');
      for(let j=0;j<zips.length;j++){
        pinCodes.push({
          pincode: +zips[j],
          deliveryCharges:0,
          standardDelivery:true,
          fixedTimeDelivery:true,
          midNightDelivery:true
      })
      }
    
    
    const cityName = city.substring(0, 2).toUpperCase();
    const ownerName = owner_name.substring(0, 2).toUpperCase();
    const businessName = business_name.substring(0, 2).toUpperCase();
    let phoneNumber = phone.toString();
    phoneNumber = phoneNumber[phoneNumber.length - 2] + phoneNumber[phoneNumber.length - 1]
    const vendor_unique_id = cityName + businessName + ownerName + phoneNumber



   
                table.create(
                    {
                      business_name,
                      owner_name,
                      // GSTIN,
                      email,
                      phone,
                      alter_phone,
                      landline,
                      password,
                      state,
                      city,
                      // zipcode,
                      address,
                      // deals_into,
                      shop_timing,
                      pinCodes:pinCodes.filter(key=>key.pincode),
                      // bankDetails,
                      // upiId,
                      vendor_unique_id,
                      communications_way,
                      magentoVendorId,
                      magentoAccountDetail,
                      created_at
                    },
                    function (err, data) {
                        if (err) {
                            res.status(400).json(err);
                        } else {
                   
                        }
                    }
                );
         
   
      }
      return res.status(200).json({message:'data inserted', code:1})
  
  }catch(err) {
      return res.status(500).json({
        status: "error",
        data: err
      });
  
    }
 
}
module.exports.UpdateUploadedVendor = async function (req, res) {
  try{
  // {"vendors_id":"16","vendor_name":"Floral Fragrance (Ahemdabad)","email_address":"floralfrag@gmail.com","first_name":"Randhir","last_name":"Sultania","user_name":"floral","password":"floral@419","mobile":"7484059727","telephone_number":"7940059419","sms_to_number":"9725499419","communications_way":"Email","start_time":"09:42","end_time":"17:41","address":"No GF/4, Akshar Dhara 2 Opp.Dhananjay Tower|Anandnagar Road, Satellite","state":"Gujarat","city":"Ahmadabad City,Ahmedabad","zipcode":"380001,380002,380004,380005,380006,380007,380008,380009,380013,380014,380015,380016,380018,380019,380021,380022,380023,380024,380026,380027,380028,380050,380051,380052,380054,380055,380061,380063,382330,382340,382345,382350,382405,382415,382430,382443,382470,382475,382480,382481,380060","payment_mode":"","created_at":"2022-11-18 04:12:20"},  try{
    var magentoVendorId;
    var pinCodes; 
    var zips;
    var zip;
  for(let i of vendorDataJsonV2){
      magentoVendorId = i.vendors_id;
      pinCodes = [];
      zip = i.zipcode.toString();
      zips = zip.split(',');
      for(let j=0;j<zips.length;j++){
        pinCodes.push({
          pincode: +zips[j],
          deliveryCharges:75,
          standardDelivery:true,
          fixedTimeDelivery:true,
          midNightDelivery:true
      })
      }
 
        await table.findOneAndUpdate({magentoVendorId: magentoVendorId},{$set:{ pinCodes:pinCodes.filter(key=>key.pincode)}});
         
   
      }
      return res.status(200).json({message:'data updated successfully', code:1})
  
  }catch(err) {
      return res.status(500).json({
        status: "error",
        data: err.message
      });
  
    }
 
}

module.exports.GetAll = function (req, res) {
    var skip = req.body.skip || 0;
    var limit = req.body.limit || 5;
    var DataFilter = {}
    if (req.body.business_name){
      DataFilter['business_name'] = {$regex : req.body.business_name, $options: 'i'}
    }
    if (req.body.status){
      DataFilter['status'] = req.body.status;
    }
    if (req.body.email){
      DataFilter['email'] =  {$regex : req.body.email, $options: 'i'}
    }
    if (req.body.phone){
      DataFilter['phone'] =  {$regex : req.body.phone , $options: 'i'}
    }
    if (req.body.zipcode){
      DataFilter['zipcode'] = req.body.zipcode
    }
    if (req.body.city){
      DataFilter['city'] =  {$regex : req.body.city, $options: 'i'}
    }
    if(req.body.AvailablePincode){
      DataFilter = {...DataFilter, pinCodes: {
        $elemMatch: {
          pincode: req.body.AvailablePincode,
        },
      },}
    }
    
    table.count(DataFilter).exec(function (err, count) {
        table
            .find(DataFilter)
            .skip(skip)
            .limit(limit)
            .sort({ _id: -1 })
            .exec(function (err, data) {
                if (err) {
                    res.status(500).json(err);
                } else {
                    res.status(200).json({
                        message: "ok",
                        data: data,
                        count: count,
                        code: 1,
                    });
                }
            });
    });
};

module.exports.DownloadVendorsCsv= function (req, res){
  var skip = req.body.skip || 0;
  var limit = Infinity;
  var DataFilter = {}
  if (req.body.business_name){
    DataFilter['business_name'] = {$regex : req.body.business_name, $options: 'i'}
  }
  if (req.body.status){
    DataFilter['status'] = req.body.status;
  }
  if (req.body.email){
    DataFilter['email'] =  {$regex : req.body.email, $options: 'i'}
  }
  if (req.body.phone){
    DataFilter['phone'] =  {$regex : req.body.phone , $options: 'i'}
  }
  if (req.body.zipcode){
    DataFilter['zipcode'] = req.body.zipcode
  }
  if (req.body.city){
    DataFilter['city'] =  {$regex : req.body.city, $options: 'i'}
  }
  if(req.body.AvailablePincode){
    DataFilter = {...DataFilter, pinCodes: {
      $elemMatch: {
        pincode: req.body.AvailablePincode,
      },
    },}
  }
  
 
 const data=table
          .find(DataFilter)
          .skip(skip)
          .limit(limit)
          .sort({ _id: -1 })
          .exec(function (err, data) {
              if (err) {
                  res.status(500).json(err);
              } else{
              
              
                const csvStringifier = csv({
                  header: [
                   
                    {
                      id: "vendor_unique_id",
                      title: "ID",
                    },
                    {
                      id: "business_name",
                      title: "Store name",
                    },
                    {
                      id: "phone",
                      title: "Phone",
                    },
                   
                    {
                      id: "email",
                      title: "Email",
                    },
                    {
                      id: "city",
                      title: "City",
                    },
                    {
                      id: "created_at",
                      title: "Age",
                    },
                    {
                      id: "status",
                      title: "Status",
                    },
                   
                    
              
                  ],
                    
                });
                  // res.status(200).json({message:'Record(s) found' , data:data, count:count, code: 1});
                  var jsonData = [];
                  for (var i = 0; i < data.length; i++) {
               console.log("rrrrr", data[i])
                  jsonData.push({
                    vendor_unique_id: data[i]?.vendor_unique_id,
                  
                   phone:data[i].phone,
                    email: data[i].email,
                    city:data[i].city,
                    status: data[i].status,
                    created_at: new Date(data[i].created_at).toLocaleDateString("en-GB"),
                 business_name:data[i].business_name
                  });
                }
                // console.log(jsonData);
                  // Write the CSV data
                  const csvData = `${csvStringifier.getHeaderString()}${csvStringifier.stringifyRecords(jsonData)}`;
                          res.setHeader('Content-Type', 'text/csv');
                          res.setHeader('Content-Disposition', `attachment; filename="vendors.csv"`);
                          const stream = Readable.from(csvData);
                          stream.pipe(res);
              
                  // return res.json({data});
              }
          });
  
}


module.exports.GetAllActive = function (req, res) {
    table
        .find({ status: {$in:["Active","Inactive" ]}}, { _id: 1, business_name: 1 })
        .sort({ business_name: 1 })
        // .skip(offset)
        // .limit(count)
        .exec(function (err, data) {
            if (err) {
                res.status(500).json(err);
            } else {
                res.status(200).json({ message: "ok", data: data, code: 1 });
            }
        });
};

module.exports.GetAllVendorForDropdownByAdmin = function (req, res) {
  table
      .find({}, { _id: 1, business_name: 1 })
      .sort({ business_name: "asc" })
      // .skip(offset)
      // .limit(count)
      .exec(function (err, data) {
          if (err) {
              res.status(500).json(err);
          } else {
              res.status(200).json({ message: "ok", data: data, code: 1 });
          }
      });
};

module.exports.GetVendorProfile = function (req, res) {
  const vendor_id = req.decoded.ID
  table.findById(vendor_id).exec(function (err, data) {
      var response = {
          status: 200,
          message: { message: "ok", data: data, code: 1 },
      };
      if (err) {
          response.status = 500;
          response.message = {
              message: "ID not found " + id,
              data: "",
              code: 0,
          };
      } else if (!data) {
          response.status = 404;
          response.message = {
              message: "ID not found " + id,
              data: "",
              code: 0,
          };
      }
      res.status(response.status).json(response.message);
  });
};

module.exports.GetOne = function (req, res) {
    var id = req.body.vendor_id;
    if(!id){
      return res.status(400).json({message:"enter vendor id"})
    }
    table.findById(id).exec(function (err, data) {
        var response = {
            status: 200,
            message: { message: "ok", data: data, code: 1 },
        };
        if (err) {
            response.status = 500;
            response.message = {
                message: "ID not found " + id,
                data: "",
                code: 0,
            };
        } else if (!data) {
            response.status = 404;
            response.message = {
                message: "ID not found " + id,
                data: "",
                code: 0,
            };
        }
        res.status(response.status).json(response.message);
    });
};

module.exports.Update = function (req, res) {
  const {
    phone,
    alter_phone,
    landline,
    password,
    state,
    city,
    zipcode,
    address,
    deals_into,
    shop_timing,
    bankDetails,
    upiId


  } = req.body
    var Id = req.decoded.ID;

         
    var updateData = {
      phone,
      alter_phone,
      landline,
      password,
      state,
      city,
      zipcode,
      address,
      deals_into,
      shop_timing,
      bankDetails,
      upiId


    };
    table.findByIdAndUpdate(
        { _id: Id },
        { $set: updateData },
        {new:true},
        function (err, data) {
            if (err) {
                res.status(500).json({
                    message: "",
                    data: err,
                    code: 0,
                });
            } else {
              var keys = {
                vendorName: common.toTitleCase(data.business_name),
                type: "vendor",
                template_name: "profile update mail to vendor",
                vendorEmail: data.email,
                UserPassword: data.password,
                userEmail:data.email
              };
              common.dynamicEmail(keys);
              // var params ={}
              // params.to = data.email // receiver
              // params.subject = 'Profile Updated'
              // params.message = `Dear ${data.owner_name+'( '+data.business_name+' )'} Your Flora India Profile has been updated`
              // common.sendDynamicEmail(params);
                res.status(200).json({
                    message: "ok",
                    data: data,
                    code: 1,
                });
                return;
            }
        }
    );
    
};

module.exports.UpdateVendorByAdmin = async function (req, res) {
  const {
    business_name,
    owner_name,
    GSTIN,
    email,
    phone,
    alter_phone,
    landline,
    password,
    state,
    city,
    zipcode,
    address,
    deals_into,
    shop_timing,
    pinCodes,
    bankDetails,
    upiId,
    status,
    inactive_reason,
    vendor_type

  } = req.body
    const Id = req.body.vendor_id;
    if(!Id){
      return res.status(400).json({message:"vendor_id is missing"})
    }

         
    const updateData = {
      business_name,
      owner_name,
      GSTIN,
      email,
      phone,
      alter_phone,
      landline,
      password,
      state,
      city,
      zipcode,
      address,
      deals_into,
      shop_timing,
      pinCodes,
      bankDetails,
      upiId,
      status,
      inactive_reason,
      vendor_type
    };
    var check = false;
    await table.findOne({email},{_id:1})
    .then(data=> {if( data && data?._id != Id){
      check = true
    } });
    if(check){
      return res.status(400).json({message:"This email ID is associated with another vendor",error:'error'})

    }
    await table.findByIdAndUpdate(
        { _id: Id },
        { $set: updateData },
        {new:true},
        function (err, data) {
            if (err) {
                res.status(500).json({
                    message: "",
                    data: err,
                    code: 0,
                });
            } else {
              var keys = {
                vendorName: common.toTitleCase(data.business_name),
                type: "vendor",
                template_name: "profile update mail to vendor",
                vendorEmail: data.email,
                UserPassword: data.password,
                userEmail:data.email
            
              };
              common.dynamicEmail(keys);
              // var params ={}
              // params.to = data.email // receiver
              // params.subject = 'Profile Updated'
              // params.message = `Dear ${data.owner_name+'( '+data.business_name+' )'} Your Flora India Profile has been updated`
              // common.sendDynamicEmail(params);

                res.status(200).json({
                    message: "ok",
                    data: data,
                    code: 1,
                });
                return;
            }
        }
    );
    
};

module.exports.UpdateVendorStatusByAdmin = function (req, res) {
  const {
  status,
  vendor_id,
  inactive_reason,

  } = req.body
    if(!vendor_id){
      return res.status(400).json({message:"vendor_id is missing"})
    }
    var updatedData = {}
    updatedData.status = status;
    if(inactive_reason){
      updatedData.inactive_at = new Date()
      updatedData.inactive_reason = inactive_reason
    }

         

    table.findByIdAndUpdate(
        { _id: vendor_id },
        { $set: updatedData},
        {new:true},
        function (err, data) {
            if (err) {
                res.status(500).json({
                    message: "",
                    data: err,
                    code: 0,
                });
            } else {
                res.status(200).json({
                    message: "ok",
                    data: data,
                    code: 1,
                });
                return;
            }
        }
    );
    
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

module.exports.Login = function (req, res) {

    var email = req.body.email.trim();
    var password = req.body.password.trim();
    if (email && password) {
        table.findOne({ email: email, password: password, status:{$in:["Active","Inactive" ]} })
        .lean()
        .exec(function (err, vendor) {
          if (err) {
            res.status(404).json(err);
            return;
          } else if (!vendor) {
            res.status(404).json({ message: "Invalid credentials !" });
            return;
          } else {
            let token = jwt.sign({ ID: vendor._id }, "hyhelrtmfhosidfyfohr", {
              expiresIn: "1w", // expires in 24 hours
            });
            return res.status(200).json({ ...vendor, token });
          }
        });
    } else {
      res
        .status(404)
        .json({ message: "Please send the both key email and password!" });
    }
  }


module.exports.ForgetPassword = async function (req, res) {
    var email = req.body.email.trim();
    if (!email) {
        return res
        .status(404)
        .json({ message: "Please send the email!" });
    }

    var user = await table.findOne({ email: email, status: {$in:["Active","Inactive" ]} })
    if (!user){
        return res
        .status(404)
        .json({ message: "invalid email !" });
    }
    const pageLink = `http://13.127.113.44:4000/reset-password/${user._id}`;
    const currentTime = new Date();
    const newTime = new Date(currentTime.getTime() + 10 * 60 * 1000); // Add 10 
    await table.findOneAndUpdate({ email: email, forgetPasswordExp: newTime})


    let transporter = nodemailer.createTransport({
      host: "smtp.mail.us-west-2.awsapps.com",
      port: 465, // Use port 465 for secure SSL connection
      secure: true,
      auth: {
        user: "orders@seacatchindia.com", // generated ethereal user
        pass: "FLORA@eok#65s", // generated ethereal password
      },
    });
//   let hostUrl = settings.weblink.split("/#/")[0];
  transporter.sendMail(
    {
      from: '"seacatchindia" <orders@seacatchindia.com>',      to: `${req.body.email}`, // receiver
      bcc: 'info@seacatchindia.com',
      subject: "please update your password",
      html: `<a href="${pageLink}">click here to change password</a>`, // body
    },
    function (error, response) {
      if (error) {
        MailLogger &&
          MailLogger.info(JSON.stringify(error), "Mail not sent by gmail");
      } else {
        MailLogger &&
          MailLogger.info(JSON.stringify(response), "Mail sent by gmail");
      }
      MailLogger && MailLogger.info("transporter close");
      transporter.close();
    }
  );
  return res.status(200).json({message:"Link has been sent"});
}

module.exports.UpdatePassword = async function (req, res) {
    var vendor_id = req.body.vendor_id.trim();;
    var password = req.body.password.trim();
    if(!vendor_id || ! password){
        return res
        .status(404)
        .json({ message: "Please send the both key Id and password!" });

    }

    var user = await table.findOne({ _id : vendor_id, status: {$in:["Active","Inactive" ]} })
    if (!user){
        return
    }
    if (new Date() > user.forgetPasswordExp ){
        return res.status(400).json({
            message: "This Link has been expired, please request again"
        })
    }

    await table.findOneAndUpdate({_id: vendor_id},{ password: password })
    .lean()
    return res.status(200).json({message:"Your Password has been updated!"})

  }

  module.exports.BulkUpdateByVendor = async function(req,res) {
      const vendor_id = mongoose.Types.ObjectId(req.decoded.ID)
      const order_ids = req.body.order_ids;
      const driver_id = req.body.driver_id
      const status = req.body.status
      var count;
      var vendorOrderDetail, detail_of_recipient, ProductDetail, keys;
  
      
      if (!order_ids || order_ids.length<1 || !vendor_id ) {
        return res.status(400).json({message:"vendor id, order ids  are mandatory"})
        
        }
      var currentStatus,currentOldStatus;
      for(i=0;i<order_ids.length;i++){
        currentStatus = await bookingDataBase.findOne(
          {
            'vendorData': {
              $elemMatch: {
                'order_id': order_ids[i]
              }
            }
          },
          {
            'vendorData.$': 1
          }
        ).populate({path:'vendorData.delivery_boy', select:'name mobile'})
        .populate({path:'vendorData.vendor_id', select:'business_name'});


        var commentDataArray = [];var commentData; var orderDate; var orderDateParts;
        commentData = {}
        commentData.comment = `Vendor order status is updated for vendor order id :${order_ids[i]} to ${status} `
        commentData.by = `Vendor ${currentStatus.vendorData[0].vendor_id.business_name}`
        commentData.createDate = Date.now()
        commentDataArray.push(commentData)
        // $push:{ comments: {$each:commentDataArray } }
        currentOldStatus = currentStatus.vendorData[0].status
        console.log('currentStatus',currentOldStatus);
        if(currentOldStatus == 'Acknowledged' && status == 'Unacknowledged' ){
          continue;
        }else if(currentOldStatus == 'Out For Delivery' && (status == 'Unacknowledged' || status == 'Acknowledged') ){
          continue;
        }else if(currentOldStatus == 'Delivered' && (status == 'Unacknowledged' || status == 'Acknowledged' || status == 'On Hold' || status == 'Out For Delivery') ){
          continue;
        }
        await bookingDataBase.findOneAndUpdate( {
          'vendorData.order_id': order_ids[i],
          'vendorData.vendor_id':vendor_id

          
        },
        [
          {
            $set: {
              vendorData: {
                $map: {
                  input: "$vendorData",
                  as: "vd",
                  in: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$$vd.order_id", order_ids[i]] },
                          { $eq: ["$$vd.vendor_id", vendor_id] }
                        ]
                      },
                      {
                        $mergeObjects: ["$$vd", { status: status }]
                      },
                      "$$vd"
                    ]
                  }
                }
              }
            }
          },
          {
            $addFields: {
              comments: {
                $concatArrays: ["$comments", commentDataArray]
              }
            }
          }
        ],
        { new: true }
      
      )
    
        .then(async (bookingData) => {
      
          if (req.body.status == 'Acknowledged'){
      
            common.reduceQtyFormproductAndInventory(bookingData._id,req.decoded.ID);
            count = 0;
            for(j=0;j<bookingData.vendorData.length;j++){
              if(bookingData.vendorData[j].status == 'Acknowledged'){
                if(bookingData.vendorData[j].order_id!=order_ids[i] && bookingData.bookingdetail.length == bookingData.vendorData.products)  {

                  count++
                }
              }
            }
            if((count+1) == bookingData.vendorData.filter((o) => 
              o.status === 'Acknowledged' || o.status === 'Out For Delivery' || o.status === 'Delivered'
            ).length  ){
              await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Acknowledged'}})
            }
            
          }
          if(req.body.status == 'Delivered'){

            let smsData = {}
            smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} for ${bookingData.DeliveryDate.toDateString()} has been Delivered. seacatchindia.com- CGSPL`;
            
            smsData.mobile = bookingData.userMobile;
           
            common.sendSMS(smsData.text,smsData.mobile);


            count = 0;
              for(j=0;j<bookingData.vendorData.length;j++){
                if(bookingData.vendorData[j].status == 'Delivered'){
                    count++
                }
              }
              if(count == bookingData.vendorData.length){
                await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Delivered'}})
                var keys = {
                  userName: bookingData.userName,
                  bookingId: bookingData.booking_code,
                  type: "user",
                  template_name: "after delivery feedback mail to user",
                  userEmail: bookingData.userEmail,
                };
                common.dynamicEmail(keys);
              }

               vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
               detail_of_recipient = JSON.parse(JSON.stringify(currentStatus.vendorData[0].detail_of_recipient))
    
              // console.log(vendorOrderDetail)
              for(j of vendorOrderDetail){
                for(k of bookingData.bookingdetail){
                  if(j.product_id.toString() ==  k.product_id.toString()){
                    j.product_images = k.product_images
                    console.log('image',k.product_images);
                  }
                }
    
              }
              // console.log(vendorOrderDetail)
              // return res.status(200);
    
               orderDetails = {
                // name: bookingData.userName,
                // booking_code: bookingData.booking_code,
                // createDate: bookingData.createDate,
                // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
                products: vendorOrderDetail,
                // address:    
                // bookingData.shipping_address.name + ', ' +
                // bookingData.shipping_address.houseNo+ ', ' +
                // bookingData.shipping_address.street+ ', ' +
                // bookingData.shipping_address.locality+ ', ' +
                // bookingData.shipping_address.city+ ', ' +
                // bookingData.shipping_address.district+ ', ' +
                // bookingData.shipping_address.state+ ', ' +
                // bookingData.shipping_address.pincode+ ', ' +
                // bookingData.shipping_address.country+ ', ' +
                // bookingData.shipping_address.telephone,                      
                // paymentStatus: bookingData.payment,
    
                // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
                // detail_of_recipient,
              };
               ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
               orderDate =  new Date(bookingData.createDate).toDateString().split(' ')
               orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`
     
               keys = {
                userName: bookingData.userName,
                bookingId: bookingData.booking_code,
                OrderDetail: ProductDetail,
                type: "user",
                template_name: "order delivered mail to user",
                userEmail: bookingData.userEmail,

                orderDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
                orderTotal:bookingData.total_payment,
                shipToName: bookingData.shipping_address.name,
                shipToPhone: bookingData.shipping_address.telephone,
                shippingAddress:
                [bookingData.shipping_address.houseNo,
                bookingData.shipping_address.street,
                bookingData.shipping_address.locality,
                bookingData.shipping_address.city,
                bookingData.shipping_address.district,
                bookingData.shipping_address.state,
                bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
                shippingPin:bookingData.shipping_address.pincode,
              };
              common.dynamicEmail(keys);
    

          }
          if(req.body.status == 'Out For Delivery'){
                if(bookingData.BookingStatusByAdmin != 'Out For Delivery'){
                  await bookingDataBase.findOneAndUpdate( {_id:bookingData._id},{$set:{BookingStatusByAdmin:'Out For Delivery'}})
                }

                let smsData = {}
                smsData.text = `Dear ${bookingData.userName}, Your Order ${bookingData.booking_code} is Out for Delivery and we will confirm once it is Delivered. seacatchindia.com - CGSPL`;
        
                smsData.mobile = bookingData.userMobile;
               
                common.sendSMS(smsData.text,smsData.mobile);


                vendorOrderDetail = JSON.parse(JSON.stringify(currentStatus.vendorData[0].products))
                // console.log(vendorOrderDetail)
                for(j of vendorOrderDetail){
                  for(k of bookingData.bookingdetail){
                    if(j.product_id.toString() ==  k.product_id.toString()){
                      j.product_images = k.product_images
                      console.log('image',k.product_images);
                    }
                  }
    
                }
                // console.log(vendorOrderDetail)
                // return res.status(200);
    
                 orderDetails = {
                  // name: bookingData.userName,
                  // booking_code: bookingData.booking_code,
                  // createDate: bookingData.createDate,
                  // BookingStatusByAdmin: bookingData.BookingStatusByAdmin,
                  products: vendorOrderDetail,
                  // address:    
                  // bookingData.shipping_address.name + ', ' +
                  // bookingData.shipping_address.houseNo+ ', ' +
                  // bookingData.shipping_address.street+ ', ' +
                  // bookingData.shipping_address.locality+ ', ' +
                  // bookingData.shipping_address.city+ ', ' +
                  // bookingData.shipping_address.district+ ', ' +
                  // bookingData.shipping_address.state+ ', ' +
                  // bookingData.shipping_address.pincode+ ', ' +
                  // bookingData.shipping_address.country+ ', ' +
                  // bookingData.shipping_address.telephone,      
                  // paymentMethod: bookingData.paymentmethod,
                  // paymentStatus: bookingData.payment,
                  // gst: bookingData.gst ? bookingData.gst : 0,
                  // allGstLists: bookingData.allGstLists,
                  // taxType: bookingData.taxType,
                  // totalCartPrice: bookingData.totalCartPriceWithoutGST ? bookingData.totalCartPriceWithoutGST : 0,
                  // deliveryCharges: bookingData.deliveryCharges ? bookingData.deliveryCharges : 0,
                  // adminDiscount: bookingData.adminDiscount ? bookingData.adminDiscount : 0,
                  // discountAmount: bookingData.discountAmount ? bookingData.discountAmount : 0,
                  // redeemDiscount: bookingData.redeemDiscount ? bookingData.redeemDiscount : 0,
                  // referralDiscount: bookingData.referralDiscount ? bookingData.referralDiscount : 0,
                  // codCharges: bookingData.codCharges ? bookingData.codCharges : 0,
                  // total_payment: bookingData.total_payment ? bookingData.total_payment : 0,
                  // deliverySlot: bookingData.deliverySlot ? bookingData.deliverySlot : null,
                };
                 ProductDetail = await common.OrderOutForDeliveryDetails(orderDetails);
                 orderDate =  new Date(bookingData.DeliveryDate).toDateString().split(' ')
                 orderDateParts = `${orderDate[0] + ', ' + orderDate[1] +'. '+ orderDate[2] + ', '+ orderDate[3]}`
  
    
                 keys = {
                  userName: bookingData.userName,
                  // DriverName: currentStatus.vendorData[0].delivery_boy.name,
                  // DriverMobile: currentStatus.vendorData[0].delivery_boy.mobile,
                  bookingId: bookingData.booking_code,
                  OrderDetail: ProductDetail,
                  type: "user",
                  template_name: "order out for delivery mail to user",
                  userEmail: bookingData.userEmail,

                  dlvrDate: orderDateParts, //moment(bookingData.createDate).format('DD/MM/YYYY'), //bookingData.createDate.toDateString(),
                  orderTotal:bookingData.total_payment,
                  shipToName: bookingData.shipping_address.name,
                  shipToPhone: bookingData.shipping_address.telephone,
                  shippingAddress:
                  [bookingData.shipping_address.houseNo,
                  bookingData.shipping_address.street,
                  bookingData.shipping_address.locality,
                  bookingData.shipping_address.city,
                  bookingData.shipping_address.district,
                  bookingData.shipping_address.state,
                  bookingData.shipping_address.country].filter((cc)=>cc).join(', '),
                  shippingPin:bookingData.shipping_address.pincode,
                };
                common.dynamicEmail(keys);
    
          }
          
    
        }).catch((err) => {
          return res.status(500).json({
            status: "error",
            data: err
          });
      
        })
      }

    return res.status(200).json({
      message: "ok",
      data: "order updated successfully",
      code: 1,
      allErrors: [],
      status: "ok",
      response: order_ids,
  })
  }
  
  
  module.exports.PrintOrder = async function (req, res){
    const DataFilter = {}
  
    const order_ids = req.body.order_ids;
    const vendor_id = mongoose.Types.ObjectId(req.decoded.ID);
    console.log(vendor_id);
    if(!order_ids || order_ids.length<1){
      return res.status(400).json({message:'please select order ids',err:'error'})
    }
try{
    const data = await bookingDataBase.aggregate([
      // Stage 1: Match, Skip, and Limit
      // { $match: DataFilter },
      // { $skip: skip },
      // { $limit: limit },
      {$unwind: '$vendorData' },

      {$match: {'vendorData.order_id': {$in:order_ids},'vendorData.vendor_id':vendor_id}},

      {$unwind: '$vendorData.products' },
      {
        $lookup: {
          from: 'drivers',
          localField: 'vendorData.delivery_boy',
          foreignField: '_id',
          as: 'driverData',
        },
      },

      {$group:{
        _id:'$vendorData.order_id',
        vendor_desc:{$push:'$vendorData.products.vendor_desc'},
        shipping_address: {$first:'$shipping_address'},
        deliveryBoy: {$first:'$driverData.name'},
        orderStatus: {$first:'$vendorData.status'},
        deliveryDate: {$first:'$DeliveryDate'},
        deliverySlot: {$first:'$deliverySlot'},
        vendor_total_order_value:{$first:'$vendorData.vendor_total_order_value'},
        ticketIds:{$first:'$ticketIds'}
      }},


      {
        $addFields: {
          shippingAddress: {
            $concat: [
              '$shipping_address.name',' ',
              '$shipping_address.houseNo',' ',
              '$shipping_address.street',' ',
              '$shipping_address.locality',' ',
              '$shipping_address.city',' ',
              '$shipping_address.district',' ',
              '$shipping_address.state',' ',
              { $toString: '$shipping_address.pincode' },' ',
              '$shipping_address.country',' ',
              '$shipping_address.telephone',' ',
            ]
          }
        }
      },
    
   
    
      // Stage 3: Project to Include Desired Fields and Exclude _id
      {
        $project: {
          _id: 1, // Exclude _id from the output
          vendor_desc: 1,
          shippingAddress: 1,
          deliveryBoy: 1,
          orderStatus: 1,
          deliveryDate: {
            $dateToString: {
              // format: "%d-%m-%Y %H:%M:%S",
              format: "%d-%m-%Y",
              date: "$deliveryDate" // Replace with your actual date field
            }
          },
          deliverySlot:1,
          vendor_total_order_value:1,
          ticketIds:1
      
   
  
        },
      },
    ]);
    var file_Name = 'order_print'
    var report = file_Name + ".csv";
  
    const csvStringifier = csv({
      header: [
        {
          id: "orderNo",
          title: "Order No.",
        },
        {
          id: "address",
          title: "Address",
        },
        {
          id: "items",
          title: "Items",
        },
        {
          id: "deliveryMan",
          title: "Delivery Man",
        },
        {
          id: "status",
          title: "Status",
        },
        {
          id: "deliveryDate",
          title: "Delivery Date",
        },
        {
          id: "deliverySlot",
          title: "Delivery Type",
        },
        {
          id: "vendor_total_order_value",
          title: "Price",
        },
        {
          id: "ticketIds",
          title: "Tickets",
        },
  
      ],
        
    });
  
    var $,htmlString,parsedHtml,str;
        
    var jsonData = [];
    for (var i = 0; i < data.length; i++) {
      str = '';
console.log("&&&&&&&&&&", data[i])
    console.log(data[i].vendor_desc);
    for(j=0;j<data[i].vendor_desc.length;j++){
      htmlString = data[i].vendor_desc[j]
      if(htmlString){
        $ = cheerio.load(htmlString);
        parsedHtml = $('p').text();
        str += parsedHtml + ' , ';
  
      }else{
        str +=  ' , ';
      }


    }
  //   htmlString = data[i].vendor_desc.join(',')
  // // Load the HTML string with cheerio
  //   $ = cheerio.load(htmlString);

// Now you can work with the parsed HTML using jQuery-like syntax
    // parsedHtml = $('p').text();
    // console.log(parsedHtml)

    jsonData.push({
      orderNo: data[i]._id,
      address: data[i].shippingAddress,
      items: str,
      deliveryMan: data[i].deliveryBoy,
      status: data[i].orderStatus,
      deliveryDate: data[i].deliveryDate,
      deliverySlot: data[i].deliverySlot,
      vendor_total_order_value:data[i].vendor_total_order_value,
      ticketIds:data[i].ticketIds
  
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
}catch(err){
  return res.status(500).json({
    err:err.message
  })
}
  
  
  
  
  
  
  }

  module.exports.vendorCredentialCheck = async function (req, res) {
    var skip = req.body.skip || 0;
    var limit = req.body.limit || 5;
    if(!req.body.GSTIN && !req.body.email && !req.body.phone){
        return res.status(200).json({
          message: "ok",
          data: false,
          code: 1,
      });
    }
    var DataFilter = {}
    if (req.body.GSTIN){
      DataFilter['GSTIN'] = req.body.GSTIN.trim()
    }
    if (req.body.email){
      DataFilter['email'] = req.body.email.trim()
    }
    if (req.body.phone){
      DataFilter['phone'] =   req.body.phone.trim()
    }

    
    const data = await table.count(DataFilter);
    if(data>0){
      return res.status(200).json({
        message: "ok",
        data: true,
        code: 1,
    });
    }else{
      return res.status(200).json({
        message: "ok",
        data: false,
        code: 1,
    });
    }
        


};
  