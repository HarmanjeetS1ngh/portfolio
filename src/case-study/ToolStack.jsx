export default function ToolStack({ tools, branded = false }) {
  return (
    <div className="mt-1 flex items-center">
      {tools.map((t, i) => (
        <div
          key={t.title}
          title={t.title}
          data-brand={branded ? t.title : undefined}
          style={{ zIndex: tools.length - i }}
          className="case-tool relative -mr-3 flex size-11 items-center justify-center overflow-hidden rounded-xl border-2 border-main bg-white"
        >
          <img src={t.src} alt={`${t.title} logo`} className="bp-art size-6 object-contain" />
        </div>
      ))}
    </div>
  );
}

