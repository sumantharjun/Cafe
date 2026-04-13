var mongoose = require("mongoose");
var table = mongoose.model("UserAddress");
var User = mongoose.model("Users");



var CustomersData = require('../../users.json')
module.exports.uploadCustumerData = async ()=>{
  await User.deleteMany()
  await table.deleteMany()

  for(let c of CustomersData){
    let customerobj = {
    contactNumber: String(c?.Phone).replace(/\D/g, '').slice(-10),
     email : c.Email,
     name: c['First Name'] + " " + c['Last Name'],
     status:true,
     user_type:"user",
     smsMarketing:c["Accepts SMS Marketing"],
     emailMarketing:c["Accepts Email Marketing"],
     prevNoOfOrder:c['Total Orders'],
     oldWebsiteTotalAmount:c['Total Spent']
    }
  let createdUser = await User.create(customerobj)
  if(createdUser._id){
    let addressobj = {
      user_id: createdUser._id,
      street: c.Address1 +","+ c.Province +","+c.Country,
      city: c.City,
      pincode: c.Zip,
      // district: district,
      state: c.Province,
      country: c.Country,
      // locationTag: locationTag,
      // locality: locality,
      // latitude: latitude,
      // longitude: longitude,
    }
    await table.create(addressobj)
  }
  }
}

module.exports.AddOne = function (req, res) {
  var user_id = req.body.user_id
  var houseNo = req.body.houseNo;
  var street = req.body.street;
  var city = req.body.city;
  var district = req.body.district;
  var state = req.body.state;
  var country = req.body.country;
  var pincode = req.body.pincode;
  var locationTag = req.body.locationTag;
  var locality = req.body.locality;
  var latitude = req.body.latitude; 
 var telephone = req.body.telephone;
  var name = req.body.name;
  var longitude = req.body.longitude;
  var type = req.body.type;
  var address_type = req.body.address_type;

  table.create(
    {
      name:name,
      telephone:telephone,
      user_id: user_id,
      houseNo: houseNo,
      street: street,
      city: city,
      pincode: pincode,
      district: district,
      state: state,
      country: country,
      locationTag: locationTag,
      locality: locality,
      latitude: latitude,
      longitude: longitude,
      type:type,
      address_type,
    },
    async function (err, data) {
      if (err) {
        res.status(400).json(err);
      } else {
        if(type == 'billing' && user_id){
          await User.findByIdAndUpdate(user_id, {billing_address:data._id })
        }
        res.status(201).json({ message: "ok", data: data, code: 1 });
      }
    }
  );
};

module.exports.admin_AddOne = function (req, res) {
  var user_id = req.body.user_id;
  var houseNo = req.body.houseNo;
  var street = req.body.street;
  var city = req.body.city;
  var district = req.body.district;
  var state = req.body.state;
  var country = req.body.country;
  var pincode = req.body.pincode;
  var locationTag = req.body.locationTag;
  var locality = req.body.locality;
  var latitude = req.body.latitude;
  var telephone = req.body.telephone;
  var name = req.body.name;
  var longitude = req.body.longitude;
  var type = req.body.type;
  var address_type = req.body.address_type;



  table.create(
    {
      name:name,
      telephone:telephone,
      user_id: user_id,
      houseNo: houseNo,
      street: street,
      city: city,
      pincode: pincode,
      district: district,
      state: state,
      country: country,
      locationTag: locationTag,
      locality: locality,
      latitude: latitude,
      longitude: longitude,
      type:type,
      address_type,
    },
    async function (err, data) {
      if (err) {
        res.status(400).json(err);
      } else {
        if(type == 'billing' && user_id){
          await User.findByIdAndUpdate(user_id, {billing_address:data._id })
        }

        res.status(201).json({ message: "ok", data: data, code: 1 });
      }
    }
  );
};

module.exports.GetUserAddress = function (req, res) {
  var user_id = req.decoded.ID;
  if (user_id) {
    table.find({ user_id: user_id }).exec(function (err, data) {
      if (err) {
        res.status(500).json(err);
      } else {
        res.status(200).json({ message: "ok", data: data, code: 1 });
      }
    });
  } else {
    res.status(200).json({ message: "user_id required!", data: [], code: 0 });
  }
};

module.exports.admin_GetUserAddress = function (req, res) {
  var user_id = req.body.user_id;
  if (user_id) {
    table.find({ user_id: user_id }).exec(function (err, data) {
      if (err) {
        res.status(500).json(err);
      } else {
        res.status(200).json({ message: "ok", data: data, code: 1 });
      }
    });
  } else {
    res.status(200).json({ message: "user_id required!", data: [], code: 0 });
  }
};

module.exports.DeleteOne = function (req, res) {
  console.log(req.body._id, 'req.body._id')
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

module.exports.Update = function (req, res) {
  var Id = req.body._id;
  var user_id = req.body.user_id
  var houseNo = req.body.houseNo;
  var street = req.body.street;
  var city = req.body.city;
  var district = req.body.district;
  var state = req.body.state;
  var country = req.body.country;
  var pincode = req.body.pincode;
  var locationTag = req.body.locationTag;
  var locality = req.body.locality;
  var latitude = req.body.latitude;
  var longitude = req.body.longitude;
  var telephone = req.body.telephone;
  var name = req.body.name;
  var type = req.body.type;
  var address_type = req.body.address_type;

  table
    .findById(Id)
    .lean()
    .exec(function (err, data) {
      if (err) {
        res.status(404).json({ message: "id not found in the database", data: err, code: 0 });
        return;
      } else if (!data) {
        res.status(404).json({ message: "id not found in the database", data: "", code: 0 });
        return;
      }
      if(req.body.user_id){
        if (data.user_id.toString() != user_id.toString()) {
          return res.status(500).json({ message: "error", data: "Cannot change other user's address", code: 0 });
        }
        }
      var updateData = {
        // user_id: user_id,
        name:name,
        telephone:telephone,
        houseNo: houseNo,
        street: street,
        city: city,
        district: district,
        state: state,
        country: country,
        pincode: pincode,
        locationTag: locationTag,
        locality: locality,
        latitude: latitude,
        longitude: longitude,
        type:type,
        address_type,
      };

      table.update({ _id: Id }, { $set: updateData }, async function (err, data) {
        if (err) {
          res.status(500).json({ message: "", data: err, code: 0 });
        } else {
          if(type == 'billing' && user_id){
            await User.findByIdAndUpdate(user_id, {billing_address:data._id })
          }
          return res.status(200).json({ message: "ok", data: "", code: 1 });
        }
      });
    });
};

module.exports.admin_Update = function (req, res) {
  var Id = req.body._id;
  // var user_id = req.decoded.ID;
  var houseNo = req.body.houseNo;
  var street = req.body.street;
  var city = req.body.city;
  var district = req.body.district;
  var state = req.body.state;
  var country = req.body.country;
  var pincode = req.body.pincode;
  var locationTag = req.body.locationTag;
  var locality = req.body.locality;
  var latitude = req.body.latitude;
  var longitude = req.body.longitude;
  var telephone = req.body.telephone;
  var name = req.body.name;
  var type = req.body.type;
  var address_type = req.body.address_type;

  table
    .findById(Id)
    .lean()
    .exec(function (err, data) {
      if (err) {
        res.status(404).json({ message: "id not found in the database", data: err, code: 0 });
        return;
      } else if (!data) {
        res.status(404).json({ message: "id not found in the database", data: "", code: 0 });
        return;
      }
      // if (data.user_id.toString() != user_id.toString()) {
      //   res.status(500).json({ message: "error", data: "Cannot change other user's address", code: 0 });
      // }
      var updateData = {
        // user_id: user_id,
        name:name,
        telephone:telephone,
        houseNo: houseNo,
        street: street,
        city: city,
        district: district,
        state: state,
        country: country,
        pincode: pincode,
        locationTag: locationTag,
        locality: locality,
        latitude: latitude,
        longitude: longitude,
        type,
        address_type,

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
};
