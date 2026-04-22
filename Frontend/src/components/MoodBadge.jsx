import React from 'react';
import { cn } from '../utils/cn';

export default function MoodBadge({ mood, className }) {
  let label = 'Neutral';
  let colorClass = 'bg-text-muted/10 text-text-muted border-text-muted/20';

  switch (mood) {
    case 5:
      label = 'Excellent';
      colorClass = 'bg-success/10 text-success border-success/20';
      break;
    case 4:
      label = 'Good';
      colorClass = 'bg-info/10 text-info border-info/20';
      break;
    case 3:
      label = 'Neutral';
      colorClass = 'bg-text-muted/10 text-text-muted border-text-muted/20';
      break;
    case 2:
      label = 'Tired';
      colorClass = 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      break;
    case 1:
      label = 'Burnout';
      colorClass = 'bg-danger/10 text-danger border-danger/20';
      break;
    default:
      break;
  }

  return (
    <span className={cn("text-xs px-2.5 py-1 rounded-full font-medium border uppercase tracking-wider", colorClass, className)}>
      {label}
    </span>
  );
}
