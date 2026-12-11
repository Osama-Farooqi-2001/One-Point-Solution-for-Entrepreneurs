import React from "react";
import { Link } from "react-router-dom";

/**
 * Featured mentors and/or vendors strip — pass lists as props.
 */
export default function FeaturedNetwork({
  mentors = [],
  vendors = [],
  title,
  description,
  showLinks = true,
  className = "",
}) {
  if (!mentors.length && !vendors.length) return null;

  const both = mentors.length > 0 && vendors.length > 0;
  const heading =
    title ||
    (both
      ? "Mentors & vendors already on Upstart"
      : mentors.length
        ? "Featured mentors on Upstart"
        : "Featured vendors on Upstart");
  const sub =
    description ||
    (both
      ? "Work with verified specialists and Karachi-sourced suppliers."
      : mentors.length
        ? "Book 1-on-1 guidance with vetted industrial advisors."
        : "Source from verified wholesale hubs and workshops.");

  return (
    <section
      className={`w-full border-t border-gray-200 bg-white py-12 px-0 sm:py-14 ${className}`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
            Active network
          </p>
          <h2 className="mt-2 text-2xl font-bold text-blue-950 sm:text-3xl">{heading}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">{sub}</p>
        </div>

        <div
          className={`grid gap-8 ${both ? "lg:grid-cols-2" : "mx-auto max-w-2xl"}`}
        >
          {mentors.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-blue-950">Featured mentors</h3>
                  <p className="mt-0.5 text-xs text-slate-500">1-on-1 industrial advisory</p>
                </div>
                {showLinks ? (
                  <Link
                    to="/mentors"
                    className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View all →
                  </Link>
                ) : null}
              </div>
              <ul className="space-y-4">
                {mentors.map((m) => (
                  <li
                    key={m.id ?? m.name}
                    className="flex flex-col gap-0.5 border-b border-slate-200/80 pb-4 last:border-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-600">
                      {m.role}
                      {m.company ? (
                        <>
                          {" "}
                          · <span className="font-medium text-slate-700">{m.company}</span>
                        </>
                      ) : null}
                    </p>
                    {m.specialty ? (
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-blue-600">
                        {m.specialty}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {vendors.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-blue-950">Featured vendors</h3>
                  <p className="mt-0.5 text-xs text-slate-500">Wholesale hubs &amp; workshops</p>
                </div>
                {showLinks ? (
                  <Link
                    to="/marketplace"
                    className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View all →
                  </Link>
                ) : null}
              </div>
              <ul className="space-y-4">
                {vendors.map((v) => (
                  <li
                    key={v.id ?? v.company}
                    className="flex flex-col gap-0.5 border-b border-slate-200/80 pb-4 last:border-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-slate-900">{v.company}</p>
                    <p className="text-xs text-slate-600">
                      {v.manager ? (
                        <>
                          Contact <span className="font-medium text-slate-700">{v.manager}</span>
                          {" · "}
                        </>
                      ) : null}
                      {v.location}
                    </p>
                    {v.category ? (
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-blue-600">
                        {v.category}
                        {v.moq ? ` · MOQ ${v.moq}` : ""}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
