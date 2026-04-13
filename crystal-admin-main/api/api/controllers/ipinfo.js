const { IPinfoWrapper, ApiLimitError } = require("node-ipinfo");

module.exports.ipInfo = async (req, res)=>{
const ipinfo = new IPinfoWrapper("5974f38f2131a4");
 let ipAddress = req.query.ip
 if(!ipAddress){
  ipAddress = req.headers['x-real-ip'] || req.connection.remoteAddress
 }
  if(!ipAddress){
    res.status(201).json({
      success:false
    })
  } else{
ipinfo.lookupIp(ipAddress).then((response) => {
  res.status(200).json({
    success:true,
    ipAddress,
    response
  })
},
(error) => {
  res.status(201).json({
    success:false,
    error
  })
    // if (error instanceof ApiLimitError){
    //     // handle api limit exceed error
    // } else {
    //     // handle other errors
    // }
});
  }


}

