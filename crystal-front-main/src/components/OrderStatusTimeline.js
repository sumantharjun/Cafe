import React from 'react';
import moment from 'moment-timezone';

export default function OrderStatusTimeline({ orderStatus, deliveryDate, orderedDate }) {
  // Define all possible statuses with their details
  const statusSteps = [
    {
      key: 'confirmed',
      label: 'Order Confirmed',
      icon: 'fa-check-circle',
      matches: ['Order Confirmed', 'Acknowledged', 'Forwarded', 'To be forwarded', 'Unacknowledged']
    },
    {
      key: 'preparing',
      label: 'Preparing',
      icon: 'fa-utensils',
      matches: ['Preparing', 'In Progress', 'Processing']
    },
    {
      key: 'dispatched',
      label: 'Out for Delivery',
      icon: 'fa-truck',
      matches: ['Dispatched', 'Out for Delivery', 'On the way']
    },
    {
      key: 'delivered',
      label: 'Delivered',
      icon: 'fa-box-check',
      matches: ['Delivered', 'Completed']
    }
  ];

  // Find current step index
  const getCurrentStepIndex = () => {
    for (let i = statusSteps.length - 1; i >= 0; i--) {
      if (statusSteps[i].matches.some(match =>
        orderStatus.toLowerCase().includes(match.toLowerCase())
      )) {
        return i;
      }
    }
    return 0; // Default to first step
  };

  const currentStepIndex = getCurrentStepIndex();

  // Calculate estimated time
  const getEstimatedTime = () => {
    if (!deliveryDate) return null;
    const now = moment();
    const delivery = moment(deliveryDate);
    const diffMinutes = delivery.diff(now, 'minutes');

    if (diffMinutes < 0) return 'Delivery time passed';
    if (diffMinutes < 60) return `${diffMinutes} mins`;

    const hours = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  const estimatedTime = getEstimatedTime();

  return (
    <div className="order-tracking-container">
      {/* Estimated Time Section */}
      {estimatedTime && currentStepIndex < statusSteps.length - 1 && (
        <div className="estimated-time-box">
          <div className="time-icon">
            <i className="fa-regular fa-clock"></i>
          </div>
          <div className="time-content">
            <h3>{estimatedTime}</h3>
            <p>Estimated delivery time</p>
          </div>
        </div>
      )}

      {/* Status Timeline */}
      <div className="order-status-timeline">
        {statusSteps.map((step, index) => {
          const isCompleted = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <div
              key={step.key}
              className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <div className="step-indicator">
                <div className="step-icon">
                  <i className={`fa-solid ${step.icon}`}></i>
                </div>
                {index < statusSteps.length - 1 && (
                  <div className={`step-line ${isCompleted ? 'completed' : ''}`}></div>
                )}
              </div>
              <div className="step-content">
                <h4>{step.label}</h4>
                {isCurrent && (
                  <p className="current-status">Current Status</p>
                )}
                {isCompleted && index < currentStepIndex && (
                  <p className="completed-status">
                    <i className="fa-solid fa-check"></i> Completed
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Delivery Message */}
      {currentStepIndex === statusSteps.length - 1 ? (
        <div className="delivery-complete-message">
          <i className="fa-solid fa-circle-check"></i>
          <h3>Order Delivered Successfully!</h3>
          <p>Delivered on {moment(deliveryDate).format('DD MMM YYYY, hh:mm A')}</p>
        </div>
      ) : (
        deliveryDate && (
          <div className="delivery-info-message">
            <i className="fa-solid fa-calendar"></i>
            <span>Expected delivery: {moment(deliveryDate).format('DD MMM YYYY')}</span>
          </div>
        )
      )}
    </div>
  );
}
