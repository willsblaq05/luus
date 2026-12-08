interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  light?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  light = false,
}: SectionHeadingProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "";

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <p className={`eyebrow ${light ? "text-bronze-light" : ""}`}>{eyebrow}</p>
      <h2
        className={`mt-4 text-3xl leading-tight tracking-tight md:text-4xl lg:text-[2.75rem] ${
          light ? "text-ivory" : "text-espresso"
        }`}
      >
        {title}
      </h2>
      {intro && (
        <p
          className={`mt-5 text-base leading-relaxed md:text-lg ${
            light ? "text-ivory/70" : "text-espresso-light"
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}
