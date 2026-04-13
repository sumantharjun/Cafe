var mongoose = require("mongoose");
var table = mongoose.model("email_templates");
var Settings = mongoose.model("settings");
var common = require("../../common");

module.exports.AddOne = function (req, res) {
  var {template_name, email_subject, email_text} = req.body

  if (template_name == "" || !template_name || template_name == undefined || template_name == null) {
    common.formValidate("template_name", res);
    return false;
  }
  if (email_subject == "" || !email_subject || email_subject == undefined || email_subject == null) {
    common.formValidate("email_subject", res);
    return false;
  }
  if (email_text == "" || !email_text || email_text == undefined || email_text == null) {
    common.formValidate("email_text", res);
    return false;
  }
  var Filter = { name: req.body.template_name };
  var error = {};
  table
    .find(Filter)
    .exec()
    .then((GetFilter) => {
      // if (GetFilter.length > 0) {
      //   error["template_name"] = "template_name already exist";
      // }
      var errorArray = Object.keys(error).length;
      if (errorArray > 0) {
        return res.status(400).json({
          message: "error",
          data: [error],
          code: 0,
        });
      } else {
        table.create(
          {
            template_name: req.body.template_name,
            email_subject: req.body.email_subject,
            email_text: req.body.email_text,
            status: req.body.status,
          },
          function (err, data) {
            if (err) {
              //console.log("Error creating");
              res.status(400).json(err);
            } else {
              console.log("created!", data);
              res.status(200).json({ message: "ok", data: data, code: 1 });
            }
          }
        );
      }
    })
    .catch(function (err) {
      res.status(400).json(err);
    });
};

module.exports.GetAll = function (req, res) {
  // console.log('GET the users');
  //console.log(req.body);

  var skip = 0;
  var limit = 0;
  var maxCount = 50;

  if (req.body && req.body.skip) {
    skip = parseInt(req.body.skip);
  }

  if (req.body && req.body.limit) {
    limit = parseInt(req.body.limit);
  }

  if (limit > maxCount) {
    res.status(400).json({
      message: "Count limit of " + maxCount + " exceeded",
    });
    return;
  }
  table.count().exec(function (err, count) {
    table
      .find()
      .skip(skip)
      .limit(limit)
      .sort({ template_name: 1 })
      .exec(function (err, data) {
        if (err) {
          res.status(500).json(err);
        } else {
          //console.log("Found data", data.length);
          res
            .status(200)
            .json({ message: "ok", data: data, count: count, code: 1 });
        }
      });
  });
};
module.exports.GetOne = function (req, res) {
  table
    .findOne({ template_name: req.body.template_name })
    .exec(function (err, data) {
      if (err) {
        res.status(500).json(err);
      } else {
        res
          .status(200)
          .json({ message: "ok", data: data, code: 1 });
      }
    });
};
module.exports.GetActiveOne = function (req, res) {
  table
    .findOne({ template_name: req.body.template_name, status: true })
    .lean()
    .exec(function (err, data) {
      if (data) {
        //get static email message body
        var message = data.email_text;
        //make static to dynamic email message body
        message = message.replace(/##user_name##/g, "chitra singh");
        var params = {
          to: "chitra@mailinator.com",
          subject: data.email_subject,
          message: message,
        };
        common.sendDynamicEmail(params, function (error, emailStatus) {
          if (error) {
            res.json({
              status: 0,
              code: 200,
              type: "other",
              message: "Mail sending fail.",
            });
          } else {
            res.json({
              status: 1,
              code: 200,
              type: "success",
              message: "Mail send successfull.",
            });
          }
        });
      } else {
        console.log(err);
        res.status(200).json({
          message: "error",
          data: "Oops! something went wrong.",
          code: 0,
        });
      }
    });
};

module.exports.Update = function (req, res) {
  var _id = req.body._id;
  var {_id, template_name, email_subject, email_text, status} = req.body

  if (_id == "" || !_id || _id == undefined || _id == null) {
    common.formValidate("_id", res);
    return false;
  }
  if (template_name == "" || !template_name || template_name == undefined || template_name == null) {
    common.formValidate("template_name", res);
    return false;
  }
  if (email_subject == "" || !email_subject || email_subject == undefined || email_subject == null) {
    common.formValidate("email_subject", res);
    return false;
  }
  if (email_text == "" || !email_text || email_text == undefined || email_text == null) {
    common.formValidate("email_text", res);
    return false;
  }
  var Filter = { template_name: req.body.template_name };
  var error = {};
  table
    .find(Filter)
    .exec()
    .then((GetFilter) => {
      if (GetFilter.length > 0) {
        if (GetFilter[0]._id != _id) {
          error["template_name"] = "template_name alreday exist";
        }
      }
      var errorArray = Object.keys(error).length;
      console.log(errorArray)
      if (errorArray > 0) {
        return res.status(400).json({
          message: "error",
          data: [error],
          code: 0,
        });
      } else {
        table.findById(_id).exec(function (err, data) {
          if (err) {
            res.status(404).json({ message: "err", data: err, code: 0 });
            return;
          } else if (!data) {
            res.status(404).json({
              message: "id not found in the database",
              data: "",
              code: 0,
            });
            return;
          }

          var updateData = {
            template_name: req.body.template_name,
            email_subject: req.body.email_subject,
            email_text: req.body.email_text,
            status: req.body.status,
          };
          table.update({ _id: _id }, { $set: updateData }, function (err, data) {
            if (err) {
              res.status(500).json({ message: "error", data: err, code: 0 });
            } else {
              res.status(200).json({ message: "ok", data: "", code: 1 });
              return;
            }
          });
        });
      }
    })
    .catch(function (err) {
      console.log(err)
      res.status(400).json(err);
    });
};

module.exports.DeleteOne = function (req, res) {
  var Id = req.body._id;
  //console.log("delete -==>>", Id);
  table.findByIdAndRemove(Id).exec(function (err, data) {
    if (err) {
      res.status(404).json({ message: "error", data: err, code: 0 });
    } else {
      res.status(200).json({ message: "ok", data: "", code: 1 });
      return;
    }
  });
};
module.exports.addMany = function (req, res) {
  
  //console.log("delete -==>>", Id);
  table.insertMany([
    {
        "_id": "614b1a397775a76cebff4112",
        "template_name": "feedback mail to admin",
        "email_subject": "Query From Website",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>##Customer_Name## tried to reach you through Contact Us page. Please find below the details.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p><strong>City: </strong>##Customer_City##</p>\n\n<p><strong>Feedback: </strong>##Customer_Feedback##</p>\n\n<p><strong>Order ID: </strong>##Order_Id##</p>\n\n<p><strong>Attachment: </strong> <a href=\"https://api.krishicress.com/upload/##Customer_Attachment##\" target=\"_blank\">Click Here</a></p>\n",
        "updated_at": "2021-09-22T11:57:45.801Z",
        "created_at": "2021-09-22T11:57:45.801Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614b1a597775a76cebff4114",
        "template_name": "feedback mail to user",
        "email_subject": "Query submitted successfully",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>You tried to reach us through Contact Us page. Please find below the details.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p><strong>City: </strong>##Customer_City##</p>\n\n<p><strong>Feedback: </strong>##Customer_Feedback##</p>\n\n<p><strong>Order ID: </strong>##Order_Id##</p>\n\n<p><strong>Attachment: </strong> <a href=\"https://api.krishicress.com/upload/##Customer_Attachment##\" target=\"_blank\">Click Here</a></p>\n",
        "updated_at": "2021-09-22T11:58:17.786Z",
        "created_at": "2021-09-22T11:58:17.786Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "615151e0ccc7d224e8d0cf66",
        "template_name": "inventory added mail to admin",
        "email_subject": "Inventory Added",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>Inventory has been added on ##Bill_Date## at ##Bill_Time## against bill no: ##Bill_No##.</p>\n\n<p><strong>Supplier Name: </strong>##Supplier_Name##</p>\n\n<p>Detail of inventory added in the following manner.</p>\n\n<p>##Product_Detail##</p>\n",
        "updated_at": "2021-09-27T05:08:48.460Z",
        "created_at": "2021-09-27T05:08:48.460Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "6166b9b0fbab8dc9e5a2018d",
        "template_name": "inventory added mail to supplier",
        "email_subject": "Inventory Added",
        "email_text": "<p>Hello ##Supplier_Name##</p>\n\n<p>We have added the following items today against bill no. ##Bill_No## dated ##Bill_Date## at ##Bill_Time##.</p>\n\n<p>##Product_Detail##</p>\n\n<p>In case of any discrepancy please reach out to us.</p>\n\n<p>Thank you for your cooperation.</p>\n",
        "updated_at": "2021-10-13T10:49:20.973Z",
        "created_at": "2021-10-13T10:49:20.973Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "61515eb0eea9b92b1f64ed86",
        "template_name": "inventory updated mail to admin",
        "email_subject": "Inventory Updated",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>Inventory has been updated on ##Bill_Date## at ##Bill_Time## against bill no: ##Bill_No##.</p>\n\n<p><strong>Supplier Name: </strong>##Supplier_Name##</p>\n\n<p>Detail of inventory added in the following manner.</p>\n\n<p>##Product_Detail##</p>\n",
        "updated_at": "2021-09-27T06:03:28.935Z",
        "created_at": "2021-09-27T06:03:28.935Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "61515f82eea9b92b1f64ed87",
        "template_name": "inventory updated mail to supplier",
        "email_subject": "Inventory Updated",
        "email_text": "<p>Hello ##Supplier_Name##</p>\n\n<p>We have updated the following items today against bill no. ##Bill_No## dated ##Bill_Date## at ##Bill_Time##.</p>\n\n<p>##Product_Detail##</p>\n\n<p>In case of any discrepancy please reach out to us.</p>\n\n<p>Thank you for your cooperation.</p>\n",
        "updated_at": "2021-09-27T06:06:58.860Z",
        "created_at": "2021-09-27T06:06:58.860Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d84896badd51570ac9961",
        "template_name": "loyality point mail to user",
        "email_subject": "Add Loyality points to your account",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>We have added ##Loyalty_Points## loyalty points. ##Reason_To_Give_Loyalty_Points##</p>\n",
        "updated_at": "2021-09-24T07:55:53.769Z",
        "created_at": "2021-09-24T07:55:53.769Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d6519548eee06fcf7dced",
        "template_name": "order accepted mail to admin",
        "email_subject": "Order Accepted",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>The order with Id ##Order_Id## has been accepted and will be delivered on ##Order_Delivery_Date##.</p>\n",
        "updated_at": "2021-09-24T05:41:45.945Z",
        "created_at": "2021-09-24T05:41:45.945Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d6508548eee06fcf7dcec",
        "template_name": "order accepted mail to user",
        "email_subject": "Order Accepted",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at Krishi Cress. Your order ##Order_Id## has been accepted. It will be delivered to you on ##Order_Delivery_Date## .</p>\n\n<p>Congratualtion, you have just gained ##Loyalty_Points## loyalty points by placing order on Krishi Cress.</p>\n\n<p>1. For more details on loyalty points redeemed and accumulated, please click here <a href=\"##webLink##/my-Seed\">Krishi Seeds</a></p>\n\n<p>2. We will not be sending you order-dispatched and order-delivered emails. Please check your text messages for those updates.</p>\n\n<p>&nbsp;</p>\n\n<p>In case of any queries please feel free to contact us at +919667066462 or +9198105 41604.</p>\n\n<p>Happy Cooking!</p>\n",
        "updated_at": "2021-09-24T05:41:28.333Z",
        "created_at": "2021-09-24T05:41:28.333Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "6156adcf3dfc44cf1168ecce",
        "template_name": "order failed mail to admin",
        "email_subject": "Order Failed",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>An order with Krishi Cress failed. Please find your order details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p>##Order_Detail##</p>\n",
        "updated_at": "2021-10-01T06:42:23.353Z",
        "created_at": "2021-10-01T06:42:23.353Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "6156adbf3dfc44cf1168eccd",
        "template_name": "order failed mail to user",
        "email_subject": "Order Failed",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Your order with Krishi Cress failed. Please find your order details below.</p>\n\n<p>##Order_Detail##</p>\n",
        "updated_at": "2021-10-01T06:42:07.884Z",
        "created_at": "2021-10-01T06:42:07.884Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "615178cf7ce295365972fa9d",
        "template_name": "order out for delivery mail to user",
        "email_subject": "Order Dispatched! Order ID ##Order_Id##",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Your order has been dispatched. It will be delivered by ##Driver_Name##(##Driver_Mobile##)</p>\n\n<p>In case of any queries please contact us at +919667066462 or <a href=\"https://api.whatsapp.com/message/HG67IZESTU7PE1\">WhatsApp Us</a></p>\n",
        "updated_at": "2021-09-27T07:54:55.343Z",
        "created_at": "2021-09-27T07:54:55.343Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "615594fb2427d258ac733a47",
        "template_name": "order place mail to admin",
        "email_subject": "Order Placed!",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>An order has been placed successfully. Please find order details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p>##Order_Detail##</p>\n",
        "updated_at": "2021-09-30T10:44:11.528Z",
        "created_at": "2021-09-30T10:44:11.528Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "615594ed2427d258ac733a46",
        "template_name": "order place mail to user",
        "email_subject": "Order Placed!",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for placing your order with Krishi Cress. Please find your order details below.</p>\n\n<p>##Order_Detail##</p>\n",
        "updated_at": "2021-09-30T10:43:57.043Z",
        "created_at": "2021-09-30T10:43:57.043Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d654a548eee06fcf7dcef",
        "template_name": "order rejected mail to admin",
        "email_subject": "Order Rejected",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>The order with Id ##Order_Id## has been rejected.</p>\n",
        "updated_at": "2021-09-24T05:42:34.310Z",
        "created_at": "2021-09-24T05:42:34.310Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d653b548eee06fcf7dcee",
        "template_name": "order rejected mail to user",
        "email_subject": "Order Rejected",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at Krishi Cress. Your order ##Order_Id## has been rejected. Questions? Get in touch with us at +919667066462 or email us.</p>\n",
        "updated_at": "2021-09-24T05:42:19.645Z",
        "created_at": "2021-09-24T05:42:19.644Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d87e5cb9a8f1807cb4ef0",
        "template_name": "point expiry mail to user",
        "email_subject": "Points will be expire on ##Loyalty_Points_Expiry_Date##",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Your ##Loyalty_Points## Krishi Seeds(Loyalty points) will expire on ##Loyalty_Points_Expiry_Date##. Redeem them in your next order with us!</p>\n",
        "updated_at": "2021-09-24T08:10:13.491Z",
        "created_at": "2021-09-24T08:10:13.491Z",
        "status": false,
        "__v": 0
    },
    {
        "_id": "61514d4680074e232d8e9ced",
        "template_name": "products expiration mail to admin",
        "email_subject": "Product Expiration Mail",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>Please find below products which are going to expire soon:</p>\n\n<p>##Product_Detail##</p>\n",
        "updated_at": "2021-09-27T04:49:10.445Z",
        "created_at": "2021-09-27T04:49:10.445Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "61514ac90caf2c21ba86a858",
        "template_name": "products out of stock mail to admin",
        "email_subject": "Products Has Reached Out Of Stock",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>Following products has reached out of stock in the inventory.</p>\n\n<p>##Product_Detail##</p>\n\n<p>Please place procure more or turn it off from the website.</p>\n",
        "updated_at": "2021-09-27T04:38:33.668Z",
        "created_at": "2021-09-27T04:38:33.668Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "615146d2d8cd0d278094c266",
        "template_name": "products threshold mail to admin",
        "email_subject": "Products Has Reached Threshold Level",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>Following products has reached threshold level in the inventory.</p>\n\n<p>##Product_Detail##</p>\n\n<p>Please place procure more or turn it off from the website.</p>\n",
        "updated_at": "2021-09-27T04:21:38.136Z",
        "created_at": "2021-09-27T04:21:38.136Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d8efe1bf77c1ca9bf6fa7",
        "template_name": "referral benefit mail to user",
        "email_subject": "Referral Successful",
        "email_text": "<p>Hello ##userName##</p>\n\n<p>Congratulations, you have just gained ##Referral_Benefit_Points## loyalty points on a successful referral.<br />\nReferral code used by - ##Referral_By##.</p>\n",
        "updated_at": "2021-09-24T08:40:30.446Z",
        "created_at": "2021-09-24T08:40:30.446Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614dbd9ed8cd0d278094c239",
        "template_name": "subscription accepted mail to user",
        "email_subject": "Order Accepted",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at Krishi Cress. Your subscription ##Order_Id## has been accepted. It will be delivered to you on the following days -<br />\n##Subscription_Dates##</p>\n\n<p>In case of any queries please feel free to contact us at +919667066462 or +9198105 41604.</p>\n\n<p>Happy Cooking!</p>\n",
        "updated_at": "2021-09-24T11:59:26.975Z",
        "created_at": "2021-09-24T11:59:26.975Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d9631b07eb31ece9327d3",
        "template_name": "subscription cancelled mail to admin",
        "email_subject": "Subscription Cancelled",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>A subscription ##Order_Id## has been cancelled</p>\n\n<p>Please see subscription details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n",
        "updated_at": "2021-09-24T09:11:13.215Z",
        "created_at": "2021-09-24T09:11:13.215Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614d94f7b07eb31ece9327ce",
        "template_name": "subscription cancelled mail to user",
        "email_subject": "Subscription Cancelled",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Your subscription ##Order_Id## has been cancelled. Please note if there was any delivery due for today, it will not be cancelled.</p>\n\n<p>Your refund will be process offline, it will 7-9 working days to reflect in your account.</p>\n\n<p>For any further queries please contact +9172176-75253.</p>\n",
        "updated_at": "2021-09-24T09:05:59.814Z",
        "created_at": "2021-09-24T09:05:59.814Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "6152b75888741e8b1fd9989a",
        "template_name": "subscription place mail to admin",
        "email_subject": "Subscription Order Placed!",
        "email_text": "<p>Hello ##Admin_Name##</p>\n\n<p>A subscription has been placed successfully. It will be delivered on the following days -<br />\n##Subscription_Dates##</p>\n\n<p>Please see subscription details below.</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n\n<p>##Order_Detail##</p>\n",
        "updated_at": "2021-09-28T06:34:00.147Z",
        "created_at": "2021-09-28T06:34:00.147Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "6152b73a88741e8b1fd99899",
        "template_name": "subscription place mail to user",
        "email_subject": "Subscription Order Placed!",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Thank You for placing your order with Krishi Cress. It will be delivered to you on the following days &ndash;<br />\n##Subscription_Dates##</p>\n\n<p>&nbsp;Please see subscription details below.</p>\n\n<p>##Order_Detail##</p>\n",
        "updated_at": "2021-09-28T06:33:30.903Z",
        "created_at": "2021-09-28T06:33:30.903Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614dbdbed8cd0d278094c23a",
        "template_name": "subscription rejected mail to user",
        "email_subject": "Order Rejected",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>Thank you for ordering at Krishi Cress. Your subscription ##Order_Id## has been rejected.</p>\n\n<p>In case of any queries please feel free to contact us at +919667066462 or +9198105 41604.</p>\n\n<p>Happy Cooking!</p>\n",
        "updated_at": "2021-09-24T11:59:58.272Z",
        "created_at": "2021-09-24T11:59:58.272Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614b1a3e7775a76cebff4113",
        "template_name": "wallet money added mail to admin",
        "email_subject": "Money added to wallet successfully!",
        "email_text": "<p>An amount of Rs ##Wallet_Amount## has been successfully credited to following customer&#39;s wallet</p>\n\n<p><strong>Name: </strong>##Customer_Name##</p>\n\n<p><strong>Mobile: </strong>##Customer_Mobile##</p>\n\n<p><strong>Email: </strong>##Customer_Email##</p>\n",
        "updated_at": "2021-09-22T11:57:50.263Z",
        "created_at": "2021-09-22T11:57:50.263Z",
        "status": true,
        "__v": 0
    },
    {
        "_id": "614b1c87c862d46db7d13a36",
        "template_name": "wallet money added mail to user",
        "email_subject": "Money added to wallet successfully!",
        "email_text": "<p>Hello ##Customer_Name##</p>\n\n<p>An amount of Rs ##Wallet_Amount## has been successfully credited to your wallet</p>\n",
        "updated_at": "2021-09-22T12:07:35.980Z",
        "created_at": "2021-09-22T12:07:35.980Z",
        "status": true,
        "__v": 0
    }
]).exec(function (err, data) {
    if (err) {
      res.status(404).json({ message: "error", data: err, code: 0 });
    } else {
      res.status(200).json({ message: "ok", data: "", code: 1 });
      return;
    }
  });
};
