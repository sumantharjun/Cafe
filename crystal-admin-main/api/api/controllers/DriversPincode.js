var mongoose = require('mongoose');
var table = mongoose.model("driversPincode");
var multer = require("multer");
const readFile = require("fs").readFile;
var parser = require("simple-excel-to-json");
var createCsvWriter = require("csv-writer").createObjectCsvWriter;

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
  
  function validate(req, res, next) {
    if (!req.file) {
      return res.send({
        errors: {
          message: "file cant be empty",
        },
      });
    }
    next();
  }
  function uniqueId(length) {
    var result = "";
    var characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  module.exports.AddOne = function (req, res) {
    upload(req, res, function (err) {
      var JsonFile = req.files.filter((i) => i.fieldname === "sheet").map((i) => i.filename);
      var doc = parser.parseXls2Json("./public/upload/" + JsonFile);
      var JsonData = doc[0];
      var InsertData = [];
      var ab = parseInt(JsonData.length);
      for (var i = 0; i < ab; i++) {
        var IData = JsonData[i];
  
        if (IData.ZipCode) {
          InsertData.push({
            ZipCode: IData.ZipCode,
            DeliveryPerson: IData.DeliveryPerson,
            Region: IData.Region,
          });
        }
      }
  console.log(InsertData.length,"ooooooooooooooo")
      table.remove({}, function (err, RemovedData) {
        table.create(InsertData, function (err, insertedData) {
          if (err) {
            res.status(500).json({ message: "error", data: err, code: 0 });
          } else {
            res.status(200).json({ message: "ok", data: "Data created", code: 1 });
          }
        });
      });
    });
  };
  module.exports.CSVGet = async (req, res) => {
    table.find().exec(function (err, data) {
      var FileName = "pincode";
      var d = new Date();
      var n = d.getDate();
      var file_Name = FileName + "-" + (n + new Date().getMilliseconds());
      var report = file_Name + ".csv";
      const csvWriter = createCsvWriter({
        path: "./public/pincode/" + file_Name + ".csv",
        header: [
          { id: "ZipCode", title: "ZipCode" },
          { id: "DeliveryPerson", title: "DeliveryPerson" },
          { id: "Region", title: "Region" },
        ],
      });
      var jsonData = [];
      for (var i = 0; i < data.length; i++) {
        var IData = data[i];
        jsonData.push({
            ZipCode: IData.ZipCode,
            DeliveryPerson: IData.DeliveryPerson,
            Region: IData.Region,
        });
      }
  console.log(jsonData.length,"jsonDatajsonDatajsonData")

      csvWriter
        .writeRecords(jsonData) 
        .then(() => {});
      res.status(201).json({ message: "ok", data: "/pincode/" + report, code: 1 });
    });
  };