export type SocialFeedTab = 'for-you' | 'following' | 'alerts';

export interface SocialAlertAttachment {
  title: string;
  subtitle: string;
  badge: string;
  actionRoute: string;
}

export interface SocialCampaignBanner {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface SocialPollOption {
  id: string;
  label: string;
  votes: number;
}

export interface SocialPoll {
  question: string;
  remainingText: string;
  selectedOptionId?: string;
  options: SocialPollOption[];
}

export interface SocialPost {
  id: string;
  authorName: string;
  handle: string;
  timestamp: string;
  verified: boolean;
  avatarInitials?: string;
  avatarIcon?: string;
  avatarClass?: string;
  badge?: string;
  badgeClass?: string;
  criticalBorder?: boolean;
  category: string;
  isFollowingAuthor: boolean;
  isCriticalAlert: boolean;
  content: string;
  commentsCount: number;
  repostsCount: number;
  likesCount: number;
  viewsLabel: string;
  liked: boolean;
  bookmarked: boolean;
  alertAttachment?: SocialAlertAttachment;
  poll?: SocialPoll;
  campaignBanner?: SocialCampaignBanner;
}

export interface CreateSocialPostPayload {
  content: string;
  category: string;
  isCritical: boolean;
}

export interface SocialTrendItem {
  tag: string;
  category: string;
  statusBadge?: string;
  volumeLabel: string;
}

export interface SocialAuthorityItem {
  id: string;
  initials: string;
  name: string;
  handle: string;
  verified: boolean;
  following: boolean;
}
