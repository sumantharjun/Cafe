
import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";


import { MouseEvent, useRef } from 'react';
import type { InteractionItem } from 'chart.js';

import {
  Chart as ChartJS,
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
} from 'chart.js';
import {
  Chart,
  getDatasetAtEvent,
  getElementAtEvent,
  getElementsAtEvent,
} from 'react-chartjs-2';


ChartJS.register(
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip
);


function vendorPayments() {
  const[paidAmount30toNow,setpaidAmount30toNow]=useState('');
  const[paidAmount30to60Days, setpaidAmount30to60Days]=useState('');

  const[paidAmount60to90Days,setpaidAmount60to90Days]=useState('')
  const[paidAmountOlderThan90Days,setpaidAmountOlderThan90Days]=useState('')
  const[paidCount30toNow,setpaidCount30toNow]=useState('');
  const[paidCount30to60Days, setpaidCount30to60Days]=useState('');

  const[paidCount60to90Days,setpaidCount60to90Days]=useState('')
  const[paidCountOlderThan90Days,setpaidCountOlderThan90Days]=useState('')
  
const router= useRouter();
    useEffect(()=>{
        if(!cookie.get('adminToken')){
          router.push('/admin-login')
        }
      })
useEffect(()=>{
    getVendorPayment()
},[])

const options = {
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};

const labels = ['<30 Days','31-60 Days', '61-90 Days', '>90 Days'];
const data = {
  labels,
  datasets: [
    {
      type: 'line' ,
      label: 'Number of Payments (Count)',
      borderColor: 'rgb(255, 99, 132)',
      borderWidth: 2,
      fill: false,
      // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
      data:[`${paidCount30toNow}`,`${paidCount30to60Days}`,`${paidCount60to90Days}`,`${paidCountOlderThan90Days}`]
    },
    {
      type: 'bar' ,
      label: 'Amount Paid',
      backgroundColor: 'rgb(75, 192, 192)',
      // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
      data:[`${paidAmount30toNow}`,`${paidAmount30to60Days}`,`${paidAmount60to90Days}`,`${paidAmountOlderThan90Days}`],
      borderColor: 'white',
      borderWidth: 2,
    },
    
    
  ],
};
    const getVendorPayment= async ()=>{
        try{
            axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
            let result=  await axiosInstance.get('/analytics/vendorPayment');
            setpaidAmount30toNow(result?.data?.data[0]?.unpaidAmount30toNow)
            setpaidAmount30to60Days(result?.data?.data[0]?.unpaidAmount30to60Days)
            setpaidAmount60to90Days(result?.data?.data[0]?.unpaidAmount60to90)
            setpaidAmountOlderThan90Days(result?.data?.data[0]?.unpaidAmountOlderThan90Days)
            setpaidCount30toNow(result?.data?.data[0]?.unpaidCount30toNow)
            setpaidCount30to60Days(result?.data?.data[0]?.unpaidCount30to60Days)
            setpaidCount60to90Days(result?.data?.data[0]?.unpaidCount60to90)
            setpaidCountOlderThan90Days(result?.data?.data[0]?.unpaidCountOlderThan90Days)

            
        }catch(err){
    
        }
       
    }

    const printDatasetAtEvent = (dataset: InteractionItem[]) => {
      if (!dataset.length) return;
  
      const datasetIndex = dataset[0].datasetIndex;
  
      console.log(data.datasets[datasetIndex].label);
    };
  
    const printElementAtEvent = (element: InteractionItem[]) => {
      if (!element.length) return;
  
      const { datasetIndex, index } = element[0];
  
      console.log(data.labels[index], data.datasets[datasetIndex].data[index]);
    };
  
    const printElementsAtEvent = (elements: InteractionItem[]) => {
      if (!elements.length) return;
  
      console.log(elements.length);
    };
  
    const chartRef = useRef<ChartJS>(null);
  
    const onClick = (event: MouseEvent<HTMLCanvasElement>) => {
      const { current: chart } = chartRef;
  
      if (!chart) {
        return;
      }
  
      printDatasetAtEvent(getDatasetAtEvent(chart, event));
      printElementAtEvent(getElementAtEvent(chart, event));
      printElementsAtEvent(getElementsAtEvent(chart, event));
    };
  return(

   
  
        <div className="flora-half-col view-txt-list">
        <h5 class="bottom-gap bold-text-color">Vendor Payments (Unpaid)</h5>
    <Chart
      ref={chartRef}
      type='bar'
      onClick={onClick}
      options={options}
      data={data}
    />
      </div>
               
               
               
              
             
            
          
  )
}

export default vendorPayments