import Image from "next/image";
import type { CSSProperties } from "react";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
};

export default function ResponsivePhoto({ src, alt, sizes, className, style, eager }: Props) {
  // The optimizer uses a public cache. Database uploads must go directly
  // through their publication check on each request.
  if (src.startsWith("/projektet/") && !src.startsWith("/projektet/../")) {
    return <Image src={src} alt={alt} width={960} height={720} sizes={sizes}
      className={className} style={style} loading={eager ? "eager" : "lazy"} />;
  }
  return <img src={src} alt={alt} className={className} style={style}
    loading={eager ? "eager" : "lazy"} decoding="async" />;
}
