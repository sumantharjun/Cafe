import { useRouter } from 'next/router'
import React from 'react'
import cookie from 'js-cookie';

function PageNotFound() {
  const router = useRouter()
  return (
    <div>
      <div className='flora-full-container'>
        <div className='page-error-404'>
          <h1>Whoops, our bad...</h1>
          <h6>The page you requested was not found, and we have a fine guess why.</h6>
          <p>If you typed the URL directly, please make sure the spelling is correct.</p>
          <p>If you clicked on a link to get here, the link is outdated.</p>
          <h6>What can you do?</h6>
          <p>Have no fear, help is near! There are many ways you can get back on track with Our Store.</p>
          <p><a onClick={(e)=>{
            e.preventDefault()
            router.back()
          }} href="#">Go Back</a> to the previous page.</p>
          <p>Use the search bar at the top of the page to search for your products.</p>
          <p>Follow these links to get you back on track!</p>
          <p className='error-bottom'><a href="/" className='flora-blank-button'>Store Home</a>
          {cookie.get('userToken') && <a href="/account" className='flora-blank-button'>My Account</a>}</p>
        </div>
      </div>
    </div>
  )
}

export default PageNotFound
