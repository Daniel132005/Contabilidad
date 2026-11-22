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
    <div className="mt-8 bg-blue-50/70 border border-blue-100 rounded-xl p-4 text-xs text-slate-700 flex items-start gap-3.5 shadow-2xs">
      <div className="w-6 h-6 rounded-md bg-blue-100/80 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
        <Lightbulb className="w-3.5 h-3.5" />
      </div>

      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 text-xs">{title}</span>
          {tag && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-blue-100 text-blue-800">
              {tag}
            </span>
          )}
        </div>
        <p className="text-slate-600 leading-relaxed text-[11.5px]">{description}</p>
      </div>

      {linkText && (
        <button
          onClick={onLinkClick}
          className="shrink-0 text-blue-700 hover:text-blue-900 font-medium text-xs flex items-center gap-1 transition-colors"
        >
          <span>{linkText}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
