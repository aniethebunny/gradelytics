import { Info } from 'lucide-react';

export default function DemoModeBadge() {
  return (
    <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 mb-4 animate-fade-in">
      <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-amber-800">
        <span className="font-semibold">Demo data</span> — connect your Fireworks AI key in Settings for live results.
      </p>
    </div>
  );
}
