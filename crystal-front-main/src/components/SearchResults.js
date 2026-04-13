import Head from 'next/head'
import React, { useEffect, useState } from 'react'
import axiosInstance from "@/axiosConfig";
import ProductCard2 from "./ProductCard2";
import ApiBaseUrl from '../../config';
import { useRouter } from 'next/router';

  export default function SearchResult(props){
	const router = useRouter()
	const [CatData, setCatData] = useState(props.props)
	const [windowWidth, setWindowWidth] = useState(1000);
   useEffect(()=>	setWindowWidth(window.innerWidth),[])
	const sortproduct = async(sort, valuee)=>{
		//  router.push(`/${CatData.currentCat.slug}?${sort}=${valuee}`)
		 window.location = `/catalogsearch?q=${router.query.q}&${sort}=${valuee}`
		}
    return (
        <main class="page-content">
			<div class="flora-full-container">
				<div class="category-row-wrap">
					<div class="flora-row"> 
						
					<div class="flora-row category-heading-box-top desktop-sorting">
				
								
					{windowWidth > 767 && 	<div className='flora-half-col category-sort-left-heading'>
									{CatData?.data?.length == 0 ? <h2>No Result found for :- {router.query.q}</h2> :
									<h2>Results for :- {router.query.q}</h2>}
								</div>}
								<div className='flora-half-col category-sort-right'>
									<select value={router.query.newest==1?'Newest': router.query.sort==1? 'Price: Low to High': router.query.sort==-1? 'Price: High to Low' :  'Relevant'} onChange={(e)=>{
										if(e.target.value == 'Price: Low to High'){
											sortproduct('sort', 1)
										}
										if(e.target.value == 'Price: High to Low'){
											sortproduct('sort', -1)
										}
										if(e.target.value == 'Newest'){
											sortproduct('newest', 1)
										}
										if(e.target.value == 'Relevant'){
											window.location = `/catalogsearch?q=${router.query.q}`
										}
									}}>
										<option value={""}>Sort By</option>
										<option value={'Price: Low to High'}>Price: Low to High</option>
										<option value={"Price: High to Low"}>Price: High to Low</option>
										<option value={'Newest'}>New Arrivals</option>
										<option value={'Relevant'}>Best Sellers </option>


									</select>
								</div>
</div>
<div class="flora-row category-heading-box-top mobile-sorting">
							
               {windowWidth < 766 &&	<div className='flora-half-col category-sort-left-heading'>
				{CatData?.data?.length == 0 ? <h2>No Result found for :- {router.query.q}</h2> :
									<h2>Results for :- {router.query.q}</h2>}								</div>}
								<div className='flora-half-col category-sort-right'>
								<select value={router.query.sort==1? 'Price: Low to High': router.query.sort==-1?'Price: High to Low' : router.query.newest==1 ?'Newest': 'Relevant'} onChange={(e)=>{

										if(e.target.value == 'Price: Low to High'){
											sortproduct('sort', 1)
										}
										if(e.target.value == 'Price: High to Low'){
											sortproduct('sort', -1)
										}
										if(e.target.value == 'Newest'){
											sortproduct('newest', 1)
										}
										if(e.target.value == 'Relevant'){
											window.location = `/${CatData.currentCat.slug}`
										}
									}}>
										<option value={""}>Sort By</option>
										<option value={'Price: Low to High'}>Price: Low to High</option>
										<option value={"Price: High to Low"}>Price: High to Low</option>
										<option value={'Newest'}>New Arrivals</option>
										<option value={'Relevant'}>Best Sellers</option>


									</select>
								</div>
						{/* <p>(Showing 1 – 40 products of 16,019 products)</p> */}
					</div>

						{/* {/ <p>(Showing 1 – 40 products of 16,019 products)</p> /} */}
					
						<div class="cate-occasion flora-full-container">
<div class="flora-product-list flora-row">
	{CatData.data.map((product)=>{
		return(
			<ProductCard2 product={product}/>
		)
	})}
	
</div>
</div>
</div>
</div>
</div>
</main>	
    )
}

