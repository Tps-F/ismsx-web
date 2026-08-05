import Nav from "@/components/nav";
import Noise from "@/components/noise";
import SocialRow from "@/components/social-row";

export default function Home() {
  return (
    <>
      <Noise />
      <main className="relative mx-auto flex h-dvh w-column flex-col py-[46px]">
        <div className="flex justify-end">
          <Nav />
        </div>
        <img
          src="/img/blob/comp-2.webp"
          alt=""
          aria-hidden
          width={1080}
          height={1080}
          className="pointer-events-none absolute top-[220px] -right-[48px] w-[270px]"
        />
        <img
          src="/img/logo_red.gif"
          alt="ismsx"
          width={1920}
          height={1080}
          className="absolute top-1/2 left-0 w-full -translate-y-1/2"
        />
        <footer className="mt-auto text-center text-body text-contact">
          <SocialRow />
          <p className="mt-[45px]">©Isshin</p>
        </footer>
      </main>
    </>
  );
}
