import React from "react";

export default function Footer() {
  return (
    <footer>
      <div className="flora-full-container">
        <div className="flora-row footer-top">
          <div className="footer-left">
            <div className="footer-logo">
              <a href="/"><img src="/img/Cheroney-removebg-preview.png" alt="Cheroney" style={{width:"150px", height:"48px"}}/></a>
            </div>
          </div>

          <div className="footer-right">
            <div className="footer-link">
              <div className="flora-row">
                <div className="flora-fourth-col">
                  <h6>About SeaCatch India</h6>
                  <ul className="flora-row">
                    <li><a href="/about-us">About Us</a></li>
                    <li><a href="/sourcing">Our Sourcing</a></li>
                    <li><a href="/sustainability">Sustainability</a></li>
                  </ul>
                </div>

                <div className="flora-fourth-col">
                  <h6>Customer Services</h6>
                  <ul className="flora-row">
                    <li><a href="/delivery-info">Delivery Information</a></li>
                  </ul>
                </div>

                <div className="flora-fourth-col">
                  <h6>Support</h6>
                  <ul className="flora-row">
                    <li><a href="/faq">FAQ</a></li>
                    <li><a href="/contact">Contact Us</a></li>
                  </ul>
                </div>

                <div className="flora-fourth-col">
                  <h6>Policies</h6>
                  <ul className="flora-row">
                    <li><a href="/refund-policy">Refund Policy</a></li>
                    <li><a href="/privacy-policy">Privacy Policy</a></li>
                    <li><a href="/terms-and-conditions">Terms & Conditions</a></li>
                  </ul>
                  <div className="footer-contact">
                    <ul className="flora-row">
                      <li>
                        <a href="https://www.facebook.com/" target="_blank">
                          <i className="fa-brands fa-facebook"></i>
                        </a>
                      </li>
                      <li>
                        <a href="https://www.instagram.com/" target="_blank">
                          <i className="fa-brands fa-instagram"></i>
                        </a>
                      </li>
                      <li>
                        <a href="https://www.linkedin.com/" target="_blank">
                          <i className="fa-brands fa-linkedin"></i>
                        </a>
                      </li>
                      <li>
                        <a href="https://twitter.com/" target="_blank">
                          <i className="fa-brands fa-x-twitter"></i>
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Optional: Add quick category links */}
            {/* 
            <div className="footer-listing">
              <div className="footer-list">
                <h6>Popular Categories</h6>
                <ul className="flora-row">
                  <li><a href="/chicken">Chicken</a></li>
                  <li><a href="/mutton">Mutton</a></li>
                  <li><a href="/fish">Fish</a></li>
                  <li><a href="/seafood">Seafood</a></li>
                  <li><a href="/prawns">Prawns</a></li>
                  <li><a href="/crabs">Crabs</a></li>
                </ul>
              </div>
            </div>
            */}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="flora-full-container">
          <div className="flora-row foot-bottom-text">
            <div className="Copyright-left">
              <p>Copyright © {new Date().getFullYear()} seacatch.com. All rights reserved.</p>
            </div>
            {/* <div className="Copyright-right">
              <p>Made with <i className="fa-solid fa-heart"></i> by Crystal Sea Tech Team</p>
            </div> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
