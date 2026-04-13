var mongoose = require("mongoose");
var table = mongoose.model("payout");
var multer = require("multer");
var common = require("../../common");
var OnOffDataBase = mongoose.model("email_sms_on_off");
var Admin = mongoose.model("admin");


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


module.exports.AddOne = function (req, res) {
  upload(req, res, async function (err) {
    let images = []
      for (var j = 0; j < req.files.length; j++) {
        if (req.files[j].fieldname === "documents") {
          images.push( req.files[j].filename );
        }
  

    }

    table.create(
      {
        remark: req.body.remark,
        amount: req.body.amount,
        session: req.body.session,
        order_nos: req.body.order_nos,
        // status: 'Pending',
        documents: images,
        vendor_id: req.decoded.ID,

      })
      .then(async edata=>{
        const data = await table.findOne({_id:edata._id}).populate({path:'vendor_id', select:'business_name owner_name vendor_unique_id'})
        let notifs = await OnOffDataBase.findOne({}).lean();
        let vendor_invoice_raised = notifs.vendor_invoice_raised;



        let users = await Admin.find({ user_role: { $in: vendor_invoice_raised.admin_roles } }, { username: 1, email: 1 }).lean();

        if (vendor_invoice_raised.admin_email) {
          for (var i = 0; i < users.length; i++) {
            var keys = {
              // PaymentMessage: `Vendor Name: ${data.vendor_id.business_name}, </br> Unique Vendor id: ${data.vendor_id.vendor_unique_id}, </br> For Session: ${data.session}, </br> Order No's: ${data.order_nos}, </br> For Amount:  ${data.amount}.</br>`,
              type: "admin",
              staticBy: 'byVendor',
              template_name: "vendor invoice raised mail to account team",
              adminEmail: users[i].email,
              vendorName: data.vendor_id.business_name,
              paymentSession: data.session 
              // adminName: common.toTitleCase(users[i].username),
            };
            await common.dynamicEmail(keys);

          }
        }

          // var params ={}
          // params.to = "ishwer.sharma@tech9logy.in" // account team receiver
          // params.subject = `New Invoice Raised By Vendor ${data.vendor_id.business_name} with unique vendor id ${data.vendor_id.vendor_unique_id}`
          // params.message = `New payment request raised by vendor ${data.vendor_id.business_name} with unique vendor id ${data.vendor_id.vendor_unique_id} for session: ${data.session} and order no's: ${data.order_nos}. For Amount of  ${data.amount}.`
          // common.sendDynamicEmail(params);
          return res.status(200).json({ message: "ok", data: data, code: 1 });

      })
      .catch(err=>{
        return res.status(400).json({
          message: "error",
          data: err.message,
          code: 0,
        });
      })


     
  
  });
}

module.exports.Update = function (req, res) {
  upload(req, res, async function (err) {
    let adminUpload = '';

      if (req.files.length>0 && req.files[0].fieldname === "adminUpload") {
        adminUpload =  req.files[0].filename;
      }

  var Id = req.body._id;
  if(!Id){
    return res.status(404).json({message:"id is mandatory"})
  }
  // if(!req.body.status){
  //   return res.status(404).json({message:"Status is mandatory"})
  // }

    var updateData =  {
      status: req.body.status,
      delayCancelReason: req.body.delayCancelReason,
      txnDetail: req.body.txnDetail,
      adminUpload
    };
    table.findOneAndUpdate({ _id: Id }, { $set: updateData }, {new:true} ).populate({path:'vendor_id', select:'email owner_name business_name'})
    .then(async data=>{
        if(req.body.status.trim() == 'Paid'){
          var keys = {
            // vendorName: common.toTitleCase(`${data.vendor_id.owner_name+'( '+data.vendor_id.business_name+' )'}`) || '',
            vendorName: common.toTitleCase(data.vendor_id.business_name),
            // userMobile: mobile,
            type: "vendor",
            // PaymentMessage: `session: ${data.session}, </br> order no's: ${data.order_nos}, </br> Amount ${data.amount}, </br> txnID: ${data.txnDetail}</br>`,
            template_name: "payment alert mail to vendor",
            vendorEmail: data.vendor_id.email,
            invoiceNumber:data.invoiceNo,
            paymentSession:data.session,
            amount:data.amount
        
          };
          common.dynamicEmail(keys);
          // var params ={}
          // params.to = data.vendor_id.email // receiver
          // params.subject = 'Payment Alert'
          // params.message = `To your payment request for  by Flora India`
          // common.sendDynamicEmail(params);
        }
        res.status(200).json({ message: "ok", data: "", code: 1 });
        return;
      }).catch((err) => {
        res.status(500).json({ message: "", data: err.message, code: 0 });
      })
  });
}

module.exports.GetAll = function (req, res) {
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



  var DataFilter = {vendor_id:req.decoded.ID};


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
  if (req.body.session) {
    DataFilter["session"] = req.body.session;
  }
  
  if (req.body.status) {
    DataFilter["status"] = req.body.status;
  }

  // if (req.body.vendor_id) {
  //   DataFilter["vendor_id"] = mongoose.Types.ObjectId(vendor_id)
  // }

  table
    .find(DataFilter)
    .count()
    .exec(function (err, count) {
      table
        .find(DataFilter)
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

module.exports.GetAllByAdmin = function (req, res) {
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



  var DataFilter = {};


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
  if (req.body.status) {
    DataFilter["status"] = req.body.status;
  }
  if (req.body.session) {
    DataFilter["session"] = req.body.session;
  }

  if (req.body.vendor_id) {
    DataFilter["vendor_id"] = mongoose.Types.ObjectId(req.body.vendor_id)
  }

  table
    .find(DataFilter)
    .count()
    .exec(function (err, count) {
      table
        .find(DataFilter)
        .populate({
          path: 'vendor_id',
          select: 'business_name' // Specify the fields you want to populate
        })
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

module.exports.DeleteOne = function (req, res) {
  var Id = req.body._id;
  table.findByIdAndRemove(Id).exec(function (err, data) {
    if (err) {
      res.status(404).json({ message: "error", data: err, code: 0 });
    } else {
      res.status(200).json({ message: "ok", data: "", code: 1 });
      return;
    }
  });
};
