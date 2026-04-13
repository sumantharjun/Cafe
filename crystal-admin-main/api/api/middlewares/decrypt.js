const secretKey = process.env.SECRET_KEY

const CryptoJS = require("crypto-js");

module.exports.decryptMiddleware = (req, res, next) => {
    const encryptedData = req.body.data;

    try {
        // Decrypt the data using the secret key
        const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
        const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));

        // Attach the decrypted data to the request object for further use in the route
        req.decryptedData = decryptedData;
        next();  // Move to the next middleware or route handler
    } catch (error) {
        // If decryption fails, return a 400 error
        return res.status(400).json({
            message: "Invalid encrypted data",
            error: error.message
        });
    }
};