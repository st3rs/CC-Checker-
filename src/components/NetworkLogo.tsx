import React from 'react';
import { CardNetworkName } from '../utils/cardValidator';

interface NetworkLogoProps {
  network: CardNetworkName | string | null;
}

export const NetworkLogo: React.FC<NetworkLogoProps> = ({ network }) => {
  switch (network) {
    case 'Visa':
      return (
        <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="shrink-0">
          <rect width="26" height="16" rx="2" fill="#17202B" stroke="#1E2733" />
          <path d="M5.5 4.5L8.2 11.5H10.1L12.8 4.5H10.9L9.2 9.4L7.4 4.5H5.5Z" fill="#4C8DFF" />
          <path d="M13.6 4.5H15.4V11.5H13.6V4.5Z" fill="#4C8DFF" />
          <path
            d="M16.6 10.9C17.2 11.3 18 11.6 18.9 11.6C20.4 11.6 21.4 10.8 21.4 9.5C21.4 8.4 20.6 7.8 19.3 7.4C18.5 7.1 18.1 6.9 18.1 6.4C18.1 6 18.5 5.7 19.2 5.7C19.8 5.7 20.4 5.9 20.8 6.1L21.2 4.8C20.7 4.6 20 4.4 19.2 4.4C17.7 4.4 16.5 5.2 16.5 6.5C16.5 7.6 17.4 8.2 18.7 8.6C19.5 8.9 19.8 9.1 19.8 9.6C19.8 10.1 19.4 10.4 18.6 10.4C17.9 10.4 17.2 10.1 16.7 9.8L16.6 10.9Z"
            fill="#4C8DFF"
          />
        </svg>
      );
    case 'Mastercard':
      return (
        <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="shrink-0">
          <rect width="26" height="16" rx="2" fill="#17202B" stroke="#1E2733" />
          <circle cx="10.5" cy="8" r="4.5" fill="#FF5C5C" />
          <circle cx="15.5" cy="8" r="4.5" fill="#F5A524" fillOpacity="0.85" />
        </svg>
      );
    case 'American Express':
      return (
        <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="shrink-0">
          <rect width="26" height="16" rx="2" fill="#4C8DFF" />
          <path
            d="M4.5 11L6.3 5H8L9.8 11H8.4L8.1 9.8H6.2L5.9 11H4.5ZM6.5 8.6H7.8L7.15 6.3L6.5 8.6ZM10.8 11V5H12.5L13.7 8.6L14.9 5H16.6V11H15.3V6.9L14.1 10.4H13.3L12.1 6.9V11H10.8ZM17.8 11V5H21.6V6.2H19.1V7.4H21.4V8.5H19.1V9.8H21.7V11H17.8Z"
            fill="#0B0F14"
          />
        </svg>
      );
    case 'JCB':
      return (
        <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="shrink-0">
          <rect width="26" height="16" rx="2" fill="#17202B" stroke="#1E2733" />
          <rect x="4" y="3" width="5" height="10" rx="1" fill="#4C8DFF" />
          <rect x="10.5" y="3" width="5" height="10" rx="1" fill="#FF5C5C" />
          <rect x="17" y="3" width="5" height="10" rx="1" fill="#35D07F" />
        </svg>
      );
    case 'UnionPay':
      return (
        <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="shrink-0">
          <rect width="26" height="16" rx="2" fill="#17202B" stroke="#1E2733" />
          <path d="M4 13L6.5 3H10.5L8 13H4Z" fill="#FF5C5C" />
          <path d="M9.5 13L12 3H16L13.5 13H9.5Z" fill="#4C8DFF" />
          <path d="M15 13L17.5 3H21.5L19 13H15Z" fill="#35D07F" />
        </svg>
      );
    case 'Discover':
      return (
        <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="shrink-0">
          <rect width="26" height="16" rx="2" fill="#17202B" stroke="#1E2733" />
          <circle cx="13" cy="8" r="4.2" fill="#F5A524" />
          <path d="M13 12.2C17.5 12.2 21.5 10.5 24 8V14H2V12.2H13Z" fill="#F5A524" fillOpacity="0.28" />
        </svg>
      );
    default:
      return null;
  }
};
