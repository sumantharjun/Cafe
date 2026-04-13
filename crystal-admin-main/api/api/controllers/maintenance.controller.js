var mongoose = require('mongoose');
var table = mongoose.model('maintenance');
var multer = require('multer');
var fileStorage = multer.diskStorage({
	destination: function (req, file, cb) {
		cb(null, './public/upload/')
	},
	filename: function (req, file, cb) {

		var ext = file.mimetype.split("/");
		cb(null, uniqueId(10) + '' + Date.now() + '.' + ext[1]);
	}
});
var upload = multer({
	storage: fileStorage,
}).any();

function uniqueId(length) {
	var result = '';
	var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	var charactersLength = characters.length;
	for (var i = 0; i < length; i++) {
		result += characters.charAt(Math.floor(Math.random() * charactersLength));
	}
	return result;
}

// module.exports.AddOne = function (req, res) {
// 	console.log("POST new data --==>>");

// 	upload(req, res, function (err) {
// 		console.log("api hitted --===>>")
// 		var banner = '';
// 		if(req.files[0].fieldname == 'banner'){
// 			banner = req.files[0].filename
// 		}
// 		table
// 			.create({
// 				banner: banner,
// 				disclaimer: req.body.disclaimer,
// 				status: req.body.status,
// 			}, function (err, data) {
// 				if (err) {
// 					console.log("Error creating");
// 					res
// 						.status(400)
// 						.json(err);
// 				} else {
// 					console.log("created!", data);
// 					res
// 						.status(201)
// 						.json({ "message": 'ok', "data": data, "code": 1 });
// 				}
// 			});
// 	})
// };

module.exports.GetOne = function (req, res) {


	table
		.findOne({})
		.exec(function (err, data) {
			if (err) {
				return res
					.status(500)
					.json(err);
			} else {
				return res
					.status(200)
					.json({ "message": 'ok', "data": data, "code": 1 });
			}
		});

};



module.exports.Update = async function (req, res) {
	upload(req, res, async function (err) {
		var banner = '';
		if(req.files[0] && req.files[0].fieldname == 'banner'){
			banner = req.files[0].filename
		}
	var Id = req.body.id;

	var count = await table.count()
	if(count == 0){
		table
		.create({
			banner: banner,
			disclaimer: req.body.disclaimer,
			status: req.body.status,
		}, function (err, data) {
			if (err) {
				console.log("Error creating");
				return res
					.status(400)
					.json(err);
			} else {
				console.log("created!", data);
				return res
					.status(201)
					.json({ "message": 'ok', "data": data, "code": 1 });
			}
		});
	}
	else{

		table
			.findById(Id)
			.exec(function (err, data) {
				if (err) {
					res
						.status(404)
						.json({ "message": 'err', "data": err, "code": 0 });
					return;
				} else if (!data) {
					res
						.status(404)
						.json({ "message": 'id not found in the database', "data": '', "code": 0 })
					return;
				}
				if (banner) {
					banner = banner
				} else {
					banner = data.banner
				}

				var updateData = {
					banner: banner,
					disclaimer: req.body.disclaimer,
					status: req.body.status,
				}
				table.update({ _id: Id }, { $set: updateData }, function (err, data) {
					if (err) {
						res
							.status(500)
							.json({ "message": '', "data": err, "code": 0 });
					} else {
						res
							.status(200)
							.json({ "message": 'ok', "data": '', "code": 1 });
						return;
					}
				})
			});
		}
	})
}

// module.exports.DeleteOne = function (req, res) {
// 	var Id = req.body._id;
// 	table
// 		.findByIdAndRemove(Id)
// 		.exec(function (err, data) {
// 			if (err) {
// 				res
// 					.status(404)
// 					.json({ "message": '', "data": err, "code": 0 });
// 			} else {
// 				res
// 					.status(200)
// 					.json({ "message": 'ok', "data": '', "code": 1 })
// 				return;
// 			}
// 		})
// };