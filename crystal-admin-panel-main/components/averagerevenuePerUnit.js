import React, { useEffect, useState } from 'react'
// import 'chartjs-plugin-datalabels';
import cookie from 'js-cookie';
import { useRouter } from "next/router";
import axiosInstance from "@/axiosConfig";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Chart, Line } from 'react-chartjs-2';
import { Bar } from 'react-chartjs-2';
import { Pie } from 'react-chartjs-2';
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);


function averagerevenuePerUnit() {
   const[arpu_of_month, set_arpu_of_month]= useState('');
   const[arpu_of_month1, set_arpu_of_month1]= useState('');
   const [arpu_of_month2, set_arpu_of_month2]= useState('');
   const [arpu_of_month3, set_arpu_of_month3]= useState('');
   const[arpu_of_month4,set_arpu_of_month4]=useState('');
   const[arpu_of_month5,set_arpu_of_month5]=useState('');
   const[arpu_of_month6,set_arpu_of_month6]=useState('');
  const [vendor_payment_of_month, set_vendor_payment_of_month]= useState('')
  const [vendor_payment_of_month1, set_vendor_payment_of_month1]= useState('')
  const [vendor_payment_of_month2, set_vendor_payment_of_month2]= useState('')
  const [vendor_payment_of_month3, set_vendor_payment_of_month3]= useState('')
  const [vendor_payment_of_month4, set_vendor_payment_of_month4]= useState('')
   const [vendor_payment_of_month5, set_vendor_payment_of_month5]= useState('')
   const [vendor_payment_of_month6, set_vendor_payment_of_month6]= useState('')
   const[refund_of_month, set_refund_of_month]= useState('')
   const[refund_of_month1, set_refund_of_month1]= useState('')
   const[refund_of_month2, set_refund_of_month2]= useState('')
  const[refund_of_month3, set_refund_of_month3]= useState('')
  const[refund_of_month4, set_refund_of_month4]= useState('')
  const[refund_of_month5, set_refund_of_month5]= useState('')
  const[refund_of_month6, set_refund_of_month6]= useState('')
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


const router = useRouter();



   useEffect(()=>{
    avgRev()
},[])
useEffect(()=>{
  if(!cookie.get('adminToken')){
    router.push('/admin-login')
  }
})
const getRandomColor = () => {
  const randomColor = `rgba(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, 0.7)`;
  return randomColor;
};
    const options = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top' ,
        },
        title: {
          display: true,
          // text: 'ARPU',
        },
      },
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

   
   
    const labels = ['M-6', 'M-5', 'M-4', 'M-3', 'M-2', 'M-1', 'M'];
    
   const data = {
      labels,
      datasets: [
        {
          label: 'Average Revenue Per Unit',
        //   data: labels.map(() => faker.datatype.number({ min: -1000, max: 1000 })),
        data:[`${arpu_of_month6}`, `${arpu_of_month5}`, `${arpu_of_month4}`, `${arpu_of_month3}`, `${arpu_of_month2}`, `${arpu_of_month1}`, `${arpu_of_month}`],
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        },
        
      ],
    };

    const vendordata = {
      labels: ['M-6', 'M-5', 'M-4', 'M-3', 'M-2', 'M-1', 'M'],
      datasets: [
        {
          label: 'Vendor Payment',
          data: [`${vendor_payment_of_month6}`, `${vendor_payment_of_month5}`, `${vendor_payment_of_month4}`, `${vendor_payment_of_month3}`, `${vendor_payment_of_month2}`,`${vendor_payment_of_month1}`,`${vendor_payment_of_month}`],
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

    const Refunddata = {
      labels,
      datasets: [
        {
          label: 'Refunded Amount',
          data:[`${refund_of_month6}`, `${refund_of_month5}`,`${refund_of_month4}`,`${refund_of_month3}`,`${refund_of_month2}`,`${refund_of_month1}`, `${refund_of_month}`],
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
        },
       
      ],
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





    
    const avgRev= async ()=>{
      try{

      
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${cookie.get('adminToken')}`;
  let RevData=  await axiosInstance.get('/analytics/revenue');
  set_arpu_of_month(RevData.data.data[0].arpu_of_month +RevData.data.magento_data[0].arpu_of_month )
  set_arpu_of_month1(RevData.data.data[0].arpu_of_month1 +RevData.data.magento_data[0].arpu_of_month1 )
  set_arpu_of_month2(RevData.data.data[0].arpu_of_month2 +RevData.data.magento_data[0].arpu_of_month2 )
  set_arpu_of_month3(RevData.data.data[0].arpu_of_month3 +RevData.data.magento_data[0].arpu_of_month3 )
  set_arpu_of_month4(RevData.data.data[0].arpu_of_month4 +RevData.data.magento_data[0].arpu_of_month4 )
  set_arpu_of_month5(RevData.data.data[0].arpu_of_month5 +RevData.data.magento_data[0].arpu_of_month5 )
  set_arpu_of_month6(RevData.data.data[0].arpu_of_month6 +RevData.data.magento_data[0].arpu_of_month6 ) 
  set_vendor_payment_of_month(RevData.data.data[0].vendor_payment_of_month +RevData.data.magento_data[0].vendor_payment_of_month)
  set_vendor_payment_of_month1(RevData.data.data[0].vendor_payment_of_month1 +RevData.data.magento_data[0].vendor_payment_of_month1)
  set_vendor_payment_of_month2(RevData.data.data[0].vendor_payment_of_month2 +RevData.data.magento_data[0].vendor_payment_of_month2)
  set_vendor_payment_of_month3(RevData.data.data[0].vendor_payment_of_month3 +RevData.data.magento_data[0].vendor_payment_of_month3)
  set_vendor_payment_of_month4(RevData.data.data[0].vendor_payment_of_month4 +RevData.data.magento_data[0].vendor_payment_of_month4)
  set_vendor_payment_of_month5(RevData.data.data[0].vendor_payment_of_month5 +RevData.data.magento_data[0].vendor_payment_of_month5)
  set_vendor_payment_of_month6(RevData.data.data[0].vendor_payment_of_month6 +RevData.data.magento_data[0].vendor_payment_of_month6)
  set_refund_of_month(RevData?.data?.data[0]?.refund_of_month+ RevData?.data?.magento_data[0]?.refund_of_month)
  set_refund_of_month1(RevData?.data?.data[0]?.refund_of_month1+ RevData?.data?.magento_data[0]?.refund_of_month1)
  set_refund_of_month2(RevData?.data?.data[0]?.refund_of_month2+ RevData?.data?.magento_data[0]?.refund_of_month2)
  set_refund_of_month3(RevData?.data?.data[0]?.refund_of_month3+ RevData?.data?.magento_data[0]?.refund_of_month3)
  set_refund_of_month4(RevData?.data?.data[0]?.refund_of_month4+ RevData?.data?.magento_data[0]?.refund_of_month4)
  set_refund_of_month5(RevData?.data?.data[0]?.refund_of_month5+ RevData?.data?.magento_data[0]?.refund_of_month5)
  set_refund_of_month6(RevData?.data?.data[0]?.refund_of_month6+ RevData?.data?.magento_data[0]?.refund_of_month6)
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
}catch(err){

}
    }


    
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
   
    
    
   
    
return (

 
    
   
        <div className="flora-row-common view-txt-list average-unit-box">
          <div className="flora-third-col">
        <h6 class="bottom-gap bold-text-color">Average Revenue Per Unit</h6>
        <Line options={options} data={data} />
        </div>
        <div className="flora-third-col">
        <h6 class="bottom-gap bold-text-color">Vendor Payments</h6>
        <Pie data={vendordata} />
        </div>
        <div className="flora-third-col">
        <h6 class="bottom-gap bold-text-color">Refunded Amount</h6>
        <Bar options={options} data={Refunddata} />
        </div>
        {/* <h6 class="bottom-gap bold-text-color">Top 3 Countries</h6> 
        <Chart type='bar' options={top3Countryoptions} data={top3Countrydata} />

        <h6 class="bottom-gap bold-text-color">Top 3 States</h6> 
        <Chart type='bar' options={chartoptions} data={top3Statesdata} /> */}
      </div>
               
               
              
  );

     
    
    
}

export default averagerevenuePerUnit