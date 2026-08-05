import Nav from "@/components/nav";
import Noise from "@/components/noise";
import SocialRow from "@/components/social-row";
import { newHomeTheme } from "@/lib/home-theme";

export const dynamic = "force-dynamic";

export default function Home() {
  const red = newHomeTheme() === "red";
  return (
    <>
      {red && (
        <style>
          {":root,:root body{background-color:var(--color-contact)}"}
        </style>
      )}
      <Noise />
      <main
        className={`relative mx-auto flex h-dvh w-column flex-col py-[46px] ${
          red ? "text-cream" : "text-contact"
        }`}
      >
        <div className="flex justify-end">
          <Nav mono={red} />
        </div>
        <img
          src={red ? "/img/blob/comp-1.webp" : "/img/blob/comp-2.webp"}
          alt=""
          aria-hidden
          width={1080}
          height={1080}
          className="pointer-events-none absolute top-[220px] -right-[48px] w-[270px]"
        />
        <img
          src={red ? "/img/logo_beige.gif" : "/img/logo_red.gif"}
          alt="ismsx"
          width={1920}
          height={1080}
          className="absolute top-1/2 left-0 w-full -translate-y-1/2"
        />
        <footer className="mt-auto text-center text-body">
          <SocialRow red={red} />
          <p className="mt-[45px]">©Isshin</p>
        </footer>
      </main>
    </>
  );
}
