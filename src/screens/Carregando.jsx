export function Carregando() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6" role="status">
      <span className="size-16 animate-spin rounded-full border-4 border-marca-100 border-t-marca-600" />
      <p className="text-xl font-medium text-slate-600">Buscando suas faturas…</p>
    </section>
  )
}
