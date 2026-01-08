import { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
};
export default function LeftSection({ title, children }: Props) {
  return (
    <section className="w-full min-h-full h-full bg-gray-50 p-8 md:p-12 lg:p-16 shadow-md">
      <div className="w-full h-full flex flex-col items-center justify-center gap-5">
        <span className="text-2xl font-semibold text-gray-600">LOGO</span>

        <h1 className="lg:text-5xl md:text-4xl sm:text-3xl text-2xl font-bold tracking-tighter text-slate-800 ">
          {title}
        </h1>

        <div className="mt-5 relative w-full max-w-lg">{children}</div>
      </div>
    </section>
  );
}
