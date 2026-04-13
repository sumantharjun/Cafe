// updateCurrencyRates.js

const axios = require('axios');
const fs = require('fs');

const currencyApiUrl = 'http://api.exchangerate.host/live?access_key=8804cd17ffc84ad9302fc8da1be19d7e&currencies=AUD,EUR,GBP,CAD,NZD,RUB,SAR,SGD,AED,USD& source=INR';
const currencyRatesFilePath = './exchangeRates.json';

axios.get(currencyApiUrl)
  .then((response) => {
    const currencyRates = response.data.quotes;
    fs.writeFileSync(currencyRatesFilePath, JSON.stringify({...currencyRates,"INRINR":1}));
  })
  .catch((error) => {
    console.error('Error updating currency rates:', error);
  });
