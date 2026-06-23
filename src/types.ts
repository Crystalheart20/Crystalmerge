export interface CollatedFile {
  id: string;
  name: string;
  type: "pdf" | "docx" | "xlsx" | "image" | "text";
  size: number;
  rawFile: File;
  text: string;
  html?: string;
  imagePreviewUrl?: string;
  pdfPagesCount?: number;
  pdfSelectedRange?: string;
  xlsxSheets?: string[];
  xlsxSelectedSheet?: string;
  xlsxData?: Record<string, string[][]>;
  sectionTitle?: string;
}

export interface CoverPageOptions {
  enabled: boolean;
  title: string;
  subtitle: string;
  author: string;
  organization: string;
  date: string;
  theme: "elegant" | "minimal" | "corporate" | "tech";
  accentColor: string;
}

export interface TableOfContentsOptions {
  enabled: boolean;
  title: string;
  includePageNumbers: boolean;
  style: "classic" | "bento" | "modern";
}

export interface OutputSettings {
  pageNumbering: "none" | "bottom-right" | "bottom-center" | "header-right";
  pageNumberPrefix: string;
  fileNameInHeader: boolean;
  pageSize: "a4" | "letter";
  margins: "none" | "slim" | "standard";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
