import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-9xl text-primary/20">404</p>
      <h1 className="-mt-6 text-3xl font-extrabold">You've wandered off the map</h1>
      <p className="mt-2 text-base-content/70">This page doesn't exist — but plenty of great destinations do.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn btn-primary">Go home</Link>
        <Link to="/packages" className="btn btn-ghost">Browse packages</Link>
      </div>
    </div>
  );
}
