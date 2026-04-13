import Head from 'next/head'
import React, { useEffect, useState } from 'react'
import axiosInstance from "@/axiosConfig";
import ProductCard2 from "../../src/components/ProductCard2";
import ApiBaseUrl from '../../config';
import { useRouter } from 'next/router';
import Pagination from "react-js-pagination";
import { trackViewItemList } from '../../gaevents';
import Snowfall from 'react-snowfall';
  export default function Catagary(props){
	const router = useRouter()
	const [CatData, setCatData] = useState(props.props)
	const [MobileFilter, setMobileFilter] = useState(false)
	const [sortmobilefilter, setsortFilter] = useState(false)
	const[activePage, setActivePage]=useState(1)
	const[totalItemsCount, setTotalItemsCount]=useState(props.props.count)
	const [windowWidth, setWindowWidth] = useState(1000);
	const[pageNo, setPageNo]=useState('')
	const[perPage,setPerPage]=useState(30)
	// const [pagesArr, setPagesArr] = useState(['/flowers/christmas', '/cakes/christmas', '/gifts/christmas'])
	const[snowfall,setSnowfall] = useState(false)
	const [images, setImages] = useState([]);
	const [pagesArr, setPagesArr] = useState(['/gifts/valentines-day', '/gifts/kiss-day', '/flowers/valentines-day', '/chocolates/valentines-day', '/hampers/valentines-day','/roses/valentines-day', '/cakes/valentines-day','/teddies/valentines-day','/gifts/propose-day','/gifts/chocolate-day','/gifts/teddy-day','/gifts/promise-day','/gifts/hug-day','/gifts/valentines-day/for-him','/gifts/valentines-day/for-her','/gifts/valentines-day/for-wife','/gifts/valentines-day/for-husband','/gifts/valentines-day/for-girlfriend','/red-roses/valentines-day','/gifts/valentines-day/for-boyfriend'])
//   useEffect(() => {
   
   
// 	const snowflake1 = document.createElement('img');
//     snowflake1.src = '/snowflake-dark.svg';
// 	const snowflake2 = document.createElement('img');
//     snowflake2.src = '/snowflake.svg';

// 	const snowflake3 = document.createElement('img');
//     snowflake3.src = '/Bell.svg';
// 	const snowflake4 = document.createElement('img');
//     snowflake4.src = '/Bread.svg';
// 	const snowflake5 = document.createElement('img');
//     snowflake5.src = '/candy.svg';
// 	const snowflake6 = document.createElement('img');
//     snowflake6.src = '/stocking.svg';
	

//     // Set the array of image elements in state
	
// 	setImages([snowflake1, snowflake2,  snowflake3,  snowflake4,  snowflake5, snowflake6])
//   }, []);

  useEffect(()=>{

	const r1 = document.createElement('img');
	r1.src= '/rose-1.svg'

	const r2 = document.createElement('img');
	r2.src= '/rose-2.svg'

	const r3 = document.createElement('img');
	r3.src= '/rose-3.svg'
	const r4 = document.createElement('img');
	r4.src= '/rose-4.svg'
	const r5 = document.createElement('img');
	r5.src= '/rose-5.svg'
	
	const r6 = document.createElement('img');
	r6.src= '/rose-6.svg'
	const r7 = document.createElement('img');
	r7.src= '/rose-7.svg'
	const r8 = document.createElement('img');
	r8.src= '/twin-hearts.svg'

	setImages([r1,r2,r4, r5, r6, r7,r8])
  }, [])

    const sortproduct = async(sort, valuee)=>{
    //  router.push(`/${CatData.currentCat.slug}?${sort}=${valuee}`)
     window.location = `/${CatData.currentCat.slug}?${sort}=${valuee}`
	}
  useEffect(()=>{
	trackViewItemList(props.props.currentCat.category_name)
	setWindowWidth(window.innerWidth)

var targetDiv = document.getElementById('targetDiv');
if (pagesArr.some(path => router.asPath.includes(path))) {
	setSnowfall(true);
  }
  
    // Scroll to the target div
	if( router.query.page && targetDiv){
	setTimeout(()=>{

		targetDiv.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
	},500)
}
	setActivePage(router.query.page? Number(router.query.page) : 1)
  },[router.query.page])

 
  function objectToQueryString(obj) {
	const queryString = Object.keys(obj)
	  .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
	  .join('&');
  
	return queryString;
  }
	const handlePageChange=async(page)=>{
		let obj = { ...router.query, page: page }
		delete obj.procat
		window.location = `/${CatData.currentCat.slug}?${objectToQueryString(obj)}`
		
	 }
	function transformText(input) {
		
		return input.replace(/-/g, ' ').replace(/(?:^|\s)\S/g, char => char.toUpperCase());
	  }

	
    return (
        <main class="page-content">
			{CatData?.currentCat?.banner && 
		<div class="inner-main-banner">
			<img src={`${ApiBaseUrl}/upload/${CatData.currentCat.banner}`} alt={  CatData?.currentCat?.titles ? CatData?.currentCat?.titles: `${CatData?.currentCat?.category_name} Banner`} title={  CatData?.currentCat?.altTags ? CatData?.currentCat?.altTags :CatData?.currentCat?.category_name}/>
		</div>}
			<div class='content-width-box'>
			
		<div class="flora-full-container ">
		<nav aria-label="breadcrumb">
  <ol class="breadcrumb category-breadcrumb">
      <li class="breadcrumb-item"><a href="/">Home</a></li>
      {router.query.procat.map((cc, index)=>{
		if (index === router.query.procat.length - 1) {
			return <li class="breadcrumb-item custom-breadcrumb-item active" aria-current="page">{transformText(cc)}</li>
		} else {
			return <li class="breadcrumb-item custom-breadcrumb-item"><a href={`/${router.query.procat.slice(0, index + 1).join("/")}`}>{transformText(cc)}</a></li>
		}
	  })}
    </ol>
  </nav>
  </div>
			<div class="flora-full-container">
				
				<div class="category-row-wrap">
					<div class="flora-row">
						<div class="flora-row category-heading-box-top desktop-sorting">
							
							{windowWidth > 767 && 	<div className='flora-half-col category-sort-left-heading'>
									<h1>{CatData.currentCat?.heading ? CatData.currentCat?.heading : CatData.currentCat.category_name }</h1>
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
											window.location = `/${CatData.currentCat.slug}`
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
						<div class="cate-occasion flora-full-container">
						
									<>
									{ props.props.categoryHierarchy.children.length > 0 && props.props.categoryHierarchy.children.filter((cattt)=> cattt.ShowInCategoryPage!==false).length > 0 &&
										<div className="cate-occasion cateogies-relation">
										<div className="flora-heading-box category-names">
											<h2 className="flora-center">Shop by catagory</h2>
										</div>
										<div class="category-relation-product">
										{props.props.categoryHierarchy.children.filter((cattt)=> cattt.ShowInCategoryPage!==false).map((cat, index)=>{
										
										if(cat.ShowInCategoryPage!==false){

											return (
												<div>
												<div className="flora-product-card">
													<a href={`/${cat.slug}`}>
														<div className="product-card-figur">
															<img src={`${ApiBaseUrl}/upload/${cat.icon}`} alt={  cat?.iconAltTag ? cat?.iconAltTag:`${cat.name} Icon`} title={cat.iconTitle?cat.iconTitle :cat.name}/>
														</div>
														<div className="product-card-detail">
															<h6>{cat.name}</h6>
														</div>
													</a>
												</div>
												</div>
											)
										}

											
								})}
											</div>
									</div>
									}
									</>

<div class="flora-row category-heading-box-top mobile-sorting">
							
               {windowWidth < 766 &&	<div className='flora-half-col category-sort-left-heading'>
									<h1>{CatData.currentCat?.heading ? CatData.currentCat?.heading : CatData.currentCat.category_name }</h1>
								</div>}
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

<div class="flora-product-list flora-row" id='targetDiv'>
	{CatData.data.map((product)=>{
		
		return(
			<ProductCard2 product={product}/>
		)
	})}
	
</div>
<div className="page-list-box">
<p className='above-page-product'>(Showing {activePage * perPage - perPage + 1} to {Math.min(perPage * activePage, totalItemsCount)} of {totalItemsCount} products)</p>
{
	totalItemsCount > 30 &&
<Pagination
                    hideNavigation
                    activePage={activePage}
                    itemsCountPerPage={30}
                    totalItemsCount={props?.props?.count}
                    onChange={handlePageChange}
                  />}
				  </div>
				  
{CatData.currentCat.content && 
<div >
<div className='category-bottom-content' dangerouslySetInnerHTML={{ __html: CatData.currentCat.content }} /></div>}
</div>

						
					</div>
				</div>
				
			</div>
			</div>
			{
			snowfall && 
    <Snowfall 
	
	 style={{
    position: 'fixed',
    width: '100vw',
    height: '100vh',
	
  }}
  images={images}
  radius={windowWidth > 767  ? [20,40]: [15,20]}
  wind={[-0.5,2]}
  snowflakeCount={windowWidth > 767 ? 20: 10}
  speed={[0.75,1.50]}
/>
  
			
			}
		</main>	

		

    )
}

