var mongoose = require("mongoose");
var table = mongoose.model("reminder");
var common = require('../../common')
var User = mongoose.model("Users");
var cron = require("node-cron");
module.exports.AddOne = function (req, res) {
const {
  name,
  occasion,
  date,
  summary,
} = req.body;
if(!name || !occasion || !date){
  return res.status(400).json({message: 'name, occasion and date are required fields'})
}
const user_id = req.decoded.ID;  
let userEmail;
User.findOne({_id: user_id}).select('email').exec((err, user) => {
  if (err) {
      console.error(err);
     
  } else {
      console.log(user.email);
      userEmail=user.email;
  }
});
    table.create(
      {
        user_id,
        name,
        occasion,
        date,
        summary,
      },
      function (err, data) {
        if (err) {
              return res.status(200).json({
                status: "error",
                result: [err],
              });
        } else {
         
          
          res.status(201).json({ message: "ok", data: data, code: 1 });
        }
      }
    );

}

module.exports.GetAll = function (req, res) {
  var skip = 0;
  var limit = 0;
  var maxCount = 50;
  // var keyword = req.body.keyword;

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

  // if (keyword != null) {
  //   var DataFilter = { $or: [{ question: { $regex: keyword, $options: "i" } }, { answer: { $regex: keyword, $options: "i" } }] };
  // } else {
  //   var DataFilter = {};
  // }

  table
    .find({user_id:req.decoded.ID})
    .count()
    .exec(function (err, count) {
      table
        .find({user_id:req.decoded.ID})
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

// module.exports.GetAllActive = function (req, res) {
//   var skip = 0;
//   var limit = 5;
//   var maxCount = 50;

//   if (req.body && req.body.skip) {
//     skip = parseInt(req.body.skip);
//   }

//   if (req.body && req.body.limit) {
//     limit = parseInt(req.body.limit, 10);
//   }

//   if (limit > maxCount) {
//     res.status(400).json({
//       message: "Count limit of " + maxCount + " exceeded",
//     });
//     return;
//   }
//   table.count().exec(function (err, count) {
//     table
//       .find({ status: true })
//       .skip(skip)
//       .limit(limit)
//       .sort({ created_at: "desc" })
//       .exec(function (err, data) {
//         if (err) {
//           res.status(500).json(err);
//         } else {
//           res.status(200).json({ message: "ok", data: data, count: count, code: 1 });
//         }
//       });
//   });
// };

module.exports.Update = async function (req, res) {
  const {
    name,
    occasion,
    date,
    summary,
    Id,
  } = req.body;
  if(!name || !occasion || !date){
    return res.status(400).json({message: 'name, occasion and date are required fields'})
  }
  if(!Id){
    return res.status(400).json({message: 'Id is mandatory'})
  }

  const user_id = req.decoded.ID;  
 const updatedData =  await table.findOneAndUpdate({_id:Id,user_id:user_id },{name,occasion,date,summary},{new:true})
 if(!updatedData){
  return res.status(500).json({message: 'something went wrong'})
}
 return res.status(201).json({
  code:1,
  data:updatedData,
  message: 'document updated'
 })
};

module.exports.DeleteOne = function (req, res) {
  var Id = req.body.Id;
  const user_id = req.decoded.ID;  

  table.findOneAndRemove({_id:Id, user_id:user_id},(err, data) => {
    if (err) {
      res.status(404).json({ message: "", data: err, code: 0 });
    } else {
      res.status(200).json({ message: "ok", data: "", code: 1 });
      return;
    }
  });
};




var occasion_reminder_cron = cron.schedule(
  "*/30 * * * *", // Runs every half an hour
  async () => {
    if (global.IS_APP_4 == true) {
      try {
        console.log('Occasion reminder cron executed');

        // const currentTime = new Date();
        // const startTime = new Date(currentTime.getTime() - 10 * 60000); 
        // const endTime = new Date(currentTime.getTime() + 10 * 60000); 
        let currentDate = new Date();
        year = currentDate.getFullYear();
        month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        day = currentDate.getDate().toString().padStart(2, '0');
        let formattedCurrentDate = `${year}-${month}-${day}`;
       
        const data = await table.find({
          // date: {
          //   $gte: startTime,
          //   $lte: endTime
          // },
          date: formattedCurrentDate,
          mailSent: false
        }).populate('user_id', 'email').lean().exec();

        // Send reminder emails for occasions within the range
        for (const reminder of data) {
          console.log("&&&^^^^", reminder)
          const { _id,user_id, name, occasion, date, summary} = reminder;
          const keys = {
            userName: name,
            occasion: occasion,
            orderDate: date,
            type: "user",
            template_name: "send reminder to customer",
            PaymentMessage: summary,
            userEmail: user_id.email
          };
          await common.dynamicEmail(keys);

          // Update mailSent to true for the current occasion
          await table.updateOne({ _id: reminder._id }, { $set: { mailSent: true } });
        }
      } catch (err) {
        errorLogger.error(err, "\n", "\n");
        // Handle error appropriately
      }
    } else {
      console.log('remindernotification running on another port');
    }
  },
  {
    scheduled: false,
    timezone: "Asia/Kolkata",
  }
);

occasion_reminder_cron.start(); 
