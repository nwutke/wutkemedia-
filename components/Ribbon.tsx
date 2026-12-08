const items = [
  "Photography & video",
  "Web design",
  "Graphic design",
  "Built around your brand",
];

export function Ribbon() {
  return (
    <div className="ribbon">
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
