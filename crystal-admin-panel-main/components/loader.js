
import React, { useEffect } from "react"
import ReactLoading from "react-loading";

export default function Loader() {
    return (
      <div className="main_loader">
        <ReactLoading type='bubbles' color="#D5683F" height={'100%'} width={'100%'} />   
      </div>
    )
  }
  