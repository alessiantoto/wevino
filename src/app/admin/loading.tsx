export default function AdminLoading() {
  return (
    <div className="pb-16 text-slate-900 max-w-7xl mx-auto space-y-5 sm:space-y-6 animate-pulse">
      <div className="bg-[#190D10] rounded-3xl p-5 sm:p-6 shadow-xl border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5">
          <div className="flex items-center gap-2">
            <div className="h-7 w-36 rounded-full bg-white/10" />
            <div className="h-7 w-24 rounded-full bg-white/[0.07]" />
          </div>
          <div className="h-8 w-28 rounded-xl bg-white/10" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl p-3.5 border border-white/10 bg-white/[0.04] space-y-2"
            >
              <div className="h-3 w-20 rounded bg-white/10" />
              <div className="h-6 w-24 rounded-md bg-white/15" />
            </div>
          ))}
        </div>

        <div className="h-[220px] w-full rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5"
          >
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="h-7 w-16 rounded-md bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
