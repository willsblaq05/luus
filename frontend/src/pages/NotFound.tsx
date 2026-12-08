import { Link } from "react-router-dom";
import Meta from "../components/Meta";

export default function NotFound() {
  return (
    <>
      <Meta title="Page Not Found — Luus Interiors" />
      <section className="flex min-h-[70svh] items-center justify-center bg-espresso px-6 pt-24 text-center">
        <div>
          <p className="eyebrow text-bronze-light">404</p>
          <h1 className="mt-5 text-4xl tracking-tight text-ivory md:text-6xl">
            This room doesn't exist
          </h1>
          <p className="mx-auto mt-5 max-w-md text-ivory/70">
            The page you're looking for has been moved or never existed.
          </p>
          <Link to="/" className="btn-light mt-9">
            Back to Home
          </Link>
        </div>
      </section>
    </>
  );
}
