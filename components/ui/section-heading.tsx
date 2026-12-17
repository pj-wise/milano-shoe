export function SectionHeading({
  eyebrow,
  title,
  id,
  as: Tag = "h2",
  tone = "light",
  className,
}: {
  eyebrow?: string;
  title: string;
  id?: string;
  as?: "h1" | "h2";
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={className}>
      {eyebrow ? <p className={`t-eyebrow mb-4 ${tone === "dark" ? "text-brass" : "text-saddle"}`}>{eyebrow}</p> : null}
      <Tag id={id} className={Tag === "h1" ? "t-hero" : "t-h2"}>
        {title}
      </Tag>
    </div>
  );
}
