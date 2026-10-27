export type TemplateKey = "MINANG" | "BOTANICAL" | "NOIR";

export type InvitationTheme = {
  key: TemplateKey;
  name: string;
  page: string;
  ink: string;
  muted: string;
  accent: string;
  accentSoft: string;
  panel: string;
  panelBorder: string;
  deep: string;
  onDeep: string;
  onDeepMuted: string;
  button: string;
  buttonGhost: string;
  serif: string;
  script: string;
};

export const themes: Record<TemplateKey, InvitationTheme> = {
  MINANG: {
    key: "MINANG",
    name: "Minang Marawa",
    page: "bg-[#fdf6e7] text-[#2c1611]",
    ink: "text-[#3b0d0e]",
    muted: "text-[#7c5b4a]",
    accent: "text-[#a8781c]",
    accentSoft: "bg-[#f3e2bc]",
    panel: "bg-[#fffaf0]",
    panelBorder: "border-[#d9b56a]/60",
    deep: "bg-[#4a0a0c]",
    onDeep: "text-[#fdf1d6]",
    onDeepMuted: "text-[#e3c48f]",
    button: "bg-[#4a0a0c] text-[#f7e3b8] hover:bg-[#630d10]",
    buttonGhost: "border border-[#c9a24a] text-[#5c1013] hover:bg-[#f6e7c8]",
    serif: "font-display",
    script: "font-script",
  },
  BOTANICAL: {
    key: "BOTANICAL",
    name: "Botanical Ivory",
    page: "bg-[#faf9f4] text-[#26302a]",
    ink: "text-[#233029]",
    muted: "text-[#6a7468]",
    accent: "text-[#8a7448]",
    accentSoft: "bg-[#ecefe6]",
    panel: "bg-white",
    panelBorder: "border-[#d7ddcb]",
    deep: "bg-[#2f4036]",
    onDeep: "text-[#f5f2e9]",
    onDeepMuted: "text-[#cfd6c6]",
    button: "bg-[#3d5245] text-[#f7f5ec] hover:bg-[#2f4036]",
    buttonGhost: "border border-[#95a58f] text-[#33463a] hover:bg-[#eef1e8]",
    serif: "font-display",
    script: "font-script",
  },
  NOIR: {
    key: "NOIR",
    name: "Modern Noir",
    page: "bg-[#0c0c0c] text-[#efeae0]",
    ink: "text-[#f6f1e6]",
    muted: "text-[#a5a099]",
    accent: "text-[#c9a86a]",
    accentSoft: "bg-[#1c1a16]",
    panel: "bg-[#141414]",
    panelBorder: "border-[#3a352b]",
    deep: "bg-[#080808]",
    onDeep: "text-[#f7f2e7]",
    onDeepMuted: "text-[#b7ad9a]",
    button: "bg-[#c9a86a] text-[#141008] hover:bg-[#dcbd80]",
    buttonGhost: "border border-[#6c6047] text-[#e6dcc7] hover:bg-[#1a1712]",
    serif: "font-display",
    script: "font-display italic",
  },
};

export const templateKeys: TemplateKey[] = ["MINANG", "BOTANICAL", "NOIR"];
export const templateLabels: Record<TemplateKey, string> = {
  MINANG: "Minang Marawa",
  BOTANICAL: "Botanical Ivory",
  NOIR: "Modern Noir",
};
