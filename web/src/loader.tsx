interface LoaderProps {
  message: string;
}

/** A spinning Cteic mark with a message. Screen readers hear the message through the app's live region. */
export function Loader({ message }: LoaderProps) {
  return (
    <div className="cteic-loader">
      <span className="cteic-loader-mark" aria-hidden="true">
        C
      </span>
      <span>{message}</span>
    </div>
  );
}
