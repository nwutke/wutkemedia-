import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  /** Preload the mark in the header. The footer copy can stay lazy. */
  priority?: boolean;
};

export function Logo({ priority = false }: LogoProps) {
  return (
    <>
      <Image
        className="brandmark"
        src="/wm-logo.png"
        alt=""
        width={1037}
        height={429}
        priority={priority}
        unoptimized
      />
      <span>WUTKE MEDIA</span>
    </>
  );
}

export function BrandLink({ priority = false }: LogoProps) {
  return (
    <Link className="brand" href="/" aria-label="Wutke Media home">
      <Logo priority={priority} />
    </Link>
  );
}
