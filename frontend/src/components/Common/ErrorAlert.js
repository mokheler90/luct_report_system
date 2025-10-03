import React from 'react';

const ErrorAlert = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div className="alert alert-danger alert-dismissible fade show" role="alert">
      <i className="bi bi-exclamation-triangle-fill me-2"></i>
      {message}
      {onDismiss && (
        <button 
          type="button" 
          className="btn-close" 
          onClick={onDismiss}
        ></button>
      )}
    </div>
  );
};

export const SuccessAlert = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div className="alert alert-success alert-dismissible fade show" role="alert">
      <i className="bi bi-check-circle-fill me-2"></i>
      {message}
      {onDismiss && (
        <button 
          type="button" 
          className="btn-close" 
          onClick={onDismiss}
        ></button>
      )}
    </div>
  );
};

export default ErrorAlert;