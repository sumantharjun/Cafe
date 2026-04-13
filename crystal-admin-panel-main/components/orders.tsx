
import React from 'react';
import { useEffect, useState } from "react"
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import { parse } from 'cookie';
import Loader from "@/components/loader";
import { Modal } from "react-bootstrap";

import { Bar } from 'react-chartjs-2';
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
const [ordersM, setordersM] = useState('')
const[ordersMminusOne, setordersMminusOne]= useState('')
const[ordersMminusTwo, setordersMminusTwo]= useState('')
const[ordersMminusThree, setordersMminusThree]= useState('')
const[ordersMminusFour, setordersMminusFour]= useState('')
const[ordersMminusFive, setordersMminusFive]= useState('')
const[ordersMminusSix, setordersMminusSix]= useState('')
const[ordersMOld, setordersMOld] = useState('');
const[ordersMNew, setordersMNew] = useState('');
const[ordersMCorporate, setordersMCorporate] = useState('');
const[ordersMminusOneOld, setordersMminusOneOld] = useState('');
const[ordersMminusOneNew, setordersMminusOneNew] = useState('');
const[ordersMminusOneCorporate, setordersMminusOneCorporate] = useState('');


const[ordersMminusTwoOld, setordersMminusTwoOld] = useState('');
const[ordersMminusTwoNew, setordersMminusTwoNew] = useState('');
const[ordersMminusTwoCorporate, setordersMminusTwoCorporate] = useState('');

const[ordersMminusThreeOld, setordersMminusThreeOld] = useState('');
const[ordersMminusThreeNew, setordersMminusThreeNew] = useState('');
const[ordersMminusThreeCorporate, setordersMminusThreeCorporate] = useState('');

const[ordersMminusFourOld, setordersMminusFourOld] = useState('');
const[ordersMminusFourNew, setordersMminusFourNew] = useState('');
const[ordersMminusFourCorporate, setordersMminusFourCorporate] = useState('');

const[ordersMminusFiveOld, setordersMminusFiveOld] = useState('');
const[ordersMminusFiveNew, setordersMminusFiveNew] = useState('');
const[ordersMminusFiveCorporate, setordersMminusFiveCorporate] = useState('');

const[ordersMminusSixOld, setordersMminusSixOld] = useState('');
const[ordersMminusSixNew, setordersMminusSixNew] = useState('');
const[ordersMminusSixCorporate, setordersMminusSixCorporate] = useState('');

const[top3OrderCountries, setTop3OrderCountries] = useState([{}])
const [top3_state_of_month, set_top3_state_of_month]=useState('');
const[top3_state_of_month1, set_top3_state_of_month1]= useState('');
const[m,setM]=useState({
  first:'',
  second:'',
  third:''
})
const[m1,setM1]=useState({
  first:'',
  second:'',
  third:''
})

const[top3CountryMNames, setTop3CountryMNames]=useState('')
const[top3CountryMValues, setTop3CountryMValues]=useState('')
const[top3CountryM1Names, setTop3CountryM1Names]=useState('')
const[top3CountryM1Values, setTop3CountryM1Values]=useState('')
const[top3CountryM2Names, setTop3CountryM2Names]=useState('')
const[top3CountryM2Values, setTop3CountryM2Values]=useState('')
const[top3CountryM3Names, setTop3CountryM3Names]=useState('')
const[top3CountryM3Values, setTop3CountryM3Values]=useState('')
const[top3CountryM4Names, setTop3CountryM4Names]=useState('')
const[top3CountryM4Values, setTop3CountryM4Values]=useState('')
const[top3CountryM5Names, setTop3CountryM5Names]=useState('')
const[top3CountryM5Values, setTop3CountryM5Values]=useState('')
const[top3CountryM6Names, setTop3CountryM6Names]=useState('')
const[top3CountryM6Values, setTop3CountryM6Values]=useState('')



const[top3StatesMNames, setTop3StatesMNames]=useState('')
const[top3StatesMValues, setTop3StatesMValues]=useState('')
const[top3StatesM1Names, setTop3StatesM1Names]=useState('')
const[top3StatesM1Values, setTop3StatesM1Values]=useState('')
const[top3StatesM2Names, setTop3StatesM2Names]=useState('')
const[top3StatesM2Values, setTop3StatesM2Values]=useState('')
const[top3StatesM3Names, setTop3StatesM3Names]=useState('')
const[top3StatesM3Values, setTop3StatesM3Values]=useState('')
const[top3StatesM4Names, setTop3StatesM4Names]=useState('')
const[top3StatesM4Values, setTop3StatesM4Values]=useState('')
const[top3StatesM5Names, setTop3StatesM5Names]=useState('')
const[top3StatesM5Values, setTop3StatesM5Values]=useState('')
const[top3StatesM6Names, setTop3StatesM6Names]=useState('')
const[top3StatesM6Values, setTop3StatesM6Values]=useState('')
useEffect(()=>{
  
  getordersData();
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
        data:[`${ordersMminusSix}`,`${ordersMminusFive}`,`${ordersMminusFour}`,`${ordersMminusThree}`,`${ordersMminusTwo}`,`${ordersMminusOne}`,`${ordersM}`]
      },
      {
        type: 'bar' ,
        label: 'New Customer Orders',
        backgroundColor: 'rgb(75, 192, 192)',
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${ordersMminusSixNew}`,`${ordersMminusFiveNew}`,`${ordersMminusFourNew}`,`${ordersMminusThreeNew}`,`${ordersMminusTwoNew}`,`${ordersMminusOneNew}`,`${ordersMNew}`],
        borderColor: 'white',
        borderWidth: 2,
      },
      {
        type: 'bar' ,
        label: 'Old Customer Orders',
        backgroundColor: 'rgb(53, 162, 235)',
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${ordersMminusSixOld}`,`${ordersMminusFiveOld}`,`${ordersMminusFourOld}`,`${ordersMminusThreeOld}`,`${ordersMminusTwoOld}`,`${ordersMminusOneOld}`,`${ordersMOld}`]
      },
      {
        type: 'bar' ,
        label: 'Corporate Orders',
        backgroundColor: 'rgb(255, 159, 64, 1)',
        data:[`${ordersMminusSixCorporate}`,`${ordersMminusFiveCorporate}`, `${ordersMminusFourCorporate}`, `${ordersMminusThreeCorporate}`,`${ordersMminusTwoCorporate}`, `${ordersMminusOneCorporate}`, `${ordersMCorporate}`]
        // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
      },
    ],
  };

 
  const getRandomColor = () => {
    const randomColor = `rgba(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, 0.7)`;
    return randomColor;
  };

  function getArr(s1, s2) {
    let x = s1.split(','); 
    let y = s2.split(',');
    let tempArr = [...x, ...y];
    console.log("&&&&", tempArr);
    return tempArr;
  }


function convertArrayToObject(arr) {
  const result = {};

  arr.forEach((entry) => {
    if (entry) {
      const regex = /([0-9.]+)\s\(([^)]+)\)/;
      const match = entry.match(regex);

      if (match) {
        const value = parseFloat(match[1]);
        const countryName = match[2];
        result[value] = countryName;
      }
    }
  });

  // Sort the entries in decreasing order and take only the top 3
  const sortedResult = Object.fromEntries(
    Object.entries(result)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 3)
  );

  return sortedResult;
}


const getordersData= async ()=>{
  
  axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let RevData=  await axiosInstance.get('/analytics/orders');
  // console.log("44", RevData?.data?.data[0]?.orders_of_month +RevData?.data?.magento_data[0]?.orders_of_month)
   setordersM(RevData?.data?.data[0]?.orders_of_month +RevData?.data?.magento_data[0]?.orders_of_month)
   setordersMCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month)

   setordersMminusOne(RevData?.data?.data[0]?.orders_of_month1 +RevData?.data?.magento_data[0]?.orders_of_month1)
   setordersMminusTwo(RevData?.data?.data[0]?.orders_of_month2 +RevData?.data?.magento_data[0]?.orders_of_month2)
   setordersMminusThree(RevData?.data?.data[0]?.orders_of_month3 +RevData?.data?.magento_data[0]?.orders_of_month3)
   setordersMminusFour(RevData?.data?.data[0]?.orders_of_month4 +RevData?.data?.magento_data[0]?.orders_of_month4)
   setordersMminusFive(RevData?.data?.data[0]?.orders_of_month5 +RevData?.data?.magento_data[0]?.orders_of_month5)
   setordersMminusSix(RevData?.data?.data[0]?.orders_of_month6 +RevData?.data?.magento_data[0]?.orders_of_month6)
   setordersMOld(RevData?.data?.data[0]?.orders_from_old_of_month +RevData?.data?.magento_data[0]?.orders_from_old_of_month)
   setordersMNew(RevData?.data?.data[0]?.orders_from_new_of_month +RevData?.data?.magento_data[0]?.orders_from_new_of_month)
   setordersMminusOneOld(RevData?.data?.data[0]?.orders_from_old_of_month1 + RevData?.data?.magento_data[0]?.orders_from_old_of_month1);
   setordersMminusOneNew(RevData?.data?.data[0]?.orders_from_new_of_month1 + RevData?.data?.magento_data[0]?.orders_from_new_of_month1)
   setordersMminusOneCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month1 + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month1)

   setordersMminusTwoOld(RevData?.data?.data[0]?.orders_from_old_of_month2 + RevData?.data?.magento_data[0]?.orders_from_old_of_month2);
   setordersMminusTwoNew(RevData?.data?.data[0]?.orders_from_new_of_month2 + RevData?.data?.magento_data[0]?.orders_from_new_of_month2)
   setordersMminusTwoCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month2 + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month2)

   setordersMminusThreeOld(RevData?.data?.data[0]?.orders_from_old_of_month3 + RevData?.data?.magento_data[0]?.orders_from_old_of_month3);
   setordersMminusThreeNew(RevData?.data?.data[0]?.orders_from_new_of_month3 + RevData?.data?.magento_data[0]?.orders_from_new_of_month3)
   setordersMminusThreeCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month2 + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month2)

   setordersMminusFourOld(RevData?.data?.data[0]?.orders_from_old_of_month4 + RevData?.data?.magento_data[0]?.orders_from_old_of_month4);
   setordersMminusFourNew(RevData?.data?.data[0]?.orders_from_new_of_month4 + RevData?.data?.magento_data[0]?.orders_from_new_of_month4);
   setordersMminusFourCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month4 + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month4);

   setordersMminusFiveOld(RevData?.data?.data[0]?.orders_from_old_of_month5 + RevData?.data?.magento_data[0]?.orders_from_old_of_month5);
   setordersMminusFiveNew(RevData?.data?.data[0]?.orders_from_new_of_month5 + RevData?.data?.magento_data[0]?.orders_from_new_of_month5);
   setordersMminusFiveCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month5 + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month5);

   setordersMminusSixOld(RevData?.data?.data[0]?.orders_from_old_of_month6 + RevData?.data?.magento_data[0]?.orders_from_old_of_month6);
   setordersMminusSixNew(RevData?.data?.data[0]?.orders_from_new_of_month6 + RevData?.data?.magento_data[0]?.orders_from_new_of_month6)
   setordersMminusSixCorporate(RevData?.data?.data[0]?.orders_from_corporate_of_month6 + RevData?.data?.magento_data[0]?.orders_from_corporate_of_month6)
   let x= RevData?.data?.data[0]?.top3_country_of_month.split(',')
   let y=RevData?.data?.magento_data[0]?.top3_country_of_month.split(',')
 
   let newArr= [...x,...y]
   console.log("222", newArr)
  let m1= getArr(RevData?.data?.data[0]?.top3_country_of_month1, RevData?.data?.magento_data[0]?.top3_country_of_month1)
   let m2= getArr(RevData?.data?.data[0]?.top3_country_of_month2, RevData?.data?.magento_data[0]?.top3_country_of_month2)
   let m3=getArr(RevData?.data?.data[0]?.top3_country_of_month3, RevData?.data?.magento_data[0]?.top3_country_of_month3)
   let m4=getArr(RevData?.data?.data[0]?.top3_country_of_month4, RevData?.data?.magento_data[0]?.top3_country_of_month4)
   let m5=getArr(RevData?.data?.data[0]?.top3_country_of_month5, RevData?.data?.magento_data[0]?.top3_country_of_month5)
   let m6=getArr(RevData?.data?.data[0]?.top3_country_of_month6, RevData?.data?.magento_data[0]?.top3_country_of_month6)


   let s= getArr(RevData?.data?.data[0]?.top3_state_of_month, RevData?.data?.magento_data[0]?.top3_state_of_month)
  let s1= getArr(RevData?.data?.data[0]?.top3_state_of_month1, RevData?.data?.magento_data[0]?.top3_state_of_month1)
  let s2= getArr(RevData?.data?.data[0]?.top3_state_of_month2, RevData?.data?.magento_data[0]?.top3_state_of_month2)
  let s3=getArr(RevData?.data?.data[0]?.top3_state_of_month3, RevData?.data?.magento_data[0]?.top3_state_of_month3)
  let s4=getArr(RevData?.data?.data[0]?.top3_state_of_month4, RevData?.data?.magento_data[0]?.top3_state_of_month4)
  let s5=getArr(RevData?.data?.data[0]?.top3_state_of_month5, RevData?.data?.magento_data[0]?.top3_state_of_month5)
  let s6=getArr(RevData?.data?.data[0]?.top3_state_of_month6, RevData?.data?.magento_data[0]?.top3_state_of_month6)
   setTop3CountryMNames(Object.values(convertArrayToObject(newArr)))
   setTop3CountryMValues(Object.keys(convertArrayToObject(newArr)))
   setTop3CountryM1Names(Object.values(convertArrayToObject(m1)))
   setTop3CountryM1Values(Object.keys(convertArrayToObject(m1)))
   setTop3CountryM2Names(Object.values(convertArrayToObject(m2)))
   setTop3CountryM2Values(Object.keys(convertArrayToObject(m2)))
   setTop3CountryM3Names(Object.values(convertArrayToObject(m3)))
   setTop3CountryM3Values(Object.keys(convertArrayToObject(m3)))
   setTop3CountryM4Names(Object.values(convertArrayToObject(m4)))
   setTop3CountryM4Values(Object.keys(convertArrayToObject(m4)))
   setTop3CountryM5Names(Object.values(convertArrayToObject(m5)))
   setTop3CountryM5Values(Object.keys(convertArrayToObject(m5)))
   setTop3CountryM6Names(Object.values(convertArrayToObject(m6)))
   setTop3CountryM6Values(Object.keys(convertArrayToObject(m6)))


   setTop3StatesMNames(Object.values(convertArrayToObject(s)))
   setTop3StatesMValues(Object.keys(convertArrayToObject(s)))
   setTop3StatesM1Names(Object.values(convertArrayToObject(s1)))
   setTop3StatesM1Values(Object.keys(convertArrayToObject(s1)))
   setTop3StatesM2Names(Object.values(convertArrayToObject(s2)))
   setTop3StatesM2Values(Object.keys(convertArrayToObject(s2)))
   setTop3StatesM3Names(Object.values(convertArrayToObject(s3)))
   setTop3StatesM3Values(Object.keys(convertArrayToObject(s3)))
   setTop3StatesM4Names(Object.values(convertArrayToObject(s4)))
   setTop3StatesM4Values(Object.keys(convertArrayToObject(s4)))
   setTop3StatesM5Names(Object.values(convertArrayToObject(s5)))
   setTop3StatesM5Values(Object.keys(convertArrayToObject(s5)))
   setTop3StatesM6Names(Object.values(convertArrayToObject(s6)))
   setTop3StatesM6Values(Object.keys(convertArrayToObject(s6)))

  }

  
 
  const  formObj =  (arr)=>{
    const resultArray = arr
    .filter(str => str.trim() !== '') // Remove empty strings
    .map(str => {
      const matches = str.match(/(\d+) \((\w+)\)/);
      if (matches) {
        const [, value, key] = matches;
        return { [key]: parseInt(value, 10) };
      }
      return null;
    })
    .filter(obj => obj !== null);
    return resultArray;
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
    
      const top3Countrydata = {
        labels,
        datasets: [
          // {
          //   type: 'line' as const,
          //   label: 'Dataset 1',
          //   borderColor: 'rgb(255, 99, 132)',
          //   borderWidth: 2,
          //   fill: false,
          //   data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
          // },
          {
            type: 'bar' ,
            // label: 'Country 1',
            label:[`${top3CountryM6Names[0]}`,`${top3CountryM5Names[0]}`,`${top3CountryM4Names[0]}`,`${top3CountryM3Names[0]}`,`${top3CountryM2Names[0]}`,`${top3CountryM1Names[0]}`,`${top3CountryMNames[0]}`],
            backgroundColor: getRandomColor(),
            // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
            data:[`${top3CountryM6Values[0]}`,`${top3CountryM5Values[0]}`,`${top3CountryM4Values[0]}`,`${top3CountryM3Values[0]}`,`${top3CountryM2Values[0]}`,`${top3CountryM1Values[0]}`,`${top3CountryMValues[0]}`],
            borderColor: 'white',
            borderWidth: 2,
          },
          {
            type: 'bar' ,
            label:[`${top3CountryM6Names[1]}`,`${top3CountryM5Names[1]}`,`${top3CountryM4Names[1]}`,`${top3CountryM3Names[1]}`,`${top3CountryM2Names[1]}`,`${top3CountryM1Names[1]}`,`${top3CountryMNames[1]}`],
            backgroundColor: getRandomColor(),
            // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
            data:[`${top3CountryM6Values[1]}`,`${top3CountryM5Values[1]}`,`${top3CountryM4Values[1]}`,`${top3CountryM3Values[1]}`,`${top3CountryM2Values[1]}`,`${top3CountryM1Values[1]}`,`${top3CountryMValues[1]}`],
          },
          {
            type: 'bar' ,
            label:[`${top3CountryM6Names[2]}`,`${top3CountryM5Names[2]}`,`${top3CountryM4Names[2]}`,`${top3CountryM3Names[2]}`,`${top3CountryM2Names[2]}`,`${top3CountryM1Names[2]}`,`${top3CountryMNames[2]}`],
            backgroundColor: getRandomColor(),
            data:[`${top3CountryM6Values[2]}`,`${top3CountryM5Values[2]}`,`${top3CountryM4Values[2]}`,`${top3CountryM3Values[2]}`,`${top3CountryM2Values[2]}`,`${top3CountryM1Values[2]}`,`${top3CountryMValues[2]}`],
            // data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
          },
        ],
      };
      
      const top3Countryoptions = {
        plugins: {
          tooltip: {
            callbacks: {
              label: (context) => {
                const datasetLabel = top3Countrydata.datasets[context.datasetIndex].label;
                const value = context.parsed.y;
      
                return `${datasetLabel}: ${value}`;
              },
            },
          },
        },
      };
      const top3Statesdata = {
        labels,
        datasets: [
          
          {
            type: 'bar' ,
          
            label:[`${top3StatesM6Names[0]}`,`${top3StatesM5Names[0]}`,`${top3StatesM4Names[0]}`,`${top3StatesM3Names[0]}`,`${top3StatesM2Names[0]}`,`${top3StatesM1Names[0]}`,`${top3StatesMNames[0]}`],
            backgroundColor: getRandomColor(),
            
            data:[`${top3StatesM6Values[0]}`,`${top3StatesM5Values[0]}`,`${top3StatesM4Values[0]}`,`${top3StatesM3Values[0]}`,`${top3StatesM2Values[0]}`,`${top3StatesM1Values[0]}`,`${top3StatesMValues[0]}`],
            borderColor: 'white',
            borderWidth: 2,
          },
          {
            type: 'bar' ,
            label:[`${top3StatesM6Names[1]}`,`${top3StatesM5Names[1]}`,`${top3StatesM4Names[1]}`,`${top3StatesM3Names[1]}`,`${top3StatesM2Names[1]}`,`${top3StatesM1Names[1]}`,`${top3StatesMNames[1]}`],
            backgroundColor: getRandomColor(),
            
            data:[`${top3StatesM6Values[1]}`,`${top3StatesM5Values[1]}`,`${top3StatesM4Values[1]}`,`${top3StatesM3Values[1]}`,`${top3StatesM2Values[1]}`,`${top3StatesM1Values[1]}`,`${top3StatesMValues[1]}`],
          },
          {
            type: 'bar' ,
            label:[`${top3StatesM6Names[2]}`,`${top3StatesM5Names[2]}`,`${top3StatesM4Names[2]}`,`${top3StatesM3Names[2]}`,`${top3StatesM2Names[2]}`,`${top3StatesM1Names[2]}`,`${top3StatesMNames[2]}`],
            backgroundColor: getRandomColor(),
            data:[`${top3StatesM6Values[2]}`,`${top3StatesM5Values[2]}`,`${top3StatesM4Values[2]}`,`${top3StatesM3Values[2]}`,`${top3StatesM2Values[2]}`,`${top3StatesM1Values[2]}`,`${top3StatesMValues[2]}`],
            
          },
        ],
      };

      const chartoptions = {
        scales: {
          y: {
            beginAtZero: true,
          },
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          tooltip: {
            enabled: true,
          },
          datalabels: {
            display: false, 
          },
        },
      };
      return (

        <div className="flora-view  edit-veiw-order ">
        <h5 class="bottom-gap bold-text-color">Orders</h5>
      
            <div className=" view-txt-list">
        <Chart
          ref={chartRef}
          type='bar'
          onClick={onClick}
          options={options}
          data={data}
        />

{/* <h6 class="bottom-gap bold-text-color">Top 3 Countries</h6> 
        <Chart type='bar' options={top3Countryoptions} data={top3Countrydata} />

        <h6 class="bottom-gap bold-text-color">Top 3 States</h6> 
        <Chart type='bar' options={chartoptions} data={top3Statesdata} /> */}

          </div>
                   
                   
                   
                  
                 
                
               </div>
      );

       
           
  
  
} 