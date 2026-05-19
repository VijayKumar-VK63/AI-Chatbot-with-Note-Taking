function renderInline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function renderStructuredContent(content) {
  const lines = content.split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = () => {
    if (listItems.length === 0) {
      return;
    }

    const ListTag = listType === "ordered" ? "ol" : "ul";
    blocks.push(
      <ListTag
        key={`list-${blocks.length}`}
        className={`my-2 space-y-1 pl-5 ${listType === "ordered" ? "list-decimal" : "list-disc"}`}
      >
        {listItems.map((item, index) => (
          <li key={index}>{renderInline(item)}</li>
        ))}
      </ListTag>
    );
    listItems = [];
    listType = null;
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (bulletMatch || orderedMatch) {
      const nextType = orderedMatch ? "ordered" : "unordered";
      if (listType && listType !== nextType) {
        flushList();
      }
      listType = nextType;
      listItems.push((bulletMatch || orderedMatch)[1]);
      return;
    }

    flushList();
    blocks.push(
      <p key={`p-${blocks.length}`} className="my-2 first:mt-0 last:mb-0">
        {renderInline(trimmed.replace(/^#{1,3}\s+/, ""))}
      </p>
    );
  });

  flushList();
  return blocks;
}

export default function ChatMessage({ role, content }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
          isUser
            ? "bg-ink text-white"
            : "bg-slate-100 text-slate-700"
        }`}
      >
        <div className="leading-relaxed">{renderStructuredContent(content)}</div>
      </div>
    </div>
  );
}
