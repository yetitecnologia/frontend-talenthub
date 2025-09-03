import * as React from "react";

export const IconChatGPT = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    width={props.width || 20}
    height={props.height || 20}
    {...props}
  >
    <circle cx="12" cy="12" r="12" fill="none" />
    <g stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.5c-2.5 0-4.5 2-4.5 4.5v.5c-1.7.3-3 1.8-3 3.5 0 1.1.5 2.1 1.3 2.8-.2.5-.3 1-.3 1.5 0 2.5 2 4.5 4.5 4.5.5 0 1-.1 1.5-.3.7.8 1.7 1.3 2.8 1.3 1.7 0 3.2-1.3 3.5-3 .2-.1.3-.2.5-.3.8-.7 1.3-1.7 1.3-2.8 0-1.7-1.3-3.2-3-3.5v-.5c0-2.5-2-4.5-4.5-4.5z" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
      <path d="M9.5 9.5l5 5" />
      <path d="M14.5 9.5l-5 5" />
    </g>
  </svg>
);
