import React, { useEffect, useState } from 'react'
import cookie from 'js-cookie';
import AddReview from './addReview';
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import axiosInstance from "@/axiosConfig";
import swal from 'sweetalert';
import { convertCurrency } from '../../currencyConverter';
import ApiBaseUrl from '../../config';
import RelatedProductsSlider from './RelatedProductsSlider'
import { Button, Form, Modal } from 'react-bootstrap';
import { useRouter } from 'next/router';
import Moment from 'react-moment';
import { trackAddToCart, trackViewItem } from '../../gaevents';
import { title } from 'process';

import ReactStars from "react-rating-stars-component";
import Head from 'next/head';
const secretKey ='w3$Z8fGk#1Jd9@2kL6mPzAqTp3VxC4Bn'
import CryptoJS, { enc } from 'crypto-js';
function Product(props) {
	const router = useRouter()
	const [ProductSpecification, setProductSpecification] = useState('')
    let [addtoCartLoading, setaddtoCartLoading] = useState(false)
    let [Product, setProduct] = useState(props.props.data[0])
    let [Pincode, setPincode] = useState(cookie.get('pinCode') ? cookie.get('pinCode') :"")
    let [Quantity, setQuantity] = useState(1)
    const [cartData , setCartData] = useState("")
    let [productAvailabilityText, setproductAvailabilityText] = useState("")
	const[longDescription, setLongDescription] = useState("")
	const [shortDescription, setShortDescription] = useState('')
	const [vendorDescription, setVendorDescription] = useState('')
	const[disclaimer, setDisclaimer] = useState('');
	const [currency, setCurrency] = useState("")
	const [Attributes, setAttributes] = useState({})
	const [SelectedAttributes, setSelectedAttributes] = useState('')
	const [optioSelectedAttributes, setoptioSelectedAttributes] = useState({})
	const [AttributeAvailability, setAttributeAvailability] = useState('')
	const [AvailableCrossShell, setAvailableCrossShell] = useState([])
    const [Settings , setSettings] = useState('')
    const [SameDayTimeLeft , setSameDayTimeLeft] = useState(0)
    const [interval , setinterval] = useState('')
	const[altTags, setAltTags] = useState([])
	// const[avgRating, setAvgRating]= useState(props.props.data[0].ratings)
	const[avgRating, setAvgRating]= useState('')
	const[reviewCount, setReviewCount]= useState(props.props.data[0].ratingsCount)
	const[imgTitles, setImgTitles] = useState([])
	const [slaLowerLimit, setSlaLowerLimit]=useState("")
  const [slaUpperLimit, setSlaUpperLimit]=useState("")
  const [willBeDeliveredBy, setWillBeDeliveredBy]=useState("")
  const [windowWidth, setWindowWidth] = useState(0);

  useEffect(() => {
    // Only run on the client side
    if (typeof window !== 'undefined') {
      const handleResize = () => {
        setWindowWidth(window.innerWidth);
      };

      // Set initial window width
      setWindowWidth(window.innerWidth);

      // Add event listener to track window resize
      window.addEventListener('resize', handleResize);

      // Clean up the event listener on component unmount
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, []);


  const encryptData = (data) => {
	// console.log("87878",CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString() )
	return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
};
const decryptData = (encryptedData) => {
	const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
	return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};
	function isDateInRange(targetDate, startDate, endDate) {
		const targetTimestamp = targetDate.getTime();
		const startTimestamp = startDate.getTime();
		const endTimestamp = endDate.getTime();
	  
		return targetTimestamp >= startTimestamp && targetTimestamp <= endTimestamp;
	  }

	const [CrossShell, setCrossShell] = useState(props?.props?.data[0]?.crossSellProduct?.map((pro)=>{
		// console.log("777888",pro)
		return {
			_id:pro?.product_id?._id,
			Quantity:0,
			image: pro.product_id?.TypeOfProduct=='simple' ?pro.product_id?.simpleData[0]?.images[0]: pro.product_id?.TypeOfProduct=='configurable' && pro.product_id?.configurableData[0]?.images[0],
			// price:pro.product_id?.simpleData[0]?.selling_price,
			price: pro.product_id?.TypeOfProduct=='simple'? pro.product_id?.simpleData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? pro.product_id?.simpleData[0].occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : pro.product_id?.simpleData[0]?.selling_price : pro.product_id?.TypeOfProduct=='configirable' && pro.product_id?.configurableData[0]?.occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? pro.product_id?.configurableData[0].occations?.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price : pro.product_id?.configurableData[0]?.selling_price,
			
			name:pro?.product_id?.product_name,
			type:pro?.product_id?.TypeOfProduct,
			prod:pro?.product_id
		}
	}).filter((re)=>re?._id ))

    const [CrossShellpopup, setCrossShellpopup]= useState(false);

	function calculateTimeLeft(targetDate, cutoffDateTime2) {
		const now = cutoffDateTime2;
		now.setSeconds(now.getSeconds() + 1);        
		const difference = targetDate - now;
	
		if (difference <= 0) {
			setSameDayTimeLeft(0);
			clearInterval(interval);
			return;
		}
	
		const hours = String(Math.floor((difference % (1000 * 60 * 60  *24)) / (1000 * 60 * 60))).padStart(2, '0');
		const minutes = String(Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
		const seconds = String(Math.floor((difference % (1000 * 60)) / 1000)).padStart(2, '0');
	
		if(hours === "00" && minutes === "00" && seconds === "00"){
			setSameDayTimeLeft(0);
			clearInterval(interval);
			return;
		}
	
		setSameDayTimeLeft(`${hours}:${minutes}:${seconds}`);
	}
	
	const getSettings = async()=>{
        let Response = await axiosInstance.get(`/admin/pincodeSetting/one`)
        // console.log("66666666666", Response.data.data)
        setSettings(Response.data.data)
        if(Response.data.data.sameDayCutOffTime){
			let cutoffDateTime = new Date(new Date(Response.data.data.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
			let cutoffDateTime2 = new Date(new Date(Response.data.data.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
			
			cutoffDateTime.setHours(Response.data.data.sameDayCutOffTime.split(':')[0]);
            cutoffDateTime.setMinutes(Response.data.data.sameDayCutOffTime.split(':')[1]);
			let Intervel = setInterval(()=>{
				calculateTimeLeft(cutoffDateTime, cutoffDateTime2)
			},1000)
			setinterval(Intervel)
        }
		return ()=>{
			if(interval){
				clearInterval(interval);
			}
		}  
    }
	const getCart = async(cartId)=>{
        let Response = await axiosInstance.get(`/getCart/${cartId}`)
        if(Response.status = 200){
            setCartData(Response.data.data)
        }
    }
    const createEmptyCart = async (call)=>{
    const Response = await axiosInstance.post('/emptyCart')
	setCartData(Response.data.data)
    cookie.set("cartId",Response.data.data._id)
	if(call == 'addons'){
		addToCartWithAddons()
	} else {
		addToCart(call)
	}
    }
	const checkCrossAvailability = async (productss, pin)=>{
		try {
		const Response = await axiosInstance.post('/user/productfi/crossSell',{pincode:pin, product_ids:productss.map((cc)=>cc._id)})
		setAvailableCrossShell(Response.data.data.filter((ccc)=>!ccc.outOfStock).map((pro)=>{
			return productss.filter((pp)=>pp._id == pro._id)[0]
		}))
		} catch (error) {
			console.log(error)
		}
		
	}
	const checkAvailability = async (pin)=>{
		if(!pin){
			swal("Please add pincode to check availability")
			return
		}else if(String(pin).length != 6){
			swal("You have entered invalid pincode")
			return
		}
		const Response = await axiosInstance.post('/checkProdAtPincode',{pincode:pin, product_id:Product._id})
		setproductAvailabilityText(Response.data.message)
		checkCrossAvailability(CrossShell, pin)
		if(Response.data.available){
			if(cartData?.pincode != pin && cartData?.cartDetail?.length > 0){
				swal(`You already have items in your cart for ${cartData?.pincode} pincode, please remove items of this pincode to continue for ${pin} pincode`)
				return
			}
			cookie.set("pinCode", pin)
		} else{
			cookie.remove("pinCode")
		}
	}
    
    const addToCart = async(type)=>{
		try {
			if(!cookie.get("pinCode")){
				swal("Please check item's availability at your pincode before adding it into your cart")
				return
			} 
			if(cookie.get("pinCode") != cartData.pincode && cartData?.CartDetail?.length > 0){
				swal(`You already have some items for ${cartData.pincode}, remove those items from the cart to continue shopping for ${cookie.get("pinCode")}`)
				return
			}
			if(!cookie.get('cartId')){
				await createEmptyCart(type)
				return
			}
			let arr = []
			if(Array.isArray(cartData?.CartDetail)){
				
				if(cartData.CartDetail.filter((cur)=>cur?.product_id == Product._id && cur.variant_name == SelectedAttributes?.variant_name).length > 0){
					arr = [...cartData.CartDetail.filter((cur)=>cur?.product_id != Product._id), {...cartData.CartDetail.filter((cur)=>cur?.product_id == Product._id)[0], qty : cartData.CartDetail.filter((cur)=>cur?.product_id == Product._id)[0].qty + Quantity, variant_name : SelectedAttributes ? SelectedAttributes.variant_name : ""}]
				} else {
					arr = [...cartData.CartDetail,{TypeOfProduct:Product.TypeOfProduct,product_id:Product._id,qty:Quantity, variant_name : SelectedAttributes ? SelectedAttributes.variant_name : ""}]
				}
			}else {
				arr =[{TypeOfProduct:Product.TypeOfProduct,product_id:Product._id,qty:Quantity, variant_name : SelectedAttributes ? SelectedAttributes.variant_name : ""}]
			}
		trackAddToCart(Product.SKUCode, Product.product_name, Quantity, Product.TypeOfProduct == 'simple' ? Product.simpleData[0].selling_price	: Product.configurableData.filter((cc)=>cc.variant_name == SelectedAttributes.variant_name)[0].selling_price)
		let tempObj={
			cartDetail:arr, cartId:cookie.get('cartId'),pincode:cookie.get("pinCode")
		}
		const encryptedObj=encryptData(tempObj)
		const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })
		const decryptedData = decryptData(Response.data.data);
		setCartData(decryptedData)
		if(type == 'buy'){
			window.location = '/checkout'
		 }
		// else {
		// 	swal("Product added in your cart")
		//  }
		const storageChangeEvent = new CustomEvent('localCartChanged', {
			detail: { key: 'CartData', newValue: Response.data.data }
		  });
		 window.dispatchEvent(storageChangeEvent);
		
			
		} catch (error) {
			if(Array.isArray(error?.response?.data?.data)){
				swal(error?.response?.data?.data.join(','))
			}else{
				swal('Something went wrong')
			}
			
		}

    }
	const addToCartWithAddons = async()=>{
		try {
			if(!cookie.get('cartId')){
				await createEmptyCart('addons')
				return
			}
			if(cookie.get("pinCode") != cartData.pincode && cartData?.CartDetail?.length > 0){
				swal(`You already have some items for ${cartData.pincode}, remove those items from the cart to continue shopping for ${cookie.get("pinCode")}`)
				return
			}
			setCrossShellpopup(false)
			let addons = AvailableCrossShell.filter((cross)=>cross.Quantity).map((currr)=>{
				return ({
					//   TypeOfProduct:'simple',
					    TypeOfProduct:currr.type,
						qty : currr.Quantity,
						product_id:currr._id,
						variant_name:currr.prod.TypeOfProduct=='configurable' ? currr.prod.configurableData[0]?.variant_name : "",
					}
				)
			})
			let arr = []
			if(Array.isArray(cartData?.CartDetail)){
				if(cartData.CartDetail.filter((cur)=>cur?.product_id == Product._id).length > 0){
					arr = [...cartData.CartDetail.filter((cur)=>cur?.product_id != Product._id), {...cartData.CartDetail.filter((cur)=>cur?.product_id == Product._id)[0], qty : cartData.CartDetail.filter((cur)=>cur?.product_id == Product._id)[0].qty + Quantity, variant_name : SelectedAttributes ? SelectedAttributes.variant_name : ""}]
				} else {
					arr = [...cartData.CartDetail,{TypeOfProduct:Product.TypeOfProduct,product_id:Product._id,qty:Quantity, variant_name : SelectedAttributes ? SelectedAttributes.variant_name : ""}]
				}
			}else {
				arr =[{TypeOfProduct:Product.TypeOfProduct,product_id:Product._id,qty:Quantity, variant_name : SelectedAttributes ? SelectedAttributes.variant_name : ""}]
			}
			let tempObj={cartDetail:[...arr,...addons], cartId:cookie.get('cartId'),pincode:cookie.get("pinCode")}
			let encryptedObj=encryptData(tempObj)
		const Response = await axiosInstance.post('/updateCart',{ data: encryptedObj })		// itemId, itemName, quantity, price
		trackAddToCart(Product.SKUCode, Product.product_name, Quantity, Product.TypeOfProduct == 'simple' ? Product.simpleData[0].selling_price	: Product.configurableData.filter((cc)=>cc.variant_name == SelectedAttributes.variant_name)[0].selling_price)
		const decryptedData = decryptData(Response.data.data);
		setCartData(decryptedData)
		swal("Product added in your cart")
		const storageChangeEvent = new CustomEvent('localCartChanged', {
			detail: { key: 'CartData', newValue: Response.data.data }
		  });
		 window.dispatchEvent(storageChangeEvent);
			
		} catch (error) {
			if(Array.isArray(error?.response?.data?.data)){
				swal(error?.response?.data?.data.join(','))
			}else{
				swal('Something went wrong')
			}
		}
    }

	function transformText(input) {
		return input.replace(/-/g, ' ').replace(/(?:^|\s)\S/g, char => char.toUpperCase());
	  }
	  const calculateAverageRating = (arr) => {
		const reviews = arr;
		
		if(Array.isArray(arr)){

			setReviewCount(arr.length? arr.length:0)
			const totalRating = reviews.reduce((total, review) => total + review.rating, 0);
			// console.log("8888666 ", totalRating)
			setAvgRating(Number(totalRating / reviews.length))
		}
		
	
	  };
	const handleCardSection= async (event)=>{
		const card = event.currentTarget;
		// const card = document.querySelector('.card');
		const isOpen = card.classList.contains('open-section');
		if(isOpen){
			card.classList.remove('open-section');
		}
		else{
			card.classList.add('open-section');
		}
	}
    useEffect(()=>{
		// console.log(props)
		trackViewItem(props.props.data[0].SKUCode, props.props.data[0].product_name)
     getSettings()
	 calculateAverageRating(props.props.data[0].reviews)
	 console.log("888882222", props.props.data[0])
		setLongDescription(props.props.data[0].longDesc && props.props.data[0].longDesc)
		setProductSpecification(props.props.data[0].productSpecification && props.props.data[0].productSpecification)
		setShortDescription(props.props.data[0].shortDesc && props.props.data[0].shortDesc)
		setWillBeDeliveredBy(props.props.data[0].willBeDeliveredBy && props.props.data[0].willBeDeliveredBy)
		setSlaLowerLimit(props.props.data[0].slaLowerLimit && props.props.data[0].slaLowerLimit)
		setSlaUpperLimit(props.props.data[0].slaUpperLimit && props.props.data[0].slaUpperLimit)
		setVendorDescription(props.props.data[0].vendorDesc && props.props.data[0].vendorDesc)
		setDisclaimer(props.props.data[0].disclaimer && props.props.data[0].disclaimer)
		setCurrency(cookie.get("currency") ? cookie.get("currency") : "INR")
		setImgTitles(props.props.data[0].simpleData[0].titles ?props.props.data[0]?.simpleData[0]?.titles : props.props.data[0]?.configurableData[0]?.titles ? props.props.data[0]?.configurableData[0]?.titles :[])
		setAltTags(props.props.data[0].simpleData[0].altTags ? props.props.data[0]?.simpleData[0]?.altTags :  props.props?.data[0]?.configurableData[0]?.altTags ? props.props.data[0]?.configurableData[0]?.altTags:[])
		if(cookie.get('cartId')){
            getCart(cookie.get('cartId'))
        }
		if(cookie.get('pinCode')){
			checkAvailability(cookie.get('pinCode'))
		}
		// if(props.props.data[0].TypeOfProduct = "configurable" && props.props.data[0].configurableData?.length > 0){
		if( props.props.data[0].configurableData?.length > 0){
			let obj ={}
			for (let i of props.props.data[0].configurableData){
               for(let v of i.attributes){
				if(obj[v.attributeName]){
					obj[v.attributeName] = [...obj[v.attributeName].filter((cur)=>cur != v.attributeValue), v.attributeValue]
				} else{
					obj[v.attributeName] = [ v.attributeValue]
				}
			   }
			}
			let optio = {}
				for(let v of props.props.data[0].configurableData[0].attributes){
					optio[v.attributeName] = v.attributeValue
				}
			setSelectedAttributes(props.props.data[0].configurableData[0])	
			setoptioSelectedAttributes(optio)
			setAttributes(obj)
		}
		window.addEventListener('HeaderlocalCartChanged', (event)=>{
			setCartData(event.detail.newValue)
		});
		return () => {
		  window.removeEventListener('HeaderlocalCartChanged', ()=>{console.log('')});
		}; 
    },[])
  return (
<>
{Product && <main class="page-content pdp-bottom-section-sticky">
<div class="content-width-box">
<nav aria-label="breadcrumb">
  <ol class="breadcrumb product-breadcrumbs">
      <li class="breadcrumb-item"><a href="/">Home</a></li>
      {router?.query?.procat?.map((cc, index)=>{
		if (index === router.query.procat.length - 1) {
			return <li class="breadcrumb-item custom-breadcrumb-item active" aria-current="page">{transformText(cc)}</li>
		} else {
			return <li class="breadcrumb-item custom-breadcrumb-item"><a href={`/${router.query.procat.slice(0, index + 1).join("/")}`}>{transformText(cc)}</a></li>
		}
	  })}
    </ol>
  </nav>
  </div>
			<div class="flora-full-container content-width-box">
				<div class="flora-row product-page-wrap">
					
					<div class="flora-half-col product-left-slide-box">
						<div className="product-wrp-left-image">
						<Carousel
						
                    showArrows={true}
                    emulateTouch={true}
                    dynamicHeight={true}
                    useKeyboardArrows={true}
                    infiniteLoop={true}
                    showStatus={false}
					showThumbs={windowWidth>= 768?true:false}
                  >
				  {
					Product.TypeOfProduct=='simple'? Product.simpleData[0].images.map((i,idx)=>{
						// console.log("55555", Product)
						return(
<div class="product-page-large-figure">
								<img src={`${ApiBaseUrl}/upload/${i}`} alt={altTags[idx]? altTags[idx]:Product.product_name} title={imgTitles[idx]? imgTitles[idx]:Product.product_name} />
							</div>
						)
					})
					:
					Product.TypeOfProduct=='group ' ? Product.groupData[0].images.map((i,idx)=>{
						return(<div class="product-page-large-figure">
						<img src={`${ApiBaseUrl}/upload/${i}`} alt={altTags[idx]? altTags[idx]:Product.product_name} title={imgTitles[idx]? imgTitles[idx]:Product.product_name}/>
					</div>)
				  }
					) : Product.TypeOfProduct=='configurable' &&  Product.configurableData.filter((ccc)=>ccc.images.length > 0).map((cc)=>{
							return (
								cc.images.map((im,idx)=>{
									return <div class="product-page-large-figure">
									<img src={`${ApiBaseUrl}/upload/${im}`}alt={altTags[idx] ? altTags[idx]:Product.product_name} title={imgTitles[idx] ?imgTitles[idx] :Product.product_name}/>
									</div> 
								})
					// 			<div class="product-page-large-figure">
					// <img src={`${ApiBaseUrl}/upload/${cc.images[0]}`}/>
					// </div> 
							)
						
					}) 
				}
				
                   
                  </Carousel>

						</div>
					
						
					</div>
					<div class="flora-half-col productcontent-right-data">
						<div class="product-content">
							{/* <div class="item-code-row flora-row">
								<div class="product-item-code">
									<h6>Item Code : ({Product.SKUCode})</h6>
								</div>
							</div> */}
							<div class="product-title">
								<div className='product-title-rating-left'>

								<h1>{Product.product_name}</h1>
								{SelectedAttributes.variant_name &&<span>{SelectedAttributes.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")}</span>}
								</div>
{
	avgRating ?
	<div className='product-title-rating-right'>
		<span className='rating-number'><strong>{avgRating}</strong></span>
		<span className='rating-full-box-right'>
<ReactStars value={avgRating}
size={24}
edit={false}
isHalf={true}
activeColor="#ffd700"/> | <a class="highlight-text-content" href="#review-section-redirected"> <span className='total-reviews-text'>{reviewCount +" "} {reviewCount>1 ?'Reviews':'Review'}</span></a>
</span>
</div>
:
<div></div>
}
							</div>
							{Product.TypeOfProduct=='simple' && Product.simpleData && <div class="product-price">
							{Product.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <p><span class="new-price-product"><span className="currency-symbol">{convertCurrency(Product.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[0] } </span> <span>{convertCurrency(Product.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[1] } </span>   </span></p> : 
								<p>{Product.simpleData[0].mrp>Product.simpleData[0].selling_price && <span class="product-old-prcie"><span className="currency-symbol">{convertCurrency(Product.simpleData[0].mrp, currency).split('  ')[0]}</span>  <span>{convertCurrency(Product.simpleData[0].mrp, currency).split('  ')[1]}</span></span>} <span class="new-price-product"> <span className="currency-symbol">{convertCurrency(Product.simpleData[0].selling_price, currency).split('  ')[0]} </span>  <span>{convertCurrency(Product.simpleData[0].selling_price, currency).split('  ')[1]} </span></span><span className="inclu-product"><strong>Inclusive of all taxes</strong></span></p>}
								
								
							</div>}
							{Product.TypeOfProduct=='groupData' && Product.groupData && <div class="product-price">
								<p>{Product.groupData[0].mrp>Product.groupData[0].selling_price && <span class="product-old-prcie"><span className="currency-symbol" >{convertCurrency(Product.groupData[0].mrp, currency).split('  ')[0]}</span>  <span >{convertCurrency(Product.groupData[0].mrp, currency).split('  ')[1]}</span> </span>} <span class="new-price-product"> <span className="currency-symbol">{convertCurrency(Product.groupData[0].selling_price, currency).split('  ')[0] }  </span>    <span>{convertCurrency(Product.groupData[0].selling_price, currency).split('  ')[1] }  </span> </span><span className="inclu-product"><strong>Inclusive of all taxes</strong></span></p>
								
							</div>}
							
							{SelectedAttributes && <div class="product-price">
							{SelectedAttributes.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <p><span class="new-price-product"> <span className="currency-symbol">{convertCurrency(SelectedAttributes.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[0]} </span>  <span>{convertCurrency(SelectedAttributes.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency).split('  ')[1]} </span> </span></p> :
								<p>{SelectedAttributes.mrp>SelectedAttributes.selling_price && <span class="product-old-prcie" > <span className="currency-symbol">{convertCurrency(SelectedAttributes.mrp, currency).split('  ')[0]} </span>  <span>{convertCurrency(SelectedAttributes.mrp, currency).split('  ')[1]} </span></span>} <span class="new-price-product" > <span className="currency-symbol">{convertCurrency(SelectedAttributes.selling_price, currency).split('  ')[0]} </span>  <span>{convertCurrency(SelectedAttributes.selling_price, currency).split('  ')[1]} </span>  </span> <span className="inclu-product"><strong>Inclusive of all taxes</strong></span></p>}

							</div>}
							{/* <div class="product-price">
								<p><span class="product-old-prcie">INR1999.00</span> <span class="new-price-product">INR1399.00</span></p>
								<h6>Inclusive of all taxes</h6>
							</div> */}
							<div class="pincode-check">
								<form onSubmit={(e)=>{
									e.preventDefault()
									checkAvailability(Pincode)
								}}>
									<h6 class="product-small-heading">Enter Delivery Pincode </h6>
									<div class="form-group">
										<input type="text" name="pincode" class="form-group" value={Pincode}  placeholder="Enter Pincode" onChange={(e)=>{
											setproductAvailabilityText("")
											if(String(e.target.value).length <= 6){
												setPincode(e.target.value)
												if(String(e.target.value).length == 6){
													checkAvailability(e.target.value)
												}
											}
										}}/>
										<button type="submit"><i class="fa-solid fa-location-dot"></i></button>
									</div>
									<p style={productAvailabilityText === 'This Product is available at this pincode!' ? { color: '#228B22' } : productAvailabilityText === 'This Product is not available at this pincode!' ? { color: '#3d4094' }:{}}>
  {productAvailabilityText}
</p>
								</form>
							</div>
							{Object.keys(Attributes).length > 0 && (
  <>
    <div className="product-type-varient">
      {Object.keys(Attributes).map((att) => (
        <div className="product-varient-row" key={att}>
          <label className="product-small-heading">Select {att}</label>
          <div className="product-buttons-group">
            {Attributes[att].map((opt) => (
              <button
                key={opt}
                className={`product-button ${opt === optioSelectedAttributes[att] ? 'selected' : ''}`}
                onClick={() => {
                  let identifier = '';
                  let obj = { ...optioSelectedAttributes };
                  obj[att] = opt;
                  setoptioSelectedAttributes(obj);
                  for (let i of Object.keys(obj)) {
                    identifier += `__${i}__${obj[i]}`;
                  }
                  if (Product.configurableData.filter((pro) => pro.variant_name === identifier.split("__").splice(1).join("__")).length > 0) {
                    setAttributeAvailability('');
                    setSelectedAttributes(Product.configurableData.filter((pro) => pro.variant_name === identifier.split("__").splice(1).join("__"))[0]);
                  } else {
                    setAttributeAvailability('Selected Variant is not available');
                  }
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
    {AttributeAvailability && (
      <div className='product-type-varient-error'>
        <p>{AttributeAvailability}</p>
      </div>
    )}
  </>
)}
 
							
							{/* {
								Product?.upSellProduct?.length > 0 && <div class="product-choose">
								<h6 class="product-small-heading">You can also choose</h6>
								<ul class="flora-row">
									{
									Product.upSellProduct.length > 0 &&	Product.upSellProduct.map((i)=>{
                                             return(

									<li>
										<a href={`/${i?.product_id?.slug}`}>
											<div class="choose-fig">
											{ i.product_id?.TypeOfProduct =='simple' ? <img src={`${ApiBaseUrl}/upload/${i.product_id?.simpleData[0]?.images[0]}`} alt={i.product_id.product_name}/> : i.product_id.TypeOfProduct === "configurable" &&
											 <img src={`${ApiBaseUrl}/upload/${i.product_id.configurableData[0].images[0]}`} alt={i.product_id.altTags?i.product_id.altTags :i.product_id.product_name} />
 }
											</div>
											<div class="choose-content">
												<p>{i?.product_id?.product_name}</p>
												<p>{i?.product_id?.TypeOfProduct=='simple' ?convertCurrency(i?.product_id?.simpleData[0].selling_price, currency): i?.product_id?.TypeOfProduct=='configurable' && convertCurrency(i.product_id.configurableData[0]?.selling_price, currency) }</p>
											</div>
										</a>
									</li>
											 )
										})
									}
									
								</ul>
							</div>
							} */}
							{Product.outOfStock ? <button type="button" class="flora-blank-button" data-toggle="modal" data-target="#myModal" >Out of stock</button>  : 
							<div class="product-qty-row flora-row desktop-view">
								<div class="input-group quantity-selector">
									 <button type="button" class="btn btn-icon btn-decrease" aria-describedby="inputQuantitySelector" data-bs-step="down" onClick={()=>{
                                        if (Quantity > 1) {
                                            setQuantity(Quantity - 1);
                                          }
                                     }}>
										 - 
									  </button>
									<input type="number" id="inputQuantitySelector" class="form-control" aria-live="polite" data-bs-step="counter" name="quantity" title="quantity" min="0" max="100" step="1" data-bs-round="0" aria-label="Quantity selector" value={Quantity} />
									 
									  <button type="button" class="btn btn-icon btn-increase" aria-describedby="inputQuantitySelector" data-bs-step="up" onClick={()=>setQuantity(Quantity + 1)}>
										 + 
									  </button>
								</div>
								{(willBeDeliveredBy !=='TBDBCV' && SameDayTimeLeft) ? <p className='pdt-delivery-msg'> Assured <span style={{color:'red'}}>Today's </span> Delivery Order Within : <span style={{color:'red'}}>{SameDayTimeLeft} </span></p> : (willBeDeliveredBy ==='TBDBCV' ) && <p className='pdt-delivery-msg'>Product will be delivered in <span style={{color:'red'}}> {slaLowerLimit} to {slaUpperLimit} days </span>by our courier partner</p>}
								<div class="product-button-add flora-row">
                                    {addtoCartLoading ? 
									<button type="button" class="flora-bright-button flora-bright-button" data-toggle="modal" data-target="#myModal" >Adding...</button> : 
									<button type="button" class="flora-bright-button " data-toggle="modal" data-target="#myModal" onClick={()=>{
										if(AvailableCrossShell.length > 0){
											if(!cookie.get("pinCode")){
												swal("Please check item's availability at your pincode before adding it into your cart")
												return
											}
											setCrossShellpopup(true)												
										} else {
											addToCart("add")
										}
										}}>add to cart</button>}
										
										<button  type="button" class="flora-bright-button bu-product-text" data-toggle="modal" data-target="#myModal" onClick={()=>{
											addToCart("buy")
										}}>Buy Now</button>
									{/* <p className='secure-pay-text'><span><img src='/Lock_icon_image.png'></img></span>  100% Secure Payment</p>	 */}
								</div>
							
								{/* { SameDayTimeLeft? <p>Same Day Delivery Time Left : <span style={{color:'red'}}>{SameDayTimeLeft} </span></p> : ''}
							</div>} */}
							
							</div>}
							<div class="accordion product-detail-text" id="faq">
                    <div class="card" onClick={(e)=>handleCardSection(e)}>
                        <div class="card-header" id="faqhead1">
                            <h2 class="btn btn-header-link collapsed" 
                            aria-expanded="true" aria-controls="faq1">Description</h2>
                        </div>

                        <div id="faq1" class="collapse show" aria-labelledby="faqhead1" data-parent="#faq">
                            <div class="card-body" dangerouslySetInnerHTML={{ __html: shortDescription}}>
							
                            </div>
                        </div>
                    </div>
					<div class="card" onClick={(e)=>handleCardSection(e)}>
					<div class="card-header" id="faqhead2">
                            <h2 class="btn btn-header-link collapsed" data-toggle="collapse" data-target="#faq2"
                            aria-expanded="true"  aria-controls="faq2">Product Specification</h2>
                        </div>

                        <div id="faq2" class="collapse " aria-labelledby="faqhead2" data-parent="#faq">
                            <div class="card-body" dangerouslySetInnerHTML={{ __html: ProductSpecification}}>
							
                            </div>
                        </div>
                    </div>
					{/* <div class="card " onClick={(e)=>handleCardSection(e)}>
                        <div class="card-header" id="faqhead3">
                            <h2 class="btn btn-header-link collapsed" data-toggle="collapse" data-target="#faq3"
                            aria-expanded="true" aria-controls="faq3">Delivery Information</h2>
                        </div>

                        <div id="faq3" class="collapse" aria-labelledby="faqhead2" data-parent="#faq">
                            <div class="card-body">
							<p class="card-body"  dangerouslySetInnerHTML={{ __html: longDescription}} />                            </div>
                        </div>
                    </div>
                    <div class="card " onClick={(e)=>handleCardSection(e)}>
                        <div class="card-header" id="faqhead4">
                            <h2 class="btn btn-header-link collapsed" data-toggle="collapse" data-target="#faq4"
                            aria-expanded="true" aria-controls="faq4">Care Instructions</h2>
                        </div>

                        <div id="faq4" class="collapse" aria-labelledby="faqhead4" data-parent="#faq">
                            <div class="card-body">
							<p class="card-body"  dangerouslySetInnerHTML={{ __html: disclaimer}} />
                            </div>
                        </div>
                    </div> */}
                    
					</div>
							{/*<div class="flora-usp flora-row product-usp">
								 <div class="flora-usp-col">
									<div class="flora-usp-fig">
										<img src="\img\20+-Years-Credibility-Icon.png" alt='20 year image'/>
									</div>
									<div class="flora-usp-content">
										<h6 class="flora-prime-text-color">20+ Years'</h6>
										<p>Credibility</p>
									</div>
								</div>
								<div class="flora-usp-col">
									<div class="flora-usp-fig">
										<img src="/img/icon-bottom-4.png" alt='responsive'/>
									</div>
									<div class="flora-usp-content">
										<h6 class="flora-prime-text-color">Responsive</h6>
										<p>Customer Support</p>
									</div>
								</div>
								<div class="flora-usp-col">
									<div class="flora-usp-fig">
										<img src="/img/icon-bottom-3.png" alt='Customer support'/>
									</div>
									<div class="flora-usp-content">
										<h6 class="flora-prime-text-color">Largest</h6>
										<p>Delivery Network</p>
									</div>
								</div>
								<div class="flora-usp-col">
									<div class="flora-usp-fig">
										<img src="/img/icon-bottom-2.png" alt='100% Safe'/>
									</div>
									<div class="flora-usp-content">
										<h6 class="flora-prime-text-color">100% Safe</h6>
										<p>&amp; Secure Payment</p>
									</div>
								</div> 
								

							</div>*/}
							{/* <div className='cta-trust-factor'>
								<div class="cta-desktop"><img src='/Strengths_Section-Website.png'></img></div>
								<div class="cta-mobile"><img src='/Strengths_Section-mobile.png'></img></div>
							</div> */}
						</div>
					</div>
				</div>
				{/* {(Product?.reviews?.length> 0 || cookie.get("userToken")) && 
				<div class="product-rating-section">
					<div class="review-heading-main">
					<div class="review-heading-left">
									<h2>Reviews</h2>
								</div>
					{cookie.get("userToken") &&<h5>Add Review</h5>}
					</div>
					<div class="rview-contnt-bx">
					{cookie.get("userToken") && <AddReview userToken = {cookie.get("userToken")} id={Product._id}/>}
					
									<div class="reveiw-right" id='review-section-redirected'>
							<div class="review-inner-heading">
								
							</div>

							<div class="review-message">
							{
							Product?.reviews && Product?.reviews.length> 0 && Product.reviews.map((review)=>{
								// console.log("99999", review.rating)
								return (
                               <div class="review-list">
									<div class="message-area">
										<div class="message-area-content">
											{
												review.summary &&
												<div id='sum-star'>

											<h5>{review.summary}</h5>
											
											<ReactStars
											value={review.rating}
											isHalf={true}
											// count={5}
											size={24}
											edit={false}
											activeColor="#ffd700"
										  />
										  </div>
											}
											{
												review.review &&
											<p>{review.review}</p>
											}
										</div>
										<h6>By {review.userName? review.userName:'Anonymous'} Posted on <Moment format="DD/MM/YYYY" >{review.created_at}</Moment></h6>
									</div>
								</div>
								)})
								}
								
							</div>
						</div>
							
					</div>
				
				</div>} */}
				{
						Product?.relatedProduct?.length > 0 && 
					<RelatedProductsSlider  product={Product.relatedProduct}/>
					}

			</div>
			
			<Modal show={CrossShellpopup} className="speacial-product-wrp"  onHide={()=>setCrossShellpopup(false)} >
 <div class="modal-dialog">
				<div class="modal-content">
					<div class="modal-header">
						<h4 class="modal-title">Add More Products For Your Special Ones</h4>
					</div>
					<div class="modal-body special-product">
						{AvailableCrossShell.map((pro, inddd)=>{
							return (
                          <div class="shopping-wrp-box flora-row shopping-list ">
								<div class="flora-row ">
									<div class="cart-fig">
										<img src={`${ApiBaseUrl}/upload/${pro.image}`} alt='image'/>
									</div>
									<div class="cart-text">
										<div class="cart-detail-product">
											
												<div class="cart-product-name">
													<h6>{pro.name}</h6>
												</div>
												<div class="cart-product-price">
													<p class="flora-prime-text-color"><span className="currency-symbol">{convertCurrency(pro.price, currency).split('  ')[0]}</span><span>{convertCurrency(pro.price, currency).split('  ')[1]}</span></p>
												</div>
										</div>
										<div class="input-group quantity-selector">
												 <button type="button" class="btn btn-icon btn-decrease" aria-describedby="inputQuantitySelector" data-bs-step="down" onClick={()=>{
													if(pro.Quantity){
														let arr = [...AvailableCrossShell]
														let obj = {...pro}
														obj['Quantity'] = pro.Quantity - 1
														arr[inddd] = obj
														setAvailableCrossShell([...arr])
													}
													
												 }}>
													 - 
												  </button>
												<input type="number" id="inputQuantitySelector" class="form-control" aria-live="polite" data-bs-step="counter" name="quantity" title="quantity" value={pro.Quantity} step="1" data-bs-round="0" aria-label="Quantity selector"/>
												 
												  <button type="button" class="btn btn-icon btn-increase" aria-describedby="inputQuantitySelector" data-bs-step="up" onClick={()=>{
													let arr = [...AvailableCrossShell]
													let obj = {...pro}
													obj['Quantity'] = pro.Quantity + 1
													arr[inddd] = obj
													setAvailableCrossShell([...arr])
												  }}>
													 + 
												  </button>
											</div>
									</div>
								</div>
							</div>
							)
						})}
						
						
					</div>
					<div class="modal-footer">
						<div class="flora-row">
							{AvailableCrossShell.filter((cc)=>cc.Quantity).length > 0 && 
						<button type="button" className="flora-bright-button " onClick={()=>{
							setCrossShellpopup(false)
							addToCartWithAddons()}
							}>Continue with {AvailableCrossShell.filter((cc)=>cc.Quantity).length} Add-ons</button>}
						{
							AvailableCrossShell.filter((cc)=>cc.Quantity).length == 0 &&
						<button type="button" onClick={()=>{
							setCrossShellpopup(false)
							addToCart()}} class="flora-bright-button">Continue Without Add-ons</button>
						}
						

						</div>
					</div>
				</div>
			</div>
	</Modal>
			
<div className='add-buy-btns-mobile'>
	{(willBeDeliveredBy !=='TBDBCV' && SameDayTimeLeft) ? <p className='pdt-delivery-msg mobile'> Assured <span style={{color:'red'}}>Today's </span> Delivery Order Within : <span style={{color:'red'}}>{SameDayTimeLeft} </span></p> : (willBeDeliveredBy ==='TBDBCV' ) && <p className='pdt-delivery-msg mobile '>Product will be delivered in <span style={{color:'red'}}> {slaLowerLimit} to {slaUpperLimit} days </span>by our courier partner</p>}
								<div class="product-button-add flora-row mobile">
                                    {addtoCartLoading ? 
									<button type="button" class="flora-bright-button flora-bright-button " data-toggle="modal" data-target="#myModal" >Adding...</button> : 
									<button type="button" class="flora-bright-button blank-mobile" data-toggle="modal" data-target="#myModal" onClick={()=>{
										if(AvailableCrossShell.length > 0){
											if(!cookie.get("pinCode")){
												swal("Please check item's availability at your pincode before adding it into your cart")
												return
											}
											setCrossShellpopup(true)												
										} else {
											addToCart("add")
										}
										}}>add to cart</button>}
										
										<button  type="button" class="flora-bright-button bu-product-text fill-mobile" data-toggle="modal" data-target="#myModal" onClick={()=>{
											addToCart("buy")
										}}>Buy Now</button>
									<p className='secure-pay-text'><span><img src='/Lock_icon_image.png'></img></span>  100% Secure Payment</p>	
								</div>
								</div>
		</main>}
</>

  )
}

export default Product