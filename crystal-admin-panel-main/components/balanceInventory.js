import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);


function balanceInventory() {
  const [resData, setResData]= useState('')
  const[resCount, setResCount]= useState('')
  const[resCode, setResCode]= useState('')
    const router = useRouter();

  const data = {
      labels: resCode,
      datasets: [
        {
          label: 'Inventory Count',
          data:resCount,
        
          backgroundColor: [
            'rgba(255, 99, 132, 0.2)',
            'rgba(54, 162, 235, 0.2)',
            'rgba(255, 206, 86, 0.2)',
            'rgba(75, 192, 192, 0.2)',
            'rgba(153, 102, 255, 0.2)',
            'rgba(255, 159, 64, 0.2)',
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
    
   useEffect(()=>{
    getBal()
},[])
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
})

const getBal= async ()=>{
    try{
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
        let result=  await axiosInstance.get('/analytics/balanceInventory');
        console.log("000", result?.data?.bookingData)
       setResData(result?.data?.bookingData);
       setResCount(result?.data?.bookingData.map((i)=>i.count))
       setResCode(result?.data?.bookingData.map((i)=>i.code))
    }catch(err){
      
    }
}
  return (
        <div className="flora-third-col view-txt-list">
          <h5 class="bottom-gap bold-text-color">Balance Inventory</h5>
          {/* {
           resData.length > 0 && resData.filter((i)=>i.count>0).length >0 
           ? */}
         <Pie data={data} />
         {/* : */}
         {/* <div>No balance found</div>
          } */}
    </div>
    
   
  )
}

export default balanceInventory