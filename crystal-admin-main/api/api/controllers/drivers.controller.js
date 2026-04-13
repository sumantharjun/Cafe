var mongoose = require("mongoose");
var table = mongoose.model("drivers");
const { Readable } = require('stream');
const csv = require('csv-writer').createObjectCsvStringifier;
module.exports.AddOne = function (req, res) {
  if (!req.body.mobile || !req.body.name){
    return res.status(400).json({message:"name and phone are mandatory!"})
  }
  var nameFilter = { name: req.body.name, vendor_id: req.decoded.ID };
  var mobileFilter = { mobile: req.body.mobile, vendor_id: req.decoded.ID };
  var error = {};

  table
    .find(nameFilter)
    .exec()
    .then((getName) => {
      table
        .find(mobileFilter)
        .exec()
        .then((getMobile) => {
          if (getName.length > 0) {
            if (getMobile.length > 0) {
              error["name&mobile"] = "name and mobile already exist";
            } 
          }

          var errorArray = Object.keys(error).length;
          if (errorArray > 0) {
            return res.status(400).json({
              message: "error",
              data: [error],
              code: 0,
            });
          } else {
            var name = req.body.name;
            table.create(
              {
                name: name.toLowerCase(),
                whatsAppNo: req.body.whatsAppNo,
                mobile: req.body.mobile,
                status: req.body.status,
                vendor_id:req.decoded.ID              
              },
              function (err, data) {
                if (err) {
                  return res.status(400).json({
                    message: "error",
                    data: err,
                    code: 0,
                  });
                } else {
                  res.status(200).json({ message: "ok", data: data, code: 1 });
                }
              }
            );
          }
        })
        .catch(function (err) {
          return res.status(400).json({
            message: "error",
            data: err,
            code: 0,
          });
        });
    })
    .catch(function (err) {
      return res.status(400).json({
        message: "error",
        data: err,
        code: 0,
      });
    });
};


module.exports.AddOneByAdmin = function (req, res) {
  if (!req.body.mobile || !req.body.name){
    return res.status(400).json({message:"name and phone are mandatory!"})
  }
  var nameFilter = { name: req.body.name, vendor_id: req.body.vendor_id };
  var mobileFilter = { mobile: req.body.mobile, vendor_id: req.body.vendor_id };
  var error = {};

  table
    .find(nameFilter)
    .exec()
    .then((getName) => {
      table
        .find(mobileFilter)
        .exec()
        .then((getMobile) => {
          // if (getName.length > 0) {
          //   error["name"] = "name already exist";
          // }
          // if (getMobile.length > 0) {
          //   error["mobile"] = "mobile already exist";
          // }
          if (getName.length > 0) {
            if (getMobile.length > 0) {
              error["name&mobile"] = "name and mobile already exist";
            } 
          }

          var errorArray = Object.keys(error).length;
          if (errorArray > 0) {
            return res.status(400).json({
              message: "error",
              data: [error],
              code: 0,
            });
          } else {
            var name = req.body.name;
            table.create(
              {
                name: name.toLowerCase(),
                whatsAppNo: req.body.whatsAppNo,
                mobile: req.body.mobile,
                status: req.body.status,
                vendor_id:req.body.vendor_id             
              },
              function (err, data) {
                if (err) {
                  return res.status(400).json({
                    message: "error",
                    data: err,
                    code: 0,
                  });
                } else {
                  res.status(200).json({ message: "ok", data: data, code: 1 });
                }
              }
            );
          }
        })
        .catch(function (err) {
          return res.status(400).json({
            message: "error",
            data: err,
            code: 0,
          });
        });
    })
    .catch(function (err) {
      return res.status(400).json({
        message: "error",
        data: err,
        code: 0,
      });
    });
};

module.exports.Update = function (req, res) {
  var Id = req.body._id;
  var nameFilter = { name: req.body.name, vendor_id: req.decoded.ID };
  var mobileFilter = { mobile: req.body.mobile, vendor_id: req.decoded.ID };


  var error = {};
  table
    .find(nameFilter)
    .exec()
    .then((getName) => {
      table
        .find(mobileFilter)
        .exec()
        .then((getMobile) => {
          // if (getName.length > 0) {
          //   if (getName[0]._id != Id) {
          //     error["name"] = "Name alreday exist";
          //   }
          // }
          // if (getMobile.length > 0) {
          //   if (getMobile[0]._id != Id) {
          //     error["mobile"] = "mobile alreday exist";
          //   }
          // }
          if (getName.length > 0) {
            if (getMobile.length > 0) {
              if (getName[0]._id != Id || getMobile[0]._id != Id) {
                error["name&mobile"] = "name and mobile already exist";
              }
            } 
          }


          var errorArray = Object.keys(error).length;
          if (errorArray > 0) {
            return res.status(400).json({
              message: "error",
              data: [error],
              code: 0,
            });
          } else {
            table.findById(Id).exec(function (err, data) {
              if (err) {
                res.status(404).json({ message: "err", data: err, code: 0 });
                return;
              } else if (!data) {
                res.status(404).json({ message: "id not found in the database", data: "", code: 0 });
                return;
              }

              var updateData = {
                name: req.body.name.toLowerCase(),
                mobile: req.body.mobile,
                whatsAppNo: req.body.whatsAppNo,
                status: req.body.status,
              };
              table.update({ _id: Id }, { $set: updateData }, function (err, data) {
                if (err) {
                  res.status(500).json({ message: "", data: err, code: 0 });
                } else {
                  res.status(200).json({ message: "ok", data: "", code: 1 });
                  return;
                }
              });
            });
          }
        })
        .catch(function (err) {
          return res.status(400).json({
            status: "error",
            result: err,
          });
        });
    })
    .catch(function (err) {
      return res.status(400).json({
        message: "error",
        data: err,
        code: 0,
      });
    });
};

module.exports.UpdateByAdmin = function (req, res) {
  var Id = req.body._id;
  var nameFilter = { name: req.body.name, vendor_id: req.body.vendor_id };
  var mobileFilter = { mobile: req.body.mobile, vendor_id: req.body.vendor_id };


  var error = {};
  table
    .find(nameFilter)
    .exec()
    .then((getName) => {
      table
        .find(mobileFilter)
        .exec()
        .then((getMobile) => {
          // if (getName.length > 0) {
          //   if (getName[0]._id != Id) {
          //     error["name"] = "Name alreday exist";
          //   }
          // }
          // if (getMobile.length > 0) {
          //   if (getMobile[0]._id != Id) {
          //     error["mobile"] = "mobile alreday exist";
          //   }
          // }
          if (getName.length > 0) {
            if (getMobile.length > 0) {
              if (getName[0]._id != Id || getMobile[0]._id != Id) {
                error["name&mobile"] = "name and mobile already exist";
              }
            } 
          }

          var errorArray = Object.keys(error).length;
          if (errorArray > 0) {
            return res.status(400).json({
              message: "error",
              data: [error],
              code: 0,
            });
          } else {
            table.findById(Id).exec(function (err, data) {
              if (err) {
                res.status(404).json({ message: "err", data: err, code: 0 });
                return;
              } else if (!data) {
                res.status(404).json({ message: "id not found in the database", data: "", code: 0 });
                return;
              }

              var updateData = {
                name: req.body.name.toLowerCase(),
                mobile: req.body.mobile,
                whatsAppNo: req.body.whatsAppNo,
                status: req.body.status,
                vendor_id: req.body.vendor_id 
              };
              table.update({ _id: Id }, { $set: updateData }, function (err, data) {
                if (err) {
                  res.status(500).json({ message: "", data: err, code: 0 });
                } else {
                  res.status(200).json({ message: "ok", data: "", code: 1 });
                  return;
                }
              });
            });
          }
        })
        .catch(function (err) {
          return res.status(400).json({
            status: "error",
            result: err,
          });
        });
    })
    .catch(function (err) {
      return res.status(400).json({
        message: "error",
        data: err,
        code: 0,
      });
    });
};

module.exports.GetAllByAdmin = function (req, res) {
  var skip = 0;
  var limit = 5;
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

  if (req.body.mobile) {
    var mobile = parseInt(req.body.mobile);
  }



  var DataFilter = {};
  if (req.body.name) {
    DataFilter["name"] = { $regex: req.body.name, $options: "i" };
  }
  if (req.body.mobile != null) {
    //DataFilter['mobile'] = mobile
    DataFilter["$where"] = `/^${req.body.mobile}.*/.test(this.mobile)`;
  }
  if (req.body.whatsAppNo) {
    DataFilter["whatsAppNo"] = req.body.whatsAppNo;
  }
  
  if (req.body.driver_id) {
    DataFilter["_id"] = req.body.driver_id;
  }
  if (req.body.status != null || req.body.status === false || req.body.status === true) {
    DataFilter["status"] = req.body.status;
  }
  if (req.body.pincode) {
    DataFilter["pincode"] = { $in: [req.body.pincode] };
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
module.exports.GetAllForVendor = function (req, res) {
  var skip = 0;
  var limit = 5;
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

  if (req.body.mobile) {
    var mobile = parseInt(req.body.mobile);
  }



  var DataFilter = {vendor_id:req.decoded.ID};
  if (req.body.name) {
    DataFilter["name"] = { $regex: req.body.name, $options: "i" };
  }
  if (req.body.mobile != null) {
    //DataFilter['mobile'] = mobile
    DataFilter["$where"] = `/^${req.body.mobile}.*/.test(this.mobile)`;
  }
  if (req.body.driver_id) {
    DataFilter["_id"] = req.body.driver_id;
  }
  if (req.body.status != null || req.body.status === false || req.body.status === true) {
    DataFilter["status"] = req.body.status;
  }
  if (req.body.pincode) {
    DataFilter["pincode"] = { $in: [req.body.pincode] };
  }
  table
    .find(DataFilter)
    .count(DataFilter)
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

module.exports.DownloadDriverCsv = function (req, res) {
  var skip = 0;
  var limit = Infinity;
  

  if (req.body.mobile) {
    var mobile = parseInt(req.body.mobile);
  }

  var DataFilter = {};
  if (req.body.name) {
    DataFilter["name"] = { $regex: req.body.name, $options: "i" };
  }
  if (req.body.mobile != null) {
    //DataFilter['mobile'] = mobile
    DataFilter["$where"] = `/^${req.body.mobile}.*/.test(this.mobile)`;
  }
  if (req.body.whatsAppNo) {
    DataFilter["whatsAppNo"] = req.body.whatsAppNo;
  }
  
  if (req.body.driver_id) {
    DataFilter["_id"] = req.body.driver_id;
  }
  if (req.body.status != null || req.body.status === false || req.body.status === true) {
    DataFilter["status"] = req.body.status;
  }
  if (req.body.pincode) {
    DataFilter["pincode"] = { $in: [req.body.pincode] };
  }
  if (req.body.vendor_id) {
    DataFilter["vendor_id"] = mongoose.Types.ObjectId(req.body.vendor_id)
  }

  const data=table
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
          }else{
            var file_Name = 'tickets_sheet'
            var report = file_Name + ".csv";
          
            const csvStringifier = csv({
              header: [
                {
                  id: "name",
                  title: "Name",
                },
                {
                  id: "mobile",
                  title: "Phone",
                },
                {
                  id: "whatsAppNo",
                  title: "WhatsApp",
                },
                {
                  id: "vendor_id",
                  title: "Vendor",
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
           
              jsonData.push({
                name: data[i]?.name,
                mobile: data[i].mobile,
               whatsAppNo:data[i].whatsAppNo,
                vendor_id: data[i].vendor_id.business_name,
               
                status: data[i].status==true?'Active':'In-Active',
           
              });
            }
            // console.log(jsonData);
              // Write the CSV data
              const csvData = `${csvStringifier.getHeaderString()}${csvStringifier.stringifyRecords(jsonData)}`;
                      res.setHeader('Content-Type', 'text/csv');
                      res.setHeader('Content-Disposition', `attachment; filename="drivers.csv"`);
                      const stream = Readable.from(csvData);
                      stream.pipe(res);
          
              // return res.json({data});
          }
        });
    });
}

// ============================================
// DRIVER LOCATION TRACKING ENDPOINTS
// ============================================

// Update driver's current location
module.exports.UpdateLocation = function (req, res) {
  const { driverId, latitude, longitude } = req.body;

  if (!driverId || !latitude || !longitude) {
    return res.status(400).json({
      message: "Driver ID, latitude, and longitude are required",
      code: 0
    });
  }

  table.findByIdAndUpdate(
    driverId,
    {
      'currentLocation.latitude': latitude,
      'currentLocation.longitude': longitude,
      'currentLocation.lastUpdated': new Date()
    },
    { new: true }
  )
  .exec()
  .then((driver) => {
    if (!driver) {
      return res.status(404).json({
        message: "Driver not found",
        code: 0
      });
    }

    return res.status(200).json({
      message: "Location updated successfully",
      data: driver,
      code: 1
    });
  })
  .catch((err) => {
    return res.status(400).json({
      message: "Error updating location",
      data: err,
      code: 0
    });
  });
};

// Get driver location by order ID (for customer tracking)
module.exports.GetDriverLocationByOrder = function (req, res) {
  const { orderId } = req.params;
  const Booking = mongoose.model("bookings");

  Booking.findById(orderId)
    .populate('assignedDriver')
    .exec()
    .then((booking) => {
      if (!booking) {
        return res.status(404).json({
          message: "Order not found",
          code: 0
        });
      }

      if (!booking.assignedDriver) {
        return res.status(404).json({
          message: "No driver assigned to this order",
          code: 0
        });
      }

      // Return driver info and current location
      return res.status(200).json({
        message: "Driver location retrieved",
        data: {
          driver: {
            name: booking.assignedDriver.name,
            mobile: booking.assignedDriver.mobile,
            currentLocation: booking.assignedDriver.currentLocation
          },
          deliveryAddress: booking.shipping_address,
          orderStatus: booking.BookingStatusByAdmin,
          estimatedDeliveryTime: booking.estimatedDeliveryTime
        },
        code: 1
      });
    })
    .catch((err) => {
      return res.status(400).json({
        message: "Error retrieving driver location",
        data: err,
        code: 0
      });
    });
};

// Assign driver to order
module.exports.AssignDriverToOrder = function (req, res) {
  const { orderId, driverId } = req.body;
  const Booking = mongoose.model("bookings");

  if (!orderId || !driverId) {
    return res.status(400).json({
      message: "Order ID and Driver ID are required",
      code: 0
    });
  }

  // Check if driver exists and is available
  table.findById(driverId)
    .exec()
    .then((driver) => {
      if (!driver) {
        return res.status(404).json({
          message: "Driver not found",
          code: 0
        });
      }

      // if (!driver.isAvailable) {
      //   return res.status(400).json({
      //     message: "Driver is not available",
      //     code: 0
      //   });
      // }

      // Assign driver to order
      Booking.findByIdAndUpdate(
        orderId,
        {
          assignedDriver: driverId,
          driverAssignedAt: new Date()
        },
        { new: true }
      )
      .exec()
      .then((booking) => {
        if (!booking) {
          return res.status(404).json({
            message: "Order not found",
            code: 0
          });
        }

        // Update driver status
        table.findByIdAndUpdate(
          driverId,
          {
            isAvailable: false,
            currentOrderId: orderId
          }
        )
        .exec()
        .then(() => {
          return res.status(200).json({
            message: "Driver assigned successfully",
            data: booking,
            code: 1
          });
        });
      })
      .catch((err) => {
        return res.status(400).json({
          message: "Error assigning driver",
          data: err,
          code: 0
        });
      });
    })
    .catch((err) => {
      return res.status(400).json({
        message: "Error finding driver",
        data: err,
        code: 0
      });
    });
};

// Get available drivers
module.exports.GetAvailableDrivers = function (req, res) {
  const vendorId = req.decoded.ID;

  table.find({ 
    vendor_id: vendorId,
    isAvailable: true,
    status: true 
  })
  .exec()
  .then((drivers) => {
    return res.status(200).json({
      message: "Available drivers retrieved",
      data: drivers,
      code: 1
    });
  })
  .catch((err) => {
    return res.status(400).json({
      message: "Error retrieving drivers",
      data: err,
      code: 0
    });
  });
};
