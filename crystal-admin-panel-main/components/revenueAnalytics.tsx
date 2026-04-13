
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

// import faker from 'faker';


// export const getServerSideProps=async(context)=>{
//   try {
//     const cookies = parse(context.req.headers.cookie || '');
    
//     axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
//   let TicketData=  await axiosInstance.get('/analytics/tickets');

//     return{  
//                      props:{Tickets:TicketData.data,
                      // DashBoardPerformanceData:DashBoardPerformanceData.data
  //                   },
  //           }
  // } catch (error) {
  //   return {
  //     redirect: {
  //       destination: '/admin-login', // The route you want to navigate to
//         permanent: false, // Set this to true if the redirection is permanent
//       },
//     };
//   }
// }






export default function Home() {
const router = useRouter();
const [revenueM, setRevenueM] = useState('')
const[revenueMminusOne, setRevenueMminusOne]= useState('')
const[revenueMminusTwo, setRevenueMminusTwo]= useState('')
const[revenueMminusThree, setRevenueMminusThree]= useState('')
const[revenueMminusFour, setRevenueMminusFour]= useState('')
const[revenueMminusFive, setRevenueMminusFive]= useState('')
const[revenueMminusSix, setRevenueMminusSix]= useState('')
const[revenueMOld, setRevenueMOld] = useState('');
const[revenueMNew, setRevenueMNew] = useState('');
const[revenueMCorporate, setRevenueMCorporate] = useState('');
const[revenueMminusOneOld, setRevenueMminusOneOld] = useState('');
const[revenueMminusOneNew, setRevenueMminusOneNew] = useState('');
const[revenueMminusOneCorporate, setRevenueMminusOneCorporate] = useState('');


const[revenueMminusTwoOld, setRevenueMminusTwoOld] = useState('');
const[revenueMminusTwoNew, setRevenueMminusTwoNew] = useState('');
const[revenueMminusTwoCorporate, setRevenueMminusTwoCorporate] = useState('');

const[revenueMminusThreeOld, setRevenueMminusThreeOld] = useState('');
const[revenueMminusThreeNew, setRevenueMminusThreeNew] = useState('');
const[revenueMminusThreeCorporate, setRevenueMminusThreeCorporate] = useState('');

const[revenueMminusFourOld, setRevenueMminusFourOld] = useState('');
const[revenueMminusFourNew, setRevenueMminusFourNew] = useState('');
const[revenueMminusFourCorporate, setRevenueMminusFourCorporate] = useState('');

const[revenueMminusFiveOld, setRevenueMminusFiveOld] = useState('');
const[revenueMminusFiveNew, setRevenueMminusFiveNew] = useState('');
const[revenueMminusFiveCorporate, setRevenueMminusFiveCorporate] = useState('');

const[revenueMminusSixOld, setRevenueMminusSixOld] = useState('');
const[revenueMminusSixNew, setRevenueMminusSixNew] = useState('');
const[revenueMminusSixCorporate, setRevenueMminusSixCorporate] = useState('');


useEffect(()=>{
  
  getRevenueData();
},[])

useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
})
 const options = {
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };
  
  const labels = ['M-6', 'M-5', 'M-4', 'M-3', 'M-2', 'M-1', 'M'];
const data = {
    labels,
    datasets: [
      {
        type: 'line' ,
        label: 'Total Revenue',
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 2,
        fill: false,
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${revenueMminusSix}`,`${revenueMminusFive}`,`${revenueMminusFour}`,`${revenueMminusThree}`,`${revenueMminusTwo}`,`${revenueMminusOne}`,`${revenueM}`]
      },
      {
        type: 'bar' ,
        label: 'New Customer Orders',
        backgroundColor: 'rgb(75, 192, 192)',
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${revenueMminusSixNew}`,`${revenueMminusFiveNew}`,`${revenueMminusFourNew}`,`${revenueMminusThreeNew}`,`${revenueMminusTwoNew}`,`${revenueMminusOneNew}`,`${revenueMNew}`],
        borderColor: 'white',
        borderWidth: 2,
      },
      {
        type: 'bar' ,
        label: 'Old Customer Orders',
        backgroundColor: 'rgb(53, 162, 235)',
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${revenueMminusSixOld}`,`${revenueMminusFiveOld}`,`${revenueMminusFourOld}`,`${revenueMminusThreeOld}`,`${revenueMminusTwoOld}`,`${revenueMminusOneOld}`,`${revenueMOld}`]
      },
      {
        type: 'bar' ,
        label: 'Corporate Orders',
        backgroundColor: 'rgb(255, 159, 64, 1)',
        data:[`${revenueMminusSixCorporate}`,`${revenueMminusFiveCorporate}`, `${revenueMminusFourCorporate}`, `${revenueMminusThreeCorporate}`,`${revenueMminusTwoCorporate}`, `${revenueMminusOneCorporate}`, `${revenueMCorporate}`]
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
      },
    ],
  };





const getRevenueData= async ()=>{
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let RevData=  await axiosInstance.get('/analytics/revenue');
  // console.log("44", RevData?.data?.data[0]?.revenue_of_month +RevData?.data?.magento_data[0]?.revenue_of_month)
   setRevenueM(RevData?.data?.data[0]?.revenue_of_month +RevData?.data?.magento_data[0]?.revenue_of_month)
   setRevenueMCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month)

   setRevenueMminusOne(RevData?.data?.data[0]?.revenue_of_month1 +RevData?.data?.magento_data[0]?.revenue_of_month1)
   setRevenueMminusTwo(RevData?.data?.data[0]?.revenue_of_month2 +RevData?.data?.magento_data[0]?.revenue_of_month2)
   setRevenueMminusThree(RevData?.data?.data[0]?.revenue_of_month3 +RevData?.data?.magento_data[0]?.revenue_of_month3)
   setRevenueMminusFour(RevData?.data?.data[0]?.revenue_of_month4 +RevData?.data?.magento_data[0]?.revenue_of_month4)
   setRevenueMminusFive(RevData?.data?.data[0]?.revenue_of_month5 +RevData?.data?.magento_data[0]?.revenue_of_month5)
   setRevenueMminusSix(RevData?.data?.data[0]?.revenue_of_month6 +RevData?.data?.magento_data[0]?.revenue_of_month6)
   setRevenueMOld(RevData?.data?.data[0]?.revenue_from_old_of_month +RevData?.data?.magento_data[0]?.revenue_from_old_of_month)
   setRevenueMNew(RevData?.data?.data[0]?.revenue_from_new_of_month +RevData?.data?.magento_data[0]?.revenue_from_new_of_month)
   setRevenueMminusOneOld(RevData?.data?.data[0]?.revenue_from_old_of_month1 + RevData?.data?.magento_data[0]?.revenue_from_old_of_month1);
   setRevenueMminusOneNew(RevData?.data?.data[0]?.revenue_from_new_of_month1 + RevData?.data?.magento_data[0]?.revenue_from_new_of_month1)
   setRevenueMminusOneCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month1 + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month1)

   setRevenueMminusTwoOld(RevData?.data?.data[0]?.revenue_from_old_of_month2 + RevData?.data?.magento_data[0]?.revenue_from_old_of_month2);
   setRevenueMminusTwoNew(RevData?.data?.data[0]?.revenue_from_new_of_month2 + RevData?.data?.magento_data[0]?.revenue_from_new_of_month2)
   setRevenueMminusTwoCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month2 + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month2)

   setRevenueMminusThreeOld(RevData?.data?.data[0]?.revenue_from_old_of_month3 + RevData?.data?.magento_data[0]?.revenue_from_old_of_month3);
   setRevenueMminusThreeNew(RevData?.data?.data[0]?.revenue_from_new_of_month3 + RevData?.data?.magento_data[0]?.revenue_from_new_of_month3)
   setRevenueMminusThreeCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month2 + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month2)

   setRevenueMminusFourOld(RevData?.data?.data[0]?.revenue_from_old_of_month4 + RevData?.data?.magento_data[0]?.revenue_from_old_of_month4);
   setRevenueMminusFourNew(RevData?.data?.data[0]?.revenue_from_new_of_month4 + RevData?.data?.magento_data[0]?.revenue_from_new_of_month4);
   setRevenueMminusFourCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month4 + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month4);

   setRevenueMminusFiveOld(RevData?.data?.data[0]?.revenue_from_old_of_month5 + RevData?.data?.magento_data[0]?.revenue_from_old_of_month5);
   setRevenueMminusFiveNew(RevData?.data?.data[0]?.revenue_from_new_of_month5 + RevData?.data?.magento_data[0]?.revenue_from_new_of_month5);
   setRevenueMminusFiveCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month5 + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month5);

   setRevenueMminusSixOld(RevData?.data?.data[0]?.revenue_from_old_of_month6 + RevData?.data?.magento_data[0]?.revenue_from_old_of_month6);
   setRevenueMminusSixNew(RevData?.data?.data[0]?.revenue_from_new_of_month6 + RevData?.data?.magento_data[0]?.revenue_from_new_of_month6)
   setRevenueMminusSixCorporate(RevData?.data?.data[0]?.revenue_from_corporate_of_month6 + RevData?.data?.magento_data[0]?.revenue_from_corporate_of_month6)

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
    

      return (

       
  
       
        <Chart
          ref={chartRef}
          type='bar'
          onClick={onClick}
          options={options}
          data={data}
        />
       
         
                   
                   
                 
                  
                 
                
            
      );

       
           
  
  
} 