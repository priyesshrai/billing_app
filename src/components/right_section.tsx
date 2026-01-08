import Image from "next/image";
import React from "react";

export default function RightSection({ imageSrc }: { imageSrc: string }) {
  return (
    <section className="hidden md:flex w-full min-h-screen items-center justify-center">
      <Image
        src={imageSrc}
        alt="Login Illustration"
        width={500}
        height={500}
        className="w-112.5 h-auto"
        priority
      />
    </section>
  );
}
