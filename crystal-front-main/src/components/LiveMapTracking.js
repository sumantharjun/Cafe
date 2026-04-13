import React, { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import axiosInstance from '@/axiosConfig';
import 'leaflet/dist/leaflet.css';

// Dynamically import map components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);

export default function LiveMapTracking({ orderId }) {
  const [driverLocation, setDriverLocation] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const [driverInfo, setDriverInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [driverIcon, setDriverIcon] = useState(null);
  const [destinationIcon, setDestinationIcon] = useState(null);
  const mapRef = useRef(null);

  // Initialize custom icons
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const L = require('leaflet');

      // Fix for default marker icons in Next.js
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });

      // Custom driver icon (delivery truck)
      const driverIconObj = new L.Icon({
        iconUrl: 'data:image/svg+xml;base64,' + btoa(`
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="11" fill="#4CAF50" stroke="white" stroke-width="2"/>
            <path d="M7 17h1.09c.18-1.16 1.2-2 2.41-2s2.23.84 2.41 2h2.09c.18-1.16 1.2-2 2.41-2s2.23.84 2.41 2H21v-5h-4v-4H7v9zm10.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm-7 0c-.83 0-1.5-.67-1.5-1.5S9.67 16 10.5 16s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" fill="white"/>
          </svg>
        `),
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -20]
      });

      // Custom destination icon (home/pin)
      const destinationIconObj = new L.Icon({
        iconUrl: 'data:image/svg+xml;base64,' + btoa(`
          <svg xmlns="http://www.w3.org/2000/svg" width="35" height="35" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#FF5722" stroke="white" stroke-width="1"/>
          </svg>
        `),
        iconSize: [35, 35],
        iconAnchor: [17.5, 35],
        popupAnchor: [0, -35]
      });

      setDriverIcon(driverIconObj);
      setDestinationIcon(destinationIconObj);
    }
  }, []);

  // Fetch driver location
  const fetchDriverLocation = async () => {
    try {
      const response = await axiosInstance.get(`/driver/location/${orderId}`);

      if (response.data.code === 1) {
        const data = response.data.data;

        // Set driver location
        if (data.driver.currentLocation &&
            data.driver.currentLocation.latitude &&
            data.driver.currentLocation.longitude) {
          setDriverLocation({
            lat: data.driver.currentLocation.latitude,
            lng: data.driver.currentLocation.longitude,
            lastUpdated: data.driver.currentLocation.lastUpdated
          });
        }

        // Set delivery address location
        if (data.deliveryAddress &&
            data.deliveryAddress.latitude &&
            data.deliveryAddress.longitude) {
          setDeliveryAddress({
            lat: data.deliveryAddress.latitude,
            lng: data.deliveryAddress.longitude,
            address: `${data.deliveryAddress.street}, ${data.deliveryAddress.city}`
          });
        }

        // Set driver info
        setDriverInfo({
          name: data.driver.name,
          mobile: data.driver.mobile
        });

        setLoading(false);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching driver location:', err);
      setError(err.response?.data?.message || 'Unable to fetch driver location');
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (orderId) {
      fetchDriverLocation();
    }
  }, [orderId]);

  // Poll for updates every 15 seconds
  useEffect(() => {
    if (orderId && !loading) {
      const interval = setInterval(() => {
        fetchDriverLocation();
      }, 15000); // Update every 15 seconds

      return () => clearInterval(interval);
    }
  }, [orderId, loading]);

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance.toFixed(2);
  };

  if (loading) {
    return (
      <div className="map-loading">
        <i className="fa-solid fa-spinner fa-spin"></i>
        <p>Loading map...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="map-error">
        <i className="fa-solid fa-exclamation-triangle"></i>
        <p>{error}</p>
      </div>
    );
  }

  if (!driverLocation || !deliveryAddress) {
    return (
      <div className="map-no-data">
        <i className="fa-solid fa-map-marked-alt"></i>
        <p>No location data available</p>
        <small>Driver location will appear when delivery starts</small>
      </div>
    );
  }

  // Calculate center point and zoom
  const centerLat = (driverLocation.lat + deliveryAddress.lat) / 2;
  const centerLng = (driverLocation.lng + deliveryAddress.lng) / 2;
  const distance = calculateDistance(
    driverLocation.lat,
    driverLocation.lng,
    deliveryAddress.lat,
    deliveryAddress.lng
  );

  return (
    <div className="live-map-container">
      {/* Driver Info Card */}
      {driverInfo && (
        <div className="driver-info-card">
          <div className="driver-avatar">
            <i className="fa-solid fa-user-circle"></i>
          </div>
          <div className="driver-details">
            <h4>{driverInfo.name}</h4>
            <p>Your Delivery Partner</p>
            <a href={`tel:${driverInfo.mobile}`} className="call-driver-btn">
              <i className="fa-solid fa-phone"></i> Call Driver
            </a>
          </div>
          <div className="distance-info">
            <span className="distance-value">{distance} km</span>
            <span className="distance-label">away</span>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="map-wrapper">
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={13}
          style={{ height: '400px', width: '100%', borderRadius: '12px' }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Driver Marker */}
          {driverIcon && (
            <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon}>
              <Popup>
                <strong>Your Driver</strong><br />
                {driverInfo?.name}<br />
                Last updated: {new Date(driverLocation.lastUpdated).toLocaleTimeString()}
              </Popup>
            </Marker>
          )}

          {/* Delivery Address Marker */}
          {destinationIcon && (
            <Marker position={[deliveryAddress.lat, deliveryAddress.lng]} icon={destinationIcon}>
              <Popup>
                <strong>Delivery Location</strong><br />
                {deliveryAddress.address}
              </Popup>
            </Marker>
          )}

          {/* Route Line */}
          <Polyline
            positions={[
              [driverLocation.lat, driverLocation.lng],
              [deliveryAddress.lat, deliveryAddress.lng]
            ]}
            color="#4CAF50"
            weight={3}
            opacity={0.7}
            dashArray="10, 10"
          />
        </MapContainer>
      </div>

      {/* Live Update Indicator */}
      <div className="live-indicator">
        <span className="pulse-dot"></span>
        <span>Live Tracking</span>
      </div>
    </div>
  );
}
