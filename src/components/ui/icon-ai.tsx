import * as React from "react";

export const IconAI = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    width={props.width || 20}
    height={props.height || 20}
    {...props}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#7c3aed" />
    <path
      d="M8 12a4 4 0 1 1 8 0M12 16v2M9 19h6"
      stroke="#fff"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text x="12" y="11.5" textAnchor="middle" fontSize="6" fill="#fff" fontFamily="sans-serif">AI</text>
  </svg>
);
