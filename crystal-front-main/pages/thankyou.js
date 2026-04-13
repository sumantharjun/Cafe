import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";
import cookie from 'js-cookie';
import { useEffect } from 'react';


function Thankyou(props) {
	const [Page, setPage] = useState(props.data)
	useEffect(()=>{
		if(!cookie.get('userToken')){
			cookie.remove('cartId')
		}
	},[])
    
  return (
	<main class="page-content">
		<div class="flora-form-wrapper">
			<div class="flora-full-container">
					<div class="thank-youpage">
						<h2>Thank you</h2>
						<h6>Your Order was Completed Successfully</h6>
						<p>Your order has successfully been placed. We will send you a shipping confirmation email as soon as order ships.</p>
						<div class="page-group-btn">
							{/* <a href="#" class="flora-blank-button">View Order</a> */}
							<a href="/" class="flora-blank-button">Home Page</a>
						</div>
					</div>
				</div>
			</div>			
		</main>
  )
}

export default Thankyou

