var mongoose = require('mongoose');
var table = mongoose.model('pincodeses');
const { Readable } = require('stream');
var VendorsTable = mongoose.model("vendors");
const csv = require('csv-writer').createObjectCsvStringifier;
module.exports.AddOne = function(req, res) {
	table
	.create({
		pincode   : req.body.pincode,
		status : req.body.status,
		city: req.body.city,
		state: req.body.state,
	}, function(err, data) {
		if (err) {
			res
				.status(400)
				.json(err);
		} else {
			res
				.status(201)
				.json({"message":'ok',"data":data,"code":1});
		}
	});

};

module.exports.GetAll = function(req, res) {
	var offset = 0;
	var count = 5;
	var maxCount = 50;
	var DataFilter = {}
	if(req.query && req.query.keyword ){
		var keyword = req.query.keyword
		var numberCheck = ['0','1','2','3','4','5','6','7','8','9']
		// console.log(typeof(keyword));
		// console.log(keyword[0])
		if(numberCheck.includes(keyword[0]))
		{
			DataFilter = {pincode:+keyword}
			console.log('aaaaaaaaaaaaa')
		}
		else{
			DataFilter = {$or:[{city:{ $regex: keyword, $options: "i" }},{state:{ $regex: keyword, $options: "i" }}]}
		}
	}
	if (req.query && req.query.offset) {
		offset = parseInt(req.query.offset, 10);
	}

	if (req.query && req.query.count) {
		count = parseInt(req.query.count, 10);
	}

	if (isNaN(offset) || isNaN(count)) {
		res
			.status(400)
			.json({
				"message" : "If supplied in querystring, count and offset must both be numbers"
			});
		return;
	}

	if (count > maxCount) {
		res
			.status(400)
			.json({
				"message" : "Count limit of " + maxCount + " exceeded"
			});
		return;
	}

	table
		.find(DataFilter)
		// .skip(offset)
		// .limit(count)
		.sort({'created_at': -1})
		.exec(function(err, data) {
			if (err) {
				res
					.status(500)
					.json(err);
			} else {
				res
					.status(200)
					.json({"message":'ok',"data":data,"code":1});
			}
		});

};

module.exports.NAServicablePin = async function (req, res) {
	try{
	const data = await table.find().sort({ 'created_at': -1 });
	let Vendors = await VendorsTable.find({},{pinCodes:1})
	let allpinn = data.map((cc)=>cc.pincode)
	const csvStringifier= csv({
		header:[
			{
				id: "pincode",
		  title: "Pin Code",
			}
		]
	})
	let NAPin = []
	for(let i of Vendors){
		for(let j of i.pinCodes){
			if(!allpinn.includes(j.pincode) && !NAPin.includes(j.pincode)){
				NAPin.push({pincode:j.pincode})
			}
		}
	}
	
	const csvData = `${csvStringifier.getHeaderString()}${csvStringifier.stringifyRecords(NAPin)}`;
	// Set response headers for CSV download
	res.setHeader('Content-Type', 'text/csv');
	res.setHeader('Content-Disposition', `attachment; filename="vendor-pincode.csv"`);
  
	// Stream the CSV content to the client
	const stream = Readable.from(csvData);
	stream.pipe(res);
//  res.status(200).json({NAPin})
} catch (error) {
	console.error("Error generating CSV:", error);
	res.status(500).json({ message: "Internal Server Error" });
  }
};
module.exports.DownloadServicablePin = async function (req, res) { 
	try {
	  const data = await table.find().sort({ 'created_at': -1 });
	var file_Name = 'Serviceable-Pincodes'
	var report = file_Name + ".csv";


	const csvStringifier = csv({
	  header: [
		{
		  id: "pincode",
		  title: "Pin Code",
		},
		{
		  id: "city",
		  title: "City",
		},
		{
		  id: "state",
		  title: "State",
		},
	    {
			id: "vendors",
			title: "Vendors",
		}
  
	  ],
		
	});
  
	var products;
		
	var jsonData = [];
	for (var i = 0; i < data.length; i++) {
		let Vendors = await VendorsTable.find({pinCodes: {
			$elemMatch: {
			  pincode: data[i].pincode,
			},
		  }},{business_name: 1 })
      jsonData.push({
	  pincode: data[i].pincode,
	  city: data[i].city,
	  state: data[i].state,
	  vendors:Vendors.length > 0 ? Vendors.map((cc)=>cc.business_name).join(", ") : ""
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
	 
	 
	} catch (error) {
	  console.error("Error generating CSV:", error);
	  res.status(500).json({ message: "Internal Server Error" });
	}
  };

module.exports.GetAllActive = function(req, res) {	
	table
		.find({status:true})
		.sort({'created_at': 'desc'})
		// .skip(offset)
		// .limit(count)
		.exec(function(err, data) {
			if (err) {
				res
					.status(500)
					.json(err);
			} else {
				res
					.status(200)
					.json({"message":'ok',"data":data,"code":1});
			}
		});

};

module.exports.GetOne = function(req, res) {
	var id = req.params.id;
	table
	.findById(id)
	.exec(function(err, data) {
		var response = {
			status : 200,
			message : {"message":'ok',"data":data,"code":1}
		};
		if (err) {
			// console.log("Error finding user");
			response.status = 500;
			response.message = {"message":"ID not found " + id,"data":'',"code":0};
		} else if(!data) {
			// console.log("userId not found in database", id);
			response.status = 404;
			response.message = {"message":"ID not found " + id,"data":'',"code":0};
			
		}
		res
			.status(response.status)
			.json(response.message);
	});
};

module.exports.Update = function(req,res) {
	var id = req.body.id;
	// var emailId =  req.body.email;
	// var password = req.body.password;
	// console.log(userId);
	table
			.findById(id)
		// .findOne({"email":emailId,"password":password})
		// .select('username email')
		.exec(function(err,data) {
			if(err) {
				res
					.status(404)
					.json({"message":'id not found in the database',"data":err,"code":0});
					return;
			} else if(!data) {
				res
					.status(404)
					.json({"message":'id not found in the database',"data":'',"code":0})
					return;
			}
			var updateData = {
				pincode:req.body.pincode,
				status:req.body.status,
				city: req.body.city,
				state: req.body.state,
			}
			table.update({_id:id}, { $set: updateData},function(err,data){
				if(err) {
					res
						.status(500)
						.json({"message":'',"data":err,"code":0});
				} else {
					res
						.status(200)
						.json({"message":'ok',"data":'',"code":1});
						return;
				}
			})
		});
}

module.exports.DeleteOne = function(req,res) {
	var id = req.params.id;
	table
	.findByIdAndRemove(id)
	.exec(function(err,data) {
		if(err) {
			res
				.status(404)
				.json({"message":'',"data":err,"code":0});
		} else {
			res
				.status(200)
				.json({"message":'ok',"data":'',"code":1})
				return;
		}
	})
};


