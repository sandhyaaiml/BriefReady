export default function Highlight({ text, match }) {
  if (!match) return <>{text}</>;
  const i = text.toLowerCase().indexOf(match.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + match.length)}</mark>
      {text.slice(i + match.length)}
    </>
  );
}
