import React, { useEffect, useState } from "react";
import Slider from "react-slick";

import cookie from 'js-cookie';
import { convertCurrency } from "../../currencyConverter";
import ApiBaseUrl from "../../config";
import ReactStars from "react-rating-stars-component";


export default function RelatedProductSlider(props) {
  const[relatedProducts, setRelatedProducts] = useState([]);
  const [currency, setCurrency] = useState("");
  const[avgRating, setAvgRating]= useState('')
  function isDateInRange(targetDate, startDate, endDate) {
		const targetTimestamp = targetDate.getTime();
		const startTimestamp = startDate.getTime();
		const endTimestamp = endDate.getTime();
	  
		return targetTimestamp >= startTimestamp && targetTimestamp <= endTimestamp;
	  }
    useEffect(()=>{
        setCurrency(cookie.get("currency") ? cookie.get("currency") : "INR")

    },[])

  // dedupe related products (server or upstream may return duplicates)
  useEffect(()=>{
    const list = Array.isArray(props.product) ? props.product : [];
    const map = new Map();
    list.forEach(item => {
      const id = item?.product_id?._id || item?.product_id?.product_id || item?.product_id?.slug || JSON.stringify(item?.product_id);
      if(!map.has(id)) map.set(id, item);
    });
    setRelatedProducts(Array.from(map.values()));
  },[props.product]);

    
  
  // compute slidesToShow based on available items to avoid react-slick cloning
  const baseSlides = 5;
  const respSettings = [
    { breakpoint: 1601, slides: 4 },
    { breakpoint: 1200, slides: 3 },
    { breakpoint: 767, slides: 2 }
  ];

  const slidesToShow = Math.min(baseSlides, Math.max(1, relatedProducts.length || 1));

  const centerModeEnabled = (relatedProducts.length || 0) > slidesToShow;

  var settings = {
    infinite: (relatedProducts.length || 0) > slidesToShow,
    slidesToShow,
    slidesToScroll: 1,
    autoplay: true,
    centerMode: centerModeEnabled,
    autoplaySpeed: 2000,
    dots: false,
    centerPadding: '0px',
    responsive: respSettings.map(r => ({
      breakpoint: r.breakpoint,
      settings: {
        slidesToShow: Math.min(r.slides, Math.max(1, relatedProducts.length || 1)),
        slidesToScroll: 1,
        infinite: (relatedProducts.length || 0) > Math.min(r.slides, relatedProducts.length || 1),
        dots: false
      }
    }))
  };
  return (
    <>
   <div class="occasion-home-wrp">
				<div class="flora-full-container">
					<div class="flora-heading-box">
						<h3>Related Products</h3>
					</div>
          <Slider {...settings} class="occasion-slider" >
          {
            relatedProducts.length > 0 && relatedProducts.map((i, idx)=>{
            
              return(
//                   
<div class="flora-product-card from-related-pdt-slider" key={i?.product_id?._id || i?.product_id?.slug || idx}>
<a href={`/${i.product_id.slug}`}>
<div class="product-card-figur  " >
{
    i?.product_id?.reviews?.length > 0 ? 
    (() => {
      const totalRating = i.product_id?.reviews?.reduce((total, review) => total + review?.rating, 0);
      const avgRating = Number(totalRating / i.product_id?.reviews?.length);
      
      return (
        <div className='product-title-rating-right'>
          <div className="rating-inner"><p>{avgRating.toFixed(1)}</p></div>
          <div className='flora-row rating-full-box-right'>
            <ReactStars 
              value={avgRating}
              size={24}
              edit={false}
              isHalf={true}
              activeColor="#ffd700"
            />
          </div>
        </div>
      );
    })()
    :
    <div></div>
  }
  <span>{i?.product_id?.TypeOfProduct=='simple' ?   'Freshness Guaranteed'  : 'Satisfaction Guaranteed' }</span>
  {
   
   
    i?.product_id?.TypeOfProduct == "configurable" ?
    <img  src={`${ApiBaseUrl}/upload/${i.product_id.configurableData[0].images[0]}`} alt={i.product_id.product_name} />
    :
    i?.product_id?.TypeOfProduct =='simple' &&
    <img src={`${ApiBaseUrl}/upload/${i.product_id.simpleData[0].images[0]}`} alt={i.product_id.product_name}/>
  }
</div>
<div class="product-card-detail">
<h6>{i.product_id.product_name}</h6>

{
  i?.product_id?.TypeOfProduct== 'simple' ?
  <p class="price">
                       {currency && <>
                   
                           {i.product_id.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price"><span className="currency-symbol">{convertCurrency(i.product_id.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[0]}</span> <span>{convertCurrency(i.product_id.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[1]}</span><strong>Inclusive of all taxes</strong></span> : 
                    <span class="new-price"> <span className="currency-symbol">{convertCurrency(i.product_id.simpleData[0].selling_price, currency).split('  ')[0]} </span> <span>{convertCurrency(i.product_id.simpleData[0].selling_price, currency).split('  ')[1]} </span><strong>Inclusive of all taxes</strong></span>}
                    </>}
                    </p>
  :
  i?.product_id?.TypeOfProduct== 'configurable' && 
  <p class="price">                  {i.product_id.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price"> <span className="currency-symbol">{convertCurrency(i.product_id.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[0]} </span> <span>{convertCurrency(i.product_id.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[1]} </span><strong>Inclusive of all taxes</strong></span> : 
 <span class="new-price" > <span className="currency-symbol"> {convertCurrency(i.product_id.configurableData[0]?.selling_price, currency).split('  ')[0]} </span> <span> {convertCurrency(i.product_id.configurableData[0]?.selling_price, currency).split('  ')[1]} </span>  <strong>Inclusive of all taxes</strong> </span>}</p>
}

</div>
</a>
 </div>

            )
          }
          )
          
          }
           </Slider>
         
				</div>
			</div>
    </>
   
  );
}