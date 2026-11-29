export default function LiveUpdateError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-md border border-red-500 p-3 text-sm text-red-500"
    >
      Live updates stopped: {message} Reload the page to reconnect.
    </p>
  );
}
