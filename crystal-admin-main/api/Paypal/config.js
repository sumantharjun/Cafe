//var Settings = mongoose.model("settings");

const paypal = require('paypal-rest-sdk');
// paypal.configure({
//   mode: 'sandbox', // Change to 'live' for production
//   client_id: 'AT4JzRCiDpBK0srWBvvg0dq-VfkqfnT9SkOqOU-kUZAc3lNdk2ykYvXQGxKJ',
//   client_secret: 'EFZEfRB8bUARirZV-PxlvZNMtttrHIjk_Fdn9AmvBH536AVEcswoe5ZwWMku',
// });

// Mern credentials
// paypal.configure({
//   mode: 'live', // Change to 'live' for production
//   client_id: 'AcQg29MgO-CqIPg9WngdvhB-GUjfIKqbMjHKk44lVQyXvagOR1Y8vImJQqYXUaL9lTLTG-BK-AwGoacZ',
//   client_secret: 'EMKn75L5dMfuVbila6lAPmpB4mhRhQAG-CQcFVesxqI_CQwzvyo9ODtelIDp-dMIZlqNjqt6Tim8la3U',
// });

// live API credentials
paypal.configure({
  mode: 'live', // Change to 'live' for production
  client_id: 'AUO-EotfXHBZ21VoxF9oA3pR-8pMkCiZoy5xeQ-_q1wKTYO4i_qnz3yS9ZhADfDnb_X7Hqi7xdNzE0_i',
  client_secret: 'EGzr2PC4f4Qz7v2PGYD0R8d0PxnM66y7lCt48CzcNHnmimipZRZWQ7X3UfU3sV9tejtcYPJpRmPik-ef',
});


paypal_credentials = {
  clientId : 'AT4JzRCiDpBK0srWBvvg0dq-VfkqfnT9SkOqOU-kUZAc3lNdk2ykYvXQGxKJ',
  clientSecret : 'EFZEfRB8bUARirZV-PxlvZNMtttrHIjk_Fdn9AmvBH536AVEcswoe5ZwWMku',
  
}
module.exports = {paypal,paypal_credentials};



