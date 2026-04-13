import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { convertCurrency } from "../../currencyConverter";
import ApiBaseUrl from "../../config";
import ReactStars from "react-rating-stars-component";

export default function ProductCard({product}) {
// console.log("&&&&& ", product)
const[avgRating, setAvgRating]= useState('')
// const[avgRating, setAvgRating]= useState(product.ratings)
    let [currency, setCurrency] = useState("")
    const[altTags, setAltTags] = useState([])
    const[imgTitles, setImgTitles] = useState([])
    const[reviewCount, setReviewCount]= useState('')
    useEffect(()=>{
      calculateAverageRating(product.reviews)
        setCurrency(cookie.get("currency") ? cookie.get("currency") : "INR")
        setImgTitles(product.simpleData[0].titles ? product.simpleData[0].titles :product.configurableData[0]?.titles ? product.configurableData[0]?.titles :[])
        setAltTags(product.simpleData[0].altTags ? product.simpleData[0].altTags :product.configurableData[0]?.altTags?product.configurableData[0]?.altTags:[])
      },[])
    function isDateInRange(targetDate, startDate, endDate) {
      const targetTimestamp = targetDate.getTime();
      const startTimestamp = startDate.getTime();
      const endTimestamp = endDate.getTime();
      
      return targetTimestamp >= startTimestamp && targetTimestamp <= endTimestamp;
      }
      const calculateAverageRating = (arr) => {
        const reviews = arr;
        console.log("8888666 ", arr)
        if(Array.isArray(arr)){
    
          // setReviewCount(arr.length? arr.length:0)
          const totalRating = reviews.reduce((total, review) => total + review.rating, 0);
          console.log("888866688 ", totalRating)
          setAvgRating(Number(totalRating / reviews.length))
        }
        
      
        };
    return (
          

<div class="flora-product-card">
<a href={`/${product?.slug}`}>
 <div class="product-card-figur">
 {
     product?.TypeOfProduct=='simple' ? <img src={`${ApiBaseUrl}/upload/${product?.simpleData[0]?.images[0]}`} alt={altTags[0]? altTags[0]:product.product_name} title={imgTitles[0] ?imgTitles[0] :product.product_name}/>: product.TypeOfProduct === "configurable" &&
     (product.configurableData.some((i) => i.default) ? (
       product.configurableData
         .filter((i) => i.default)
         .map((i,idx) => (
           <div className="product-box-cat-page" key={i.id}>
             <img src={`${ApiBaseUrl}/upload/${i.images[0]}`} alt={altTags[idx] ? altTags[idx]:product.product_name} title={imgTitles[idx]?imgTitles[idx] :product.product_name}/>
           </div>
         ))
     ) : (
       <div className="product-box-cat-page" key={product.configurableData[0].id}>
         <img
           src={`${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`}
           alt={altTags[0]?altTags[0] :product.product_name} title={imgTitles[0]? imgTitles[0]:product.product_name}
         />
       </div>
     ))
 }
 
  
    </div>
    <div class="product-card-detail">
    <p className="pro-heading-bx">{product?.product_name}</p>
   
    {
     product?.TypeOfProduct=='simple' ? 
     <div className='plp-average-rating'>
     <p class="price">
     {currency && <>

      {product?.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(product?.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
 <span class="new-price">{convertCurrency(product?.simpleData[0]?.selling_price, currency)}</span>}
 </>}
 </p>
 { avgRating ? <a href={`/${product?.slug}`}>
<ReactStars value={avgRating}
size={20}
edit={false}
isHalf={true}
activeColor="#ffd700"/> 
</a>
:
<div></div>}
 </div>
 :
 (product.configurableData.some((i) => i.default) ? (
    product.configurableData
      .filter((i) => i.default)
      .map((i) => (
        <div className='plp-average-rating'>
        <p class="price">
    {i?.selling_price.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(i?.selling_price.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(i?.selling_price, currency)}</span>}</p>
{ avgRating ? <a href={`/${product?.slug}`}>
<ReactStars value={avgRating}
size={20}
edit={false}
isHalf={true}
activeColor="#ffd700"/> 
</a>
:
<div></div>}</div>
      ))
  ) : (
    <div className='plp-average-rating'>
    <p class="price">
    {product.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(product.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span>}</p>
{ avgRating ?<a href={`/${product?.slug}`}>
<ReactStars value={avgRating}
size={20}
edit={false}
isHalf={true}
activeColor="#ffd700"/> 
</a>
:
<div></div>}</div>
  ))
    }
    
    </div>
    </a>
    </div>
    )
}