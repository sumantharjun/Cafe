import React, { useState, useEffect } from "react";
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import ApiBaseUrl from "../../config";
import { convertCurrency } from "../../currencyConverter";
import { trackRemoveFromCart } from "../../gaevents";
import CryptoJS, { enc } from 'crypto-js';
const secretKey ='w3$Z8fGk#1Jd9@2kL6mPzAqTp3VxC4Bn'
export default function Header() {
   
    const router = useRouter()
    const [currency, setCurrrency] = useState("");
    const [IntervalSearch, setIntervalSearch] = useState("");
    const [mobileNavigation, setMobileNavigation] = useState(false);
    const [searchKey, setSearchKey] = useState("");
    const [MiniCart, setMiniCart] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [phoneSearch, setPhoneSearch] = useState(false);
    const [Categories, setCategories] = useState([]);
    const [searchItem, setsearchItem] = useState([]);
    const [SearchCount, setSearchCount] = useState(0);
    const[noMatchingResults,setNoMatchingResults] = useState(false)
    const [opensubmenu, setopensubmenu] = useState([]);

    const [cartCount, setcartCount] = useState('');
    const [Setting, setSetting] = useState('');
    const [Setting2, setSetting2] = useState('');
    const [userToken, setUserToken] = useState(false);
    const [userName, setUserName] = useState('');


    const encryptData = (data) => {
        console.log("87878",CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString() )
        return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
    };
	const decryptData = (encryptedData) => {
        const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
        return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    };

    const handleSearch = async (e)=>{
        setSearchKey((e.target.value).replace(/\s{2,}/g, ' ').trimStart())
        // console.log("1", searchKey)
        clearTimeout(IntervalSearch);
        
        setIntervalSearch(setTimeout(async() => {
            if (searchKey.length >= 1) {
                let requestData = {
                    product_name: (e.target.value).replace(/\s{2,}/g, ' ').trimStart(),
                    limit:5
                  };
                  const Response = await axiosInstance.post('/user/productfi/getAll',requestData)
                  setsearchItem(Response.data.data)
                  setSearchCount(Response.data.count)
                  
                  console.log("2",Response.data.count)
                  if(Response.data.data.length==0){
                    setNoMatchingResults(true)
                    setInterval(()=>{setNoMatchingResults(false)
                        setsearchItem([])
                        setSearchCount(0)

                    },4000)
                  }
                  else if(Response.data.data.length >0){
                    setNoMatchingResults(false)

                  }
            } else if (searchKey.length === 0) {
                setsearchItem([])
                setSearchCount(0)
                
            } else if (searchKey.length < 2) {
                setsearchItem([])
                setSearchCount(0)
              
            }
          }, 1000),)

    }


    function isDateInRange(targetDate, startDate, endDate) {
        const targetTimestamp = targetDate.getTime();
        const startTimestamp = startDate.getTime();
        const endTimestamp = endDate.getTime();
        
        return targetTimestamp >= startTimestamp && targetTimestamp <= endTimestamp;
        }
        
    const [cartData , setCartData] = useState("")
    const [errors , seterrors] = useState([])

    const getCart = async(cartId)=>{
        let Response = await axiosInstance.get(`/getCart/${cartId}`)
        if(Response.status = 200){
            setCartData(Response.data.data)
            seterrors(Array.isArray(Response.data.allErrors) ? Response.data.allErrors : [])
            let count = 0
            for(let i of Response.data.data.CartDetail){
                   count = count + i.qty
            }
            setcartCount(count)
        }
    }
    const getCategories = async(cartId)=>{
        let Response = await axiosInstance.get(`/user/product_category/hierarchy`)
            setCategories(Response.data.data[0].map((cc)=>{
                return Object.values(cc)[0]
            }))
    }
    const removeItemFromCart = async (indexToRemove, prodd) => {
        // trackRemoveFromCart(prodd);
        try {
            // Encrypting the payload
            const encryptedPayload = encryptData({
                cartDetail: cartData?.CartDetail.filter((element, index) => index !== indexToRemove),
                cartId: cookie.get('cartId'),
                pincode: cookie.get("pinCode")
            });
    
            const Response = await axiosInstance.post('/updateCart', { data: encryptedPayload });
    
            seterrors(Response.data.allErrors);
    
            const decryptedData = decryptData(Response.data.data);
            setCartData(decryptedData);
    
            let count = 0;
            for (let i of decryptedData.CartDetail) {
                count = count + i.qty;
            }
            setcartCount(count);
    
            const storageChangeEvent = new CustomEvent('HeaderlocalCartChanged', {
                detail: { key: 'CartData', newValue: decryptedData }
            });
            window.dispatchEvent(storageChangeEvent);
    
        } catch (error) {
            if (Array.isArray(error.response.data.data)) {
                seterrors(error.response.data.data);
            } else {
                seterrors(['Something went wrong']);
            }
        }
    };

     const increaseQunatity = async (prod) => {
        try {
            // Encrypting the payload
            const encryptedPayload = encryptData({
                cartDetail: cartData?.CartDetail.map((cur) => {
                    if (cur.product_id == prod.product_id && cur.variant_name == prod.variant_name) {
                        return { ...cur, qty: cur.qty + 1 };
                    } else {
                        return cur;
                    }
                }),
                cartId: cookie.get('cartId'),
                pincode: cookie.get("pinCode")
            });
    
            const Response = await axiosInstance.post('/updateCart', { data: encryptedPayload });
    
            const decryptedData = decryptData(Response.data.data);
            setCartData(decryptedData);
    
            seterrors(Response.data.allErrors);
    
            let count = 0;
            for (let i of decryptedData.CartDetail) {
                count = count + i.qty;
            }
            setcartCount(count);
    
            const storageChangeEvent = new CustomEvent('HeaderlocalCartChanged', {
                detail: { key: 'CartData', newValue: decryptedData }
            });
            window.dispatchEvent(storageChangeEvent);
    
        } catch (error) {
            if (Array.isArray(error.response.data.data)) {
                seterrors(error.response.data.data);
            } else {
                seterrors(['Something went wrong']);
            }
        }
    };
    const decreaseQunatity = async (prod) => {
        try {
            // Encrypting the payload
            const encryptedPayload = encryptData({
                cartDetail: cartData?.CartDetail.map((cur) => {
                    if (cur.product_id == prod.product_id && cur.variant_name == prod.variant_name) {
                        return { ...cur, qty: cur.qty - 1 };
                    } else {
                        return cur;
                    }
                }),
                cartId: cookie.get('cartId'),
                pincode: cookie.get("pinCode")
            });
    
            const Response = await axiosInstance.post('/updateCart', { data: encryptedPayload });
    
            const decryptedData = decryptData(Response.data.data);
            setCartData(decryptedData);
    
            seterrors(Response.data.allErrors);
    
            let count = 0;
            for (let i of decryptedData.CartDetail) {
                count = count + i.qty;
            }
            setcartCount(count);
    
            const storageChangeEvent = new CustomEvent('HeaderlocalCartChanged', {
                detail: { key: 'CartData', newValue: decryptedData }
            });
            window.dispatchEvent(storageChangeEvent);
    
        } catch (error) {
            if (Array.isArray(error.response.data.data)) {
                seterrors(error.response.data.data);
            } else {
                seterrors(['Something went wrong']);
            }
        }
    };
    const getDeliveryDate = (sla) => {
        let currentIndiaDate = new Date(new Date(Setting2.currentDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
        currentIndiaDate.setDate(currentIndiaDate.getDate() + sla);
    
        // Format the date to "26 July"
        const options = { day: 'numeric', month: 'long' };
        return `Expected Delivery on or before ${currentIndiaDate.toLocaleDateString('en-GB', options)}`;
    }
    const getLocalCartData = (event) => {
        setMiniCart(true);
        setCartData(decryptData(event.detail.newValue));
        console.log("&&&&", decryptData(event.detail.newValue));
        
        let count = 0;
        
        // Check if CartDetail exists and is an array
        if (Array.isArray(event?.detail?.newValue?.CartDetail)) {
            for (let i of event.detail.newValue.CartDetail) {
                count += i.qty;
            }
        }
    
        setcartCount(count);
    };
        const getSettings = async ()=>{
            
            let Response2 = await axiosInstance.get(`/admin/pincodeSetting/one`)
            setSetting2(Response2.data.data)
            if(cookie.get('cartId') && router.asPath != '/thankyou'){
                getCart(cookie.get('cartId'))
            }
            let response = await axiosInstance.get('/maintenance/get')
            setSetting(response.data.data)
        }
    useEffect(() => {
        getSettings()
        setCurrrency(cookie.get("currency") ? cookie.get("currency") : "INR")
        // Set user data from cookies on client side only
        setUserToken(!!cookie.get('userToken'))
        setUserName(cookie.get("userName") || '')
         window.addEventListener('localCartChanged', getLocalCartData);
            return () => {
              window.removeEventListener('localCartChanged', getLocalCartData);
            };
    }, [])
    useEffect(() => {
        getCategories()
        const handleScroll = () => {
          const scrollTop = window.scrollY;
          const scrollThreshold = 1;
          if (scrollTop > scrollThreshold) {
            setScrolled(true);
          } else {
            setScrolled(false);
          }
        };
        window.addEventListener('scroll', handleScroll);
    
        return () => {
          window.removeEventListener('scroll', handleScroll);
        };
      }, []);
  return (
    <header className={scrolled ? "header-fixed" : ""}>
        {Setting?.disclaimer && 
   <div className="header-alert">
  <div className="flora-full-container">
    <marquee>{Setting?.disclaimer}</marquee>
    </div>
</div>}
    <div className="header-top">
        <div className="flora-full-container">
            <div className="flora-row"> 
                <div className="co-logo">
                    <a href="/"><img src="/img/Cheroney-removebg-preview.png" alt="Cheroney" style={{width:"150px", height:"48px"}}/></a>
                </div>
                <div class='searchbar'>
                    <div className={phoneSearch ? "mobile-search open" : "mobile-search"} onClick={()=>{
                        if(phoneSearch){
                            setsearchItem([])
                            setSearchCount(0)
                            setSearchKey("")
                            setPhoneSearch(!phoneSearch)
                        } else{
                            setPhoneSearch(!phoneSearch)
                        }
                    }}>{phoneSearch ? <i class="fa-solid fa-xmark"></i> : <i class="fa-solid fa-magnifying-glass"></i>}</div>
                    <div className="search-bar-box">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <form onSubmit={(e)=>{
                            e.preventDefault()
                            if(searchKey?.length > 0){
                                window.location = `/catalogsearch?q=${searchKey}`
                            }

                        }}>
                        <input type="text" placeholder="Search coffee, pastries, sandwiches..." onChange={handleSearch}/>
                        {/* {noMatchingResults ?<div className="no-match-search">No matching results, try looking for something else</div>:''} */}

                        </form>
                    </div>
                    {(searchKey && searchItem.length > 0) ?
                     <>
                        <div className="seach-overlay" onClick={()=>{
                            setSearchKey("")
                            setsearchItem([])
                            setSearchCount(0)
                            }}></div>
                            
                    <div className="search-bar-result">
                            <div className="flora-row search-heading-result flora-bottom-border-gap">
                                <div className="flora-half-col">
                                  <h6>Product Search Results</h6> 
                                </div>
                                {SearchCount > 0 &&
                                <div className="flora-half-col search-result-right">
                                    <a href={`/catalogsearch?q=${searchKey}`}>View All</a>
                                </div>
                                
                                }
                            </div>
                            <div className="flora-row serch-result-content">
                                {searchItem.map((product)=>{
                                    return (
                                   <div className="flora-product-card" key={product.id || product.slug}>
                                    <a href={`/${product.slug}`}>
                                        <div className="product-card-figur">
                                        {product.TypeOfProduct=='simple' ? <img src={`${ApiBaseUrl}/upload/${product?.simpleData[0]?.images[0]}`} alt={product.product_name}/>: 	product.TypeOfProduct === "configurable" &&
						(product.configurableData.some((i) => i.default) ? (
						  product.configurableData
							.filter((i) => i.default)
							.map((i) => (
							  <div className="product-page-large-figure" key={i.id}>
								<img src={`${ApiBaseUrl}/upload/${i.images[0]}`} alt={product.product_name} />
							  </div>
							))
						) : (
						  <div className="product-page-large-figure" key={product.configurableData[0].id}>
							<img
							  src={`${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`}
							  alt={product.product_name}
							/>
						  </div>
						))
                        }
                                        </div>
                                        <div className="product-card-detail">
                                            <h6>{product.product_name}</h6>
                                            { product.TypeOfProduct=='simple' ? <p className="price">
     {/* <span class="new-price">{convertCurrency(product.simpleData[0]?.selling_price, currency)}</span> */}
     {currency && <>

{product?.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(product?.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(product?.simpleData[0]?.selling_price, currency)}</span>}
</>}
     </p>
     :
       
       (product.configurableData.some((i) => i.default) ? (
        product.configurableData
          .filter((i) => i.default)
          .map((i) => (
            <p className="price" key={i.id}>
 {/* <span class="new-price">{convertCurrency(i?.selling_price, currency)}</span> */}
 {i?.selling_price.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(i?.selling_price.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(i?.selling_price, currency)}</span>}
 </p>
          ))
      ) : (
        <p className="price">
 {/* <span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span> */}
 {product.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(product.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span>}
 </p>
      ))
//            product.TypeOfProduct=='configurable' && <p class="price">
//  <span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span></p>
 }
                                        </div>
                                    </a>
                                </div> 
                                    )
                                })}
                                                              
                            </div>
                    </div>
                    </>
                    :
                    
                    <>
                     {
                           noMatchingResults &&
                        <div className="seach-overlay" onClick={()=>{
                            setSearchKey("")
                            setsearchItem([])
                            setSearchCount(0)
                            }}></div>
                        }
                       { noMatchingResults &&
                    <div className="search-bar-result">
                            <div className="flora-row search-heading-result flora-bottom-border-gap no-matching-result">
                                <div className="flora-half-col">
                                  <h6>No matching results found, try looking for something else</h6> 
                                </div>
                                {SearchCount > 0 &&
                                <div className="flora-half-col search-result-right">
                                    <a href={`/catalogsearch?q=${searchKey}`}>View All</a>
                                </div>
                                
                                }
                            </div>
                            <div className="flora-row serch-result-content">
                                {searchItem.map((product)=>{
                                    return (
                                   <div className="flora-product-card" key={product.id || product.slug}>
                                    <a href={`/${product.slug}`}>
                                        <div className="product-card-figur">
                                        {product.TypeOfProduct=='simple' ? <img src={`${ApiBaseUrl}/upload/${product?.simpleData[0]?.images[0]}`} alt={product.product_name}/>: 	product.TypeOfProduct === "configurable" &&
						(product.configurableData.some((i) => i.default) ? (
						  product.configurableData
							.filter((i) => i.default)
							.map((i) => (
							  <div className="product-page-large-figure" key={i.id}>
								<img src={`${ApiBaseUrl}/upload/${i.images[0]}`} alt={product.product_name} />
							  </div>
							))
						) : (
						  <div className="product-page-large-figure" key={product.configurableData[0].id}>
							<img
							  src={`${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`}
							  alt={product.product_name}
							/>
						  </div>
						))
                        }
                                        </div>
                                        <div className="product-card-detail">
                                            <h6>{product.product_name}</h6>
                                            { product.TypeOfProduct=='simple' ? <p className="price">
     {/* <span class="new-price">{convertCurrency(product.simpleData[0]?.selling_price, currency)}</span> */}
     {currency && <>

{product?.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(product?.simpleData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(product?.simpleData[0]?.selling_price, currency)}</span>}
</>}
     </p>
     :
       
       (product.configurableData.some((i) => i.default) ? (
        product.configurableData
          .filter((i) => i.default)
          .map((i) => (
            <p className="price" key={i.id}>
 {/* <span class="new-price">{convertCurrency(i?.selling_price, currency)}</span> */}
 {i?.selling_price.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(i?.selling_price.occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(i?.selling_price, currency)}</span>}
 </p>
          ))
      ) : (
        <p className="price">
 {/* <span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span> */}
 {product.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))?.length > 0 ? <span class="new-price">{convertCurrency(product.configurableData[0].occations.filter((cc)=>isDateInRange(new Date, new Date(cc.start_date), new Date(cc.end_date)))[0].price, currency)}</span> : 
<span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span>}
 </p>
      ))
//            product.TypeOfProduct=='configurable' && <p class="price">
//  <span class="new-price">{convertCurrency(product.configurableData[0]?.selling_price, currency)}</span></p>
 }
                                        </div>
                                    </a>
                                </div> 
                                    )
                                })}
                                                              
                            </div>
                    </div>
                        }    
                    </>
                }
                   
                </div>
                <div className="right-nav">
                    <ul className="flora-row">
                        {/* <li className="header-phone"><a href='tel:7351943349'><i class="fa-solid fa-phone"></i><span>Call</span></a></li>
                        <li className="header-whatsapp"><a href={`https://wa.me/7351943349?text=Hi, I want to talk`}><i class="fa-brands fa-whatsapp"></i><span>Whatsapp</span></a></li> */}
                        {/* <li className="inr-mobile" style={{marginLeft:"10px"}}>
                            <select value={currency} onChange={(e)=>{
                            cookie.set("currency", e.target.value)
                            setCurrrency(e.target.value)
                                router.reload()
                        }}>
   <option value="INR">INR</option>
  <option value="AUD">AUD</option>
  <option value="GBP">GBP</option>
  <option value="CAD">CAD</option>
  <option value="EUR">EUR</option>
  <option value="NZD">NZD</option>
  <option value="RUB">RUB</option>
  <option value="SAR"> SAR</option>
  <option value="SGD">SGD</option>
  <option value="USD">USD</option>
  <option value="AED">AED</option>

                            </select></li> */}
                            {<li className="header-cart"> <div className="mobile-correction-view-cart" onClick = {(e)=>{
                            e.preventDefault()
                            setMiniCart(true)
                            document.body.classList.add('page-scroll');
                        }}><i className="fa-solid fa-cart-shopping mobile-cart-icon-none"></i><span><b>Cart</b> { cartCount ? <span className="count-cart">{cartCount}</span> : <span ></span>}<span className="procees-cart-checkotu"><button type="button" onClick={(e)=>e.preventDefault()} style={{background: 'none', border: 'none', padding: 0, cursor: 'pointer'}}><i className="fa-solid fa-cart-shopping"></i></button></span></span></div></li> }
                        <li className="header-user"
                        // onClick={()=>{
                        //     if(cookie.get('userToken')){
                        //         window.location = '/account'
                        //         // router.push('/account')
                        //     } else{
                        //         window.location = '/login'
                        //         // router.push('/login')
                        //     }

                        // }}
                        ><a href={`${userToken ? '/account' : '/login'}`}><i class="fa-solid fa-user"></i><span>{!userToken ? "Sign in/Sign Up" : userName ? userName.split(' ')[0] : ""  }</span></a></li>
                    </ul>
                    {MiniCart && <>
                    <div className="cart-overlay" onClick={()=>{
                                setMiniCart(false)
                                document.body.classList.remove('page-scroll');
                                }}></div>
                    <div className="cart-drop-head">
                        <div className="flora-heading-box">
                            <h3>Shopping Cart</h3>
                            <button type="button" onClick={()=>{
                                setMiniCart(false)
                                document.body.classList.remove('page-scroll');
                                }} className="btn-close" aria-label="Close"></button>
                        </div>
                        <div className="flora-row header-cart-main">
                            {cartData?.CartDetail?.length > 0 ? cartData?.CartDetail.map((prod, index)=>{
                                return (
                                    <div className="flora-row shopping-list" key={`${prod.product_id}-${prod.variant_name || index}`}>
									<div className="cart-fig">
										<img src={`${ApiBaseUrl}/upload/${prod.images[0]}`} alt={prod.product_name}/>
									</div>
									<div className="cart-text">
										<div className="cart-detail-product">
												<div className="cart-product-name">
													<h6>{prod.product_name}</h6>
                                                    {prod.variant_name &&<span>{prod.variant_name.split('__').filter((cu,ind)=>ind%2).join(" , ")}</span>}
                                                    {prod.slaUpperLimit && <p style={{color:'#353535' }} className="sla-display">{getDeliveryDate(prod.slaUpperLimit)}</p>}
												</div>
												<div className="cart-product-price">
													<p className="flora-prime-text-color">{convertCurrency(prod.totalprice, currency)}</p>
												</div>
										</div>
										<div className="product-qty-row flora-row">
											<div className="input-group quantity-selector">
												 <button type="button" className="btn btn-icon btn-decrease" aria-describedby="inputQuantitySelector" data-bs-step="down" onClick={()=>decreaseQunatity(prod)}>
													 - 
												  </button>
												<input type="number" id="inputQuantitySelector" className="form-control" aria-live="polite" data-bs-step="counter" name="quantity" title="quantity" value={prod.qty} min="0" max="10" step="1" data-bs-round="0" aria-label="Quantity selector"  />
												 
												  <button type="button" className="btn btn-icon btn-increase" aria-describedby="inputQuantitySelector" data-bs-step="up" onClick={()=>increaseQunatity(prod)}>
													 + 
												  </button>
											</div>
											<div className="cart-delete-section" onClick={()=>removeItemFromCart(index, prod.product_name)}>
												<img src="/img/delete-icon.svg" alt="Delete Icon"/>
											</div>
										</div>
									</div>
								</div>
                                )
                            }) : <h3>No items in your cart</h3>}
                            {errors?.length > 0 && <p className="validation-error">{errors.join(',')}</p>}
							</div>
                            {(cartData?.CartDetail?.length > 0 && errors?.length == 0) && 
                            <a href="/checkout" className="flora-bright-button proceed-btn-cart">Proceed to Checkout 
                            {/* <span>{convertCurrency(cartData.prices.grand_total, currency)}</span> */}
                            </a>}
                    </div></>}
                </div>
            </div>
        </div>
    </div>
    {mobileNavigation &&
    <div className="navigation-overlay" onClick={()=>{
        setMobileNavigation(!mobileNavigation)
        document.body.classList.remove('page-scroll');
    }}></div>}
    <div className={mobileNavigation ? "mobile-menu open" : "mobile-menu"} onClick={()=>{
        if(mobileNavigation){
            setMobileNavigation(!mobileNavigation)
            document.body.classList.remove('page-scroll');
        }else{
            setMobileNavigation(!mobileNavigation)
            document.body.classList.add('page-scroll');
        }
    }}>{mobileNavigation ? <i class="fa-solid fa-xmark"></i> : <i class="fa-solid fa-bars"></i>}</div>
    <div className="header-bottom flora-prime-color">
        <div className="flora-full-container">
            <div className="menu-nav flora-row">
                <div className="menu-left">
                    <ul className="flora-row">
                        {Categories.map((cur, inddd)=>{
                            return (
                                <li key={cur.id || cur.slug || inddd} className={cur.children ? "nav-item dropdown caret-arrow" : "nav-item dropdown"}><a href={`/${cur.slug}`}>{cur.category_name}</a>
                                {cur.children &&  <>
                                    <span className={opensubmenu === inddd ? "menu-drop-arrow-open" : 'menu-drop-arrow'} onClick={()=>{
            if(opensubmenu === inddd){
                setopensubmenu('')
            } else{
                setopensubmenu(inddd)
            }
        }}>
            <i class="fa-solid fa-angle-down"></i>
            <i class="fa-solid fa-angle-up"></i>
        </span>
        <div className="dropdown-menu" aria-labelledby="navbarDropdown">
            {
                Object.values(cur.children).map((chil11)=>{
                    return <div className="dropmenu-content" key={chil11.id || chil11.slug}>
                    <h6><a href={`/${chil11.slug}`} style={{color:"black"}}>{chil11.category_name}</a></h6>
                    <ul>
                        {chil11.children && Object.values(chil11.children).map((chil22)=>{
                                return <li key={chil22.id || chil22.slug}> <a className="dropdown-item" href={`/${chil22.slug}`}>{chil22.category_name}</a></li>
                            })
                        }
                    </ul>
                  </div>

                })
            }
          
        </div>
                                </> }
                                </li>
                            )
                        })}
                         {/* <li class="nav-item dropdown caret-arrow">
        <a href="#">
          Services
        </a>
        <span className={opensubmenu == 3 ? "menu-drop-arrow-open" : 'menu-drop-arrow'} onClick={()=>{
            if(opensubmenu== 3){
                setopensubmenu('')
            } else{
                setopensubmenu(3)
            }
        }}>
            <i class="fa-solid fa-angle-down"></i>
            <i class="fa-solid fa-angle-up"></i>
        </span>
        <div className="dropdown-menu" aria-labelledby="navbarDropdown">
          <div className="dropmenu-content">
            <h6>By Types</h6>
            <ul>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
                <li> <a className="dropdown-item" href="#">Service 2</a></li>
                <li> <a className="dropdown-item" href="#">Service 3</a></li>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
            </ul>
          </div>
        </div>
      </li>
      <li class="nav-item dropdown caret-arrow">
        <a href="#">
          Services 212
        </a>
        <span className={opensubmenu == 2 ? "menu-drop-arrow-open" : 'menu-drop-arrow'} onClick={()=>{
            if(opensubmenu== 2){
                setopensubmenu('')
            } else{
                setopensubmenu(2)
            }
        }}>
            <i class="fa-solid fa-angle-down"></i>
            <i class="fa-solid fa-angle-up"></i>
            </span>
        <div className="dropdown-menu" aria-labelledby="navbarDropdown">
          <div className="dropmenu-content">
            <h6>By Types</h6>
            <ul>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
                <li> <a className="dropdown-item" href="#">Service 2</a></li>
                <li> <a className="dropdown-item" href="#">Service 3</a></li>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
            </ul>
          </div>
          <div className="dropmenu-content">
             <h6>By Arrangment</h6>        
            <ul>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
                <li> <a className="dropdown-item" href="#">Service 2</a></li>
                <li> <a className="dropdown-item" href="#">Service 3</a></li>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
            </ul>
          </div>
          <div className="dropmenu-content">
             <h6>By Ocassions</h6>        
            <ul>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
                <li> <a className="dropdown-item" href="#">Service 2</a></li>
                <li> <a className="dropdown-item" href="#">Service 3</a></li>
                <li> <a className="dropdown-item" href="#">Service 1</a></li>
            </ul>
          </div>
        </div>
      </li> */}
                    </ul>
                </div>
                {/* <div class="menu-right">
                    <ul className="flora-row">
                        <li><a href="/track-order">track order</a></li>
                        <li><a href="/contact">support</a></li>
                        <li style={{marginLeft:"10px"}}><select value={currency} onChange={(e)=>{
                            cookie.set("currency", e.target.value)
                            setCurrrency(e.target.value)
                                router.reload()
                        }}>
  <option value="INR">INR</option>
  <option value="AUD">AUD</option>
  <option value="GBP">GBP</option>
  <option value="CAD">CAD</option>
  <option value="EUR">EUR</option>
  <option value="NZD">NZD</option>
  <option value="RUB">RUB</option>
  <option value="SAR"> SAR</option>
  <option value="SGD">SGD</option>
  <option value="USD">USD</option>
  <option value="AED">AED</option>

                            </select></li>
                        
                    </ul>
                </div> */}
            </div>
        </div>
        
    </div>
    
</header>
   
  );
}