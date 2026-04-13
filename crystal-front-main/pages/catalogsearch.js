import Head from 'next/head';
import { useRouter } from 'next/router'
import React from 'react'
import axiosInstance from "@/axiosConfig";
import Product from '../src/components/Products';
import Category from '../src/components/Category';
import SearchResult from '../src/components/SearchResults';
export const getServerSideProps=async(context)=>{
	try {
		let requestData = {
			product_name: context.query.q,
			limit:400,
		  };
		  if(context.query.sort){
			requestData = {...requestData,'sort':context.query.sort}
		  }
		  if(context.query.newest){
			requestData = {...requestData,'newest':context.query.newest}
		  }

	const Response = await axiosInstance.post('/user/productfi/slug',requestData)
    return{  
             props:Response.data
    }
	} catch (error) {
return {
    props:{}
}
		// return {
		// 	notFound: true, 
		//   };
	}
  }
function CatalogSearch(props) {
    const router= useRouter();
    return (
        <>
        <div className="flora-full-container">
          <SearchResult props={props}/>
 </div>
        </>
     )
}

export default CatalogSearch