export default function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-200">
      {error.message}
    </p>
  );
}
