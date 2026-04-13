import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { convertCurrency } from "../../currencyConverter";
import ApiBaseUrl from "../../config";


export default function ProductCard({product,sec}) {
// console.log("00", sec)
    let [currency, setCurrency] = useState("")
    const[altTags, setAltTags] = useState([])
    const[imgTitles, setImgTitles] = useState([])
    useEffect(()=>{
        setCurrency(cookie.get("currency") ? cookie.get("currency") : "INR")
    },[])
    function isDateInRange(targetDate, startDate, endDate) {
      const targetTimestamp = targetDate.getTime();
      const startTimestamp = startDate.getTime();
      const endTimestamp = endDate.getTime();
      
      return targetTimestamp >= startTimestamp && targetTimestamp <= endTimestamp;
      }
    return (
          

<div class="flora-product-card">
  {sec.section_name !== "Customer-Reviews" ? (
    <a href={`/${product.slug}`}>
      <div class="product-card-figur">
        {product.TypeOfProduct === 'simple' ? (
          <img src={`${ApiBaseUrl}/upload/${product?.simpleData?.images[0]}`} />
        ) : product.TypeOfProduct === 'configurable' && (
          product.configurableData.some((i) => i.default) ? (
            product.configurableData
              .filter((i) => i.default)
              .map((i, idx) => (
                <div className="product-page-large-figure" key={i.id}>
                  <img src={`${ApiBaseUrl}/upload/${i.images[0]}`} />
                </div>
              ))
          ) : (
            <div className="product-page-large-figure" key={product.configurableData[0].id}>
              <img src={`${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`} />
            </div>
          )
        )}
      </div>
      <div class="product-card-detail">
        <h6>{product.product_name}</h6>
        {product.TypeOfProduct === 'simple' ? (
          <p class="price">
            {currency && (
              <>
                {product.simpleData.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? (
                  <span class="new-price">
                    {convertCurrency(product.simpleData.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}
                  </span>
                ) : (
                  <span class="new-price">
                    {convertCurrency(product.simpleData?.selling_price, currency)}
                  </span>
                )}
              </>
            )}
          </p>
        ) : (
          product.configurableData.some((i) => i.default) ? (
            product.configurableData
              .filter((i) => i.default)
              .map((i) => (
                <p class="price">
                  {i?.selling_price.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? (
                    <span class="new-price">
                      {convertCurrency(i?.selling_price.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}
                    </span>
                  ) : (
                    <span class="new-price">
                      {convertCurrency(i?.selling_price, currency)}
                    </span>
                  )}
                </p>
              ))
          ) : (
            <p class="price">
              {product.configurableData[0].occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? (
                <span class="new-price">
                  {convertCurrency(product.configurableData[0].occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}
                </span>
              ) : (
                <span class="new-price">
                  {convertCurrency(product.configurableData[0]?.selling_price, currency)}
                </span>
              )}
            </p>
          )
        )}
      </div>
    </a>
  ) : (
    <div class="product-card">
      <div class="product-card-figur">
        {product.TypeOfProduct === 'simple' ? (
          <img src={`${ApiBaseUrl}/upload/${product?.simpleData?.images[0]}`} />
        ) : product.TypeOfProduct === 'configurable' && (
          product.configurableData.some((i) => i.default) ? (
            product.configurableData
              .filter((i) => i.default)
              .map((i, idx) => (
                <div className="product-page-large-figure" key={i.id}>
                  <img src={`${ApiBaseUrl}/upload/${i.images[0]}`} />
                </div>
              ))
          ) : (
            <div className="product-page-large-figure" key={product.configurableData[0].id}>
              <img src={`${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`} />
            </div>
          )
        )}
      </div>
      <div class="product-card-detail">
        <h6>{product.product_name}</h6>
        {product.TypeOfProduct === 'simple' ? (
          <p class="price">
            {currency && (
              <>
                {product.simpleData.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? (
                  <span class="new-price">
                    {convertCurrency(product.simpleData.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}
                  </span>
                ) : (
                  <span class="new-price">
                    {convertCurrency(product.simpleData?.selling_price, currency)}
                  </span>
                )}
              </>
            )}
          </p>
        ) : (
          product.configurableData.some((i) => i.default) ? (
            product.configurableData
              .filter((i) => i.default)
              .map((i) => (
                <p class="price">
                  {i?.selling_price.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? (
                    <span class="new-price">
                      {convertCurrency(i?.selling_price.occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}
                    </span>
                  ) : (
                    <span class="new-price">
                      {convertCurrency(i?.selling_price, currency)}
                    </span>
                  )}
                </p>
              ))
          ) : (
            <p class="price">
              {product.configurableData[0].occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? (
                <span class="new-price">
                  {convertCurrency(product.configurableData[0].occations.filter((cc) => isDateInRange(new Date(), new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}
                </span>
              ) : (
                <span class="new-price">
                  {convertCurrency(product.configurableData[0]?.selling_price, currency)}
                </span>
              )}
            </p>
          )
        )}
      </div>
    </div>
  )}
</div>

    )
}