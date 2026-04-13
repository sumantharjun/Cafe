
import exchangeRates from './exchangeRates.json'
const currencyCodes = {
  "INR": "₹",
  "AUD": "$",
  "GBP": "£",
  "CAD": "C$",
  "EUR": "€",
  "NZD": "$",
  "RUB": "₽",
  "SAR": "﷼",
  "SGD": "$",
  "USD": "$",
  "AED": "AED"
}

export function convertCurrency(amountInRupees, targetCurrency) {
  if(!targetCurrency || targetCurrency == '₹'){
    targetCurrency = "INR"
  }
 
  const exchangeRate = exchangeRates[`INR${targetCurrency}`];
  const convertedAmount = amountInRupees * exchangeRate;
  return `${currencyCodes[targetCurrency]}  ${convertedAmount.toFixed(2)}`;
}
export function convertCurrency2(amountInRupees, targetCurrency) {
  if(!targetCurrency || targetCurrency == '₹'){
    targetCurrency = "INR"
  }
 
  const exchangeRate = exchangeRates[`INR${targetCurrency}`];
  const convertedAmount = amountInRupees * exchangeRate;
  return convertedAmount.toFixed(2)
}
