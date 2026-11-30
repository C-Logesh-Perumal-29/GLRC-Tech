import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-enter grid min-h-[70vh] place-items-center px-6 pt-28 text-center">
      <div>
        <p className="font-display gold-text text-5xl">Lost in orbit</p>
        <p className="mt-4 text-muted">That star is not on this map.</p>
        <Link href="/" className="btn-gold mt-6">
          Back to GLRC
        </Link>
      </div>
    </div>
  );
}
