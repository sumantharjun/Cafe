import React from 'react'

export const Address = ({address}) => {
  
  
    return ( 
        <address>
        {address?.address_type && `Address Type : ${address?.address_type}`}<br/>
        {address?.name  && address?.name }<br/>  {address?.houseNo && `House No : ${address?.houseNo}`}<br/>
        {address?.street && address?.street}<br/>
        {address?.locality && `Landmark : ${address?.locality}`}<br/>
         {address?.city && address?.city}<br/>{address?.pincode && address?.pincode}<br/>{address?.state && address?.state}<br/>{address?.country ? address?.country: 'India'}<br/>
        {address?.telephone && address?.telephone}<br/>
        </address>
)
}
