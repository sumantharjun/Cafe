import React from 'react'

export const Address = ({address}) => {
  
  
    return ( 
        <address >
            
    {address?.address_type &&  address?.address_type}<br/>
    {address?.name  && address?.name +", "}<br/>
    {address?.houseNo && address?.houseNo+', '}{address?.street && address?.street+", "}{address?.locality && `Landmark : ${address?.locality}, `}{address?.city && address?.city+", "}{address?.pincode && address?.pincode+", "}{address?.state && address?.state+", "}{address?.country ? address?.country: 'India'}<br/>
    {address?.telephone && address?.telephone}
    </address> 
)
}