/** Says what failed to load and lets the admin ask for it again. */
export const LoadError = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
  >
    {message}
    <button
      type="button"
      onClick={onRetry}
      className="cursor-pointer font-semibold hover:underline"
    >
      Try again
    </button>
  </div>
);
