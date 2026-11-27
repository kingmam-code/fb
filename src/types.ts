export type SocialPlatform = 'instagram' | 'facebook' | 'threads' | 'linkedin' | 'twitter';

export type ToneType = 'friendly' | 'professional' | 'humorous' | 'energetic' | 'emotional' | 'sharp';

export type GoalType = 'engagement' | 'traffic' | 'awareness' | 'sales';

export interface GeneratedPost {
  id: string;
  topic: string;
  platform: SocialPlatform;
  tone: ToneType;
  goal: GoalType;
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
  imagePrompt: string;
  createdAt: number;
  scheduledDate?: string;
  isSaved?: boolean;
}

export interface HookSuggestion {
  type: string;
  hook: string;
}
