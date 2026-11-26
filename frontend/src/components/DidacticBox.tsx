import React from 'react';
import { Lightbulb, ArrowUpRight } from 'lucide-react';

interface DidacticBoxProps {
  title: string;
  tag?: string;
  description: string;
  linkText?: string;
  onLinkClick?: () => void;
}

export const DidacticBox: React.FC<DidacticBoxProps> = ({
  title,
  tag,
  description,
  linkText,
  onLinkClick
}) => {
  return (
    <div className="mt-8 bg-[#FAF7F2] border border-[#DFD5C3] rounded-xl p-4 text-xs text-[#5C626A] flex items-start gap-3.5 shadow-2xs">
      <div className="w-6 h-6 rounded-md bg-[#FAF0EA] text-[#8C4A27] border border-[#ECD4C7] flex items-center justify-center shrink-0 mt-0.5">
        <Lightbulb className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#1E242B] text-xs">{title}</span>
          {tag && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-[#E8F2EC] text-[#1F5E4B] border border-[#C6DFD2]">
              {tag}
            </span>
          )}
        </div>
        <p className="text-[#5C626A] leading-relaxed text-[11.5px]">{description}</p>
      </div>

      {linkText && (
        <button
          onClick={onLinkClick}
          className="shrink-0 text-[#1F5E4B] hover:text-[#184B3C] font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>{linkText}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
