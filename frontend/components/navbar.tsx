"use client";

import Link from "next/link";

export function Navbar() {
  return (
    <nav className="bg-sky-800 text-white p-4 px-24 flex items-center justify-between">
      <Link href="/">
        <h1 className="text-2xl font-bold">JPT Technical Test</h1>
      </Link>
    </nav>
  );
}
