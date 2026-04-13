
const cron = require('node-cron');

// Schedule the job to run daily at midnight (00:00)
cron.schedule('0 0 * * *', () => {
  require('./updateCurrencyRates');
});
