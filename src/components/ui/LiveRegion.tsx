type Props = { message: string };

/** Polite screen-reader announcements for async results and errors. */
export function LiveRegion({ message }: Props) {
  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {message}
    </div>
  );
}
