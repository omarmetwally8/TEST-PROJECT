import React from 'react';

export const ArchiveIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24" 
    strokeWidth={1.5} 
    stroke="currentColor" 
    {...props}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M12 15.75v-4.5m0 4.5-2.25-2.25M12 15.75l2.25-2.25" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5h16.5" />
  </svg>
);
