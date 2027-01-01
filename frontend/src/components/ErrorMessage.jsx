export default function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="border border-blood-500 bg-blood-950 px-3 py-2 text-base text-bone-100">
      {error.message}
    </p>
  );
}
