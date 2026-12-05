import {
  AppWindow, Cable, Clock, Cpu, Database, FileText, Headset, Layers, Megaphone,
  MessageSquare, MonitorSmartphone, Network, Printer, Users, Wrench, type LucideIcon,
} from "lucide-react";

export const SKILL_ICONS: Record<string, LucideIcon> = {
  cpu: Cpu, "app-window": AppWindow, wrench: Wrench, network: Network, cable: Cable,
  printer: Printer, "file-text": FileText, "monitor-smartphone": MonitorSmartphone,
  headset: Headset, "message-square": MessageSquare, clock: Clock, users: Users,
  database: Database, layers: Layers, megaphone: Megaphone,
};

export function SkillIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SKILL_ICONS[name] ?? Cpu;
  return <Icon className={className} />;
}
