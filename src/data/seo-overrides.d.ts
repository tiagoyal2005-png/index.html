export type SeoOverride = {
  title: string;
  description: string;
};

export const seoOverrides: Readonly<Record<string, SeoOverride>>;