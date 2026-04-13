import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import axiosInstance from "@/axiosConfig";
import swal from "sweetalert";
import { useRouter } from "next/router";
import ApiBaseUrl from "../config";
import { convertCurrency } from "../currencyConverter";

export default function Cart(){
    const router = useRouter()
    const [cartData , setCartData] = useState("")
    const [loading , setloading] = useState(true)
    let [currency, setCurrency] = useState("")
    let [Coupon, setCoupon] = useState("")
    let [AppliedCoupon, setAppliedCoupon] = useState("")



    const getCart = async(cartId)=>{
        let Response = await axiosInstance.get(`/getCart/${cartId}`)
        if(Response.status = 200){
            setCartData(Response.data.data)
            setAppliedCoupon(Response.data.data.applied_coupons ? Response.data.data.applied_coupons : "")
            if(Response.data.data.CartDetail?.length == 0){
                swal("Your Cart is Empty, please add items to continue")
                setTimeout(()=>{
                    // router.push('/')
                     window.location = '/'

                },3000)
            }
            setloading(false)

        }
    }
    const applyCoupon = async()=>{
        try {
            
            if(!Coupon.trim()){
                swal("Please enter coupon code to continue")
                return
            }
            let obj = {
                cartDetail:cartData.CartDetail,
                 cartId:cookie.get('cartId'),
                 pincode:cookie.get("pinCode"),
                 applied_coupons:Coupon
                }
        const Response = await axiosInstance.post('/updateCart',obj)
        setCartData(Response.data.data)
        setAppliedCoupon(Response.data.data.applied_coupons ? Response.data.data.applied_coupons : "")
        swal("Coupon applied")
        } catch (error) {
            swal("Inavlid Coupon code")
            
        }
    }
    const removeCoupan = async()=>{
    const Response = await axiosInstance.get(`/removeCouponFromCart/${cookie.get('cartId')}`)
    setCartData(Response.data.data)
    setAppliedCoupon("")
    setCoupon("")
    }
    useEffect(()=>{
        setCurrency(cookie.get("currency") ? cookie.get("currency") : "INR")
        if(cookie.get('cartId')){
            getCart(cookie.get('cartId'))
        } else{
            swal("Your Cart is Empty, please add items to continue")
                setTimeout(()=>{
                    window.location = '/'
                },3000)
        }
    },[])
    return (
        <>
        {loading ? "Loading..." :  <main class="page-content">
        <div class="flora-full-container">
            <div class="flora-row cart-page-wrp">
                <div class="flora-half-col cart-left-section">
                    <div class="shopping-cart-box">
                        <h2>Shopping Cart</h2>
                        <div class="shopping-wrp-box">
                            {cartData.CartDetail.map((prod)=>{
                                return (
                                    <div class="flora-row shopping-list">
                                <div class="cart-fig">
                                    <img src={`${ApiBaseUrl}/upload/${prod.images[0]}`}/>
                                </div>
                                <div class="cart-text">
                                    <div class="cart-detail-product">
                                            <div class="cart-product-name">
                                                <h6>{prod.product_name}</h6>
                                            </div>
                                            <div class="cart-product-price">
                                                <p class="flora-prime-text-color">{convertCurrency(prod.totalprice, currency)}</p>
                                            </div>
                                    </div>
                                    <div class="product-qty-row flora-row">
                                        <div class="input-group quantity-selector">
                                             <button type="button" class="btn btn-icon btn-decrease" aria-describedby="inputQuantitySelector" data-bs-step="down">
                                                 - 
                                              </button>
                                            <input type="number" id="inputQuantitySelector" class="form-control" aria-live="polite" data-bs-step="counter" name="quantity" title="quantity" value={prod.qty} min="0" max="10" step="1" data-bs-round="0" aria-label="Quantity selector"/>
                                             
                                              <button type="button" class="btn btn-icon btn-increase" aria-describedby="inputQuantitySelector" data-bs-step="up">
                                                 + 
                                              </button>
                                        </div>
                                        <div class="cart-delete-section">
                                            <img src="img/delete-icon.svg"/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
                <div class="flora-half-col cart-right-section">
                    <div class="discount-code">
                        <h2>Apply Discount Code</h2>
                        <form>
                            <div class="form-group flora-row">
                                <div class="discount-input"><input type="text" value={AppliedCoupon ? AppliedCoupon : Coupon} placeholder="Enter discount code" class="form-control" onChange={(e)=>{
                                    if(!AppliedCoupon){
                                        setCoupon(e.target.value)
                                    }

                                }}/></div>
                                {AppliedCoupon ? <button type="button" class="flora-blank-button" onClick={()=>removeCoupan()}>Remove</button> :
                                <button type="button" class="flora-blank-button" onClick={()=>applyCoupon()}>Apply Discount</button>}
                            </div>
                        </form>
                    </div>
                    <div class="cart-summary">
                        <h2>Summary</h2>
                        <div class="cart-summary-data">
                            <table cellpadding="0" cellspacing="0" width="100%">
                                <tbody>
                                    <tr>
                                        <td>Sub-total</td>
                                        <td>{convertCurrency(cartData.prices.subtotal_excluding_tax, currency)}</td>
                                    </tr>
                                    <tr>
                                        <td>Tax</td>
                                        <td>{convertCurrency((cartData.prices.subtotal_including_tax - cartData.prices.subtotal_excluding_tax), currency)}</td>
                                    </tr>
                                    <tr>
                                        <td>Discount</td>
                                        <td>{convertCurrency(cartData.prices.discount, currency)}</td>
                                    </tr>
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td><strong>Order Total</strong></td>
                                        <td><span class="flora-prime-text-color">{convertCurrency(cartData.prices.grand_total, currency)}</span></td>
                                    </tr>
                                </tfoot>
                            </table>
                            <div class="cart-checkout">
                                <a href="/checkout" class="flora-bright-button">Go to Checkout</a>
                            </div>
                        </div>
                    </div>
                
                </div>
            </div>
            
        </div>
        
        
        
    </main>}
        </>
       
    )
}