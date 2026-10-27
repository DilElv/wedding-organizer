export const invitationThemes = {
  EMERALD: { name: "Emerald Garden", hero: "from-emerald-950 via-emerald-800 to-teal-700", page: "bg-emerald-25", accent: "text-emerald-600", soft: "bg-emerald-25" },
  ROMANTIC: { name: "Romantic Rose", hero: "from-rose-950 via-rose-700 to-pink-500", page: "bg-rose-50", accent: "text-rose-600", soft: "bg-rose-50" },
  MIDNIGHT: { name: "Midnight Gold", hero: "from-slate-950 via-indigo-950 to-slate-800", page: "bg-slate-100", accent: "text-amber-600", soft: "bg-amber-50" },
  MINANG: { name: "Minang Marawa", hero: "from-red-950 via-red-800 to-amber-700", page: "bg-amber-50", accent: "text-red-700", soft: "bg-amber-50" },
} as const;
export type InvitationTemplateKey = keyof typeof invitationThemes;
