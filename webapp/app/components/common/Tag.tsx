import type { ConversationTag } from "../../lib/types";

interface TagProps {
  tag: ConversationTag;
}

const tagStyles: Record<ConversationTag, string> = {
  bot: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/20",
  flagged: "bg-amber-500/10 text-amber-300 ring-amber-400/20",
  human: "bg-violet-500/10 text-violet-300 ring-violet-400/20",
};

const tagLabels: Record<ConversationTag, string> = {
  bot: "bot",
  flagged: "flagged",
  human: "human",
};

export function Tag({ tag }: TagProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tagStyles[tag]}`}
    >
      {tagLabels[tag]}
    </span>
  );
}
