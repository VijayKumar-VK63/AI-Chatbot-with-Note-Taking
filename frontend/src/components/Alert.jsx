export default function Alert({ message }) {
  if (!message) {
    return null;
  }

  return (
    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
      {message}
    </p>
  );
}
