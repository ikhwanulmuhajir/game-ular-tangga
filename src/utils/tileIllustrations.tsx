import React from 'react';
import {
  Mountain,
  Trees,
  Waves,
  CloudRain,
  Sun,
  Compass,
  Wind,
  Globe,
  Layers,
  Flame,
  Zap,
  MapPin,
  Anchor,
  Leaf,
  Activity,
  Droplet,
  Fish,
  Bird,
  Shield,
  Sprout,
  Moon,
  Satellite,
  Ruler,
  Navigation,
  Sparkles,
  Trophy,
  Flag,
  HelpCircle,
  Sunset,
  Sunrise,
  Tent,
} from 'lucide-react';

export interface TileTheme {
  label: string;
  icon: React.ReactNode;
  category: 'litosfer' | 'atmosfer' | 'hidrosfer' | 'biosfer' | 'kartografi' | 'event';
}

// Deterministic map of minimalist icons and geographical labels for tiles 1..100
export function getTileIllustration(tileNum: number, isLadder: boolean, isSnake: boolean, isQuestion: boolean): TileTheme {
  // Finish tile
  if (tileNum === 100 || tileNum === 50) {
    return {
      label: 'Puncak',
      icon: <Trophy className="w-3 h-3 text-amber-400" />,
      category: 'event',
    };
  }

  // Start tile
  if (tileNum === 1) {
    return {
      label: 'Start',
      icon: <Flag className="w-3 h-3 text-emerald-400" />,
      category: 'event',
    };
  }

  // Question tiles
  if (isQuestion) {
    return {
      label: 'Kuis',
      icon: <HelpCircle className="w-3 h-3 text-sky-400" />,
      category: 'event',
    };
  }

  // Ladder start
  if (isLadder) {
    return {
      label: 'Tangga',
      icon: <Sunrise className="w-3 h-3 text-emerald-400" />,
      category: 'event',
    };
  }

  // Snake start
  if (isSnake) {
    return {
      label: 'Jurang',
      icon: <Zap className="w-3 h-3 text-rose-400" />,
      category: 'event',
    };
  }

  // Geographic presets by modulo pattern for high aesthetic diversity & ultra-low weight
  const presets: TileTheme[] = [
    { label: 'Gunung', icon: <Mountain className="w-3 h-3" />, category: 'litosfer' },
    { label: 'Awan', icon: <CloudRain className="w-3 h-3" />, category: 'atmosfer' },
    { label: 'Ombak', icon: <Waves className="w-3 h-3" />, category: 'hidrosfer' },
    { label: 'Rimba', icon: <Trees className="w-3 h-3" />, category: 'biosfer' },
    { label: 'Kompas', icon: <Compass className="w-3 h-3" />, category: 'kartografi' },
    { label: 'Angin', icon: <Wind className="w-3 h-3" />, category: 'atmosfer' },
    { label: 'Karst', icon: <Mountain className="w-3 h-3" />, category: 'litosfer' },
    { label: 'Danau', icon: <Droplet className="w-3 h-3" />, category: 'hidrosfer' },
    { label: 'Surya', icon: <Sun className="w-3 h-3" />, category: 'atmosfer' },
    { label: 'Flora', icon: <Leaf className="w-3 h-3" />, category: 'biosfer' },
    { label: 'Lapisan', icon: <Layers className="w-3 h-3" />, category: 'litosfer' },
    { label: 'Magma', icon: <Flame className="w-3 h-3" />, category: 'litosfer' },
    { label: 'Sesar', icon: <Activity className="w-3 h-3" />, category: 'litosfer' },
    { label: 'Bahari', icon: <Anchor className="w-3 h-3" />, category: 'hidrosfer' },
    { label: 'Fauna', icon: <Bird className="w-3 h-3" />, category: 'biosfer' },
    { label: 'Satelit', icon: <Satellite className="w-3 h-3" />, category: 'kartografi' },
    { label: 'Skala', icon: <Ruler className="w-3 h-3" />, category: 'kartografi' },
    { label: 'Savana', icon: <Sprout className="w-3 h-3" />, category: 'biosfer' },
    { label: 'Ozon', icon: <Shield className="w-3 h-3" />, category: 'atmosfer' },
    { label: 'Karang', icon: <Fish className="w-3 h-3" />, category: 'hidrosfer' },
    { label: 'Purnama', icon: <Moon className="w-3 h-3" />, category: 'hidrosfer' },
    { label: 'Ekuator', icon: <Globe className="w-3 h-3" />, category: 'kartografi' },
    { label: 'Lembah', icon: <Sunset className="w-3 h-3" />, category: 'litosfer' },
    { label: 'Pos', icon: <Tent className="w-3 h-3" />, category: 'kartografi' },
  ];

  return presets[(tileNum * 7 + 3) % presets.length];
}
