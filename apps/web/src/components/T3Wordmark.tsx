import type { SVGProps } from "react";

const PRISM_SLASH_UPPER =
  "M 472 162 C 456 322, 322 456, 162 472 C 276 482, 358 518, 404 574 L 574 404 C 518 358, 482 276, 472 162 Z";
const PRISM_SLASH_LOWER =
  "M 552 862 C 568 702, 702 568, 862 552 C 748 542, 666 506, 620 450 L 450 620 C 506 666, 542 748, 552 862 Z";

export function T3Wordmark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="140 140 744 744" xmlns="http://www.w3.org/2000/svg">
      <path d={PRISM_SLASH_UPPER} fill="currentColor" />
      <path d={PRISM_SLASH_LOWER} fill="currentColor" />
    </svg>
  );
}
