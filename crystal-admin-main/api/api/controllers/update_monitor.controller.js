var mongoose = require("mongoose");
var table = mongoose.model("update_monitor");
const moment = require('moment-timezone');


module.exports.GetAll = function (req, res) {
  var skip = 0;
  var limit = 0;
  var maxCount = 50;
  var keyword = req.body.keyword;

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

    var DataFilter = {};
    if(req.body.admin_id){
      DataFilter['admin_id'] = mongoose.Types.ObjectId(req.body.admin_id)
    }
    if(req.body.collection){
      DataFilter['collectionName'] = req.body.collectionName
    }
    if(req.body.document_id){
      DataFilter['document_id'] = {$in:[mongoose.Types.ObjectId(req.body.document_id)]}
    }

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
            var newData = JSON.parse(JSON.stringify(data));

            newData.forEach(newDataItem => {
              newDataItem.created_at = moment(newDataItem.created_at).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
            });
            
            res.status(200).json({ message: "ok", data: newData, count: count, code: 1 });
          }
        });
    });
};

