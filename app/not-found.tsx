import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="font-mono text-6xl font-bold text-accent mb-4">404</p>
        <h1 className="font-heading font-bold text-2xl text-white mb-2">
          Page Not Found
        </h1>
        <p className="text-muted text-sm mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="bg-accent hover:bg-accent/90 text-white font-heading font-medium px-6 py-2.5 rounded transition inline-block"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
