import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";


export default function InactiveUser() {

      const[inactiveCount, setInactiveCount]= useState('')
    useEffect(()=>{
      
      getInactiveCustomersData();
     
     
    },[])
  
    const getInactiveCustomersData= async ()=>{
      try{
    
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let TicketData=  await axiosInstance.get('/analytics/inactive');
        setInactiveCount(TicketData?.data?.data+TicketData?.data?.magento_data)
      }catch(err){
        swal('Something went wrong in fetching the In-activer customers data')
      }
    
    }

    return(
         <div className="flora-half-col view-txt-list">
   {inactiveCount ? <div> {inactiveCount} customers have been inactive for the last six months</div>
  :
  <div className="no-inactive">No inactive customers found for the last six months</div>
  }
   
   </div>  
    )
}