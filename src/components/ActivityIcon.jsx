import React from 'react';
import {
  Baby,
  Milk,
  Droplets,
  Moon,
  Sparkles,
  Utensils,
  Bath,
  Pill,
  Thermometer,
  StickyNote,
} from 'lucide-react';

export default function ActivityIcon({ type, size = 20, className = '' }) {
  const props = { size, className };
  switch (type) {
    case 'breastfeed':
      return <Baby {...props} />;
    case 'bottle':
      return <Milk {...props} />;
    case 'pump':
      return <Droplets {...props} />;
    case 'sleep':
      return <Moon {...props} />;
    case 'diaper':
      return <Sparkles {...props} />;
    case 'solid':
      return <Utensils {...props} />;
    case 'bath':
      return <Bath {...props} />;
    case 'medicine':
      return <Pill {...props} />;
    case 'temperature':
      return <Thermometer {...props} />;
    case 'note':
    default:
      return <StickyNote {...props} />;
  }
}

