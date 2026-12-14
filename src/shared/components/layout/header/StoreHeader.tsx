import Image from "next/image";
import Link from "next/link";
import { storeName } from "@/src/shared/brand";
import MobileNavMenu from "../../ui/MobileNavMenu";
import { Actions } from "./Actions";
import { SearchBar } from "./SearchBar";
import { Navbar } from "./Navbar";

export default function StoreHeader({ user }: Parameters<typeof Actions>[0]) {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-y-1 px-4 py-3 sm:px-6 lg:min-h-20 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-10">
        <Link
          href="/"
          aria-label={`${storeName}, inicio`}
          className="inline-flex min-h-11 items-center justify-self-start focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Image
            src="/images/logo.png"
            alt=""
            width={144}
            height={96}
            sizes="(min-width: 1024px) 144px, 120px"
            loading="eager"
            className="h-auto w-30 lg:w-36"
          />
        </Link>
        <MobileNavMenu label="Menú de la tienda">
          <Navbar dropdown />
        </MobileNavMenu>
        <div className="col-span-full grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 lg:col-span-1 lg:grid-cols-[minmax(0,1fr)_clamp(12rem,22vw,18rem)_auto] lg:gap-x-6">
          <div className="hidden lg:block">
            <Navbar />
          </div>
          <SearchBar />
          <div className="justify-self-end md:border-l md:border-neutral-200 md:pl-4">
            <Actions user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
