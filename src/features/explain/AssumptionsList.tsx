type Props = { assumptions: readonly string[] };

/** Always rendered, so users can see when the model assumed nothing. */
export function AssumptionsList({ assumptions }: Props) {
  return (
    <section aria-labelledby="assumptions-title" className="mt-4">
      <h3 id="assumptions-title" className="text-sm font-semibold">
        Assumptions
      </h3>
      {assumptions.length === 0 ? (
        <p className="mt-1 text-sm text-fg-muted">None.</p>
      ) : (
        <ul className="mt-1 list-disc pl-5 text-sm">
          {assumptions.map((assumption) => (
            <li key={assumption}>{assumption}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
