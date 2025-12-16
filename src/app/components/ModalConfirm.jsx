import React from 'react';
import { X } from 'lucide-react';
import '../../styles/modal-confirm.css';

export const ModalConfirm = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel' }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button
            onClick={onClose}
            className="modal-close-btn"
          >
            <X className="icon" />
          </button>
        </div>
        
        <p className="modal-message">{message}</p>
        
        <div className="modal-actions">
          <button
            onClick={onClose}
            className="modal-btn modal-btn-cancel"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="modal-btn modal-btn-confirm"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};