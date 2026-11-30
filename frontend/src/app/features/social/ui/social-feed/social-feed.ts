import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  CreateSocialPostPayload,
  SocialFeedTab,
  SocialPost,
} from '../../data-access/social.model';
import { PostCard } from '../post-card/post-card';
import { PostComposer } from '../post-composer/post-composer';

interface TabOption {
  id: SocialFeedTab;
  label: string;
  hasIndicator?: boolean;
}

@Component({
  selector: 'app-social-feed',
  imports: [PostComposer, PostCard],
  templateUrl: './social-feed.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class SocialFeed {
  readonly posts = input.required<SocialPost[]>();
  readonly activeTab = input.required<SocialFeedTab>();

  readonly tabChange = output<SocialFeedTab>();
  readonly publish = output<CreateSocialPostPayload>();
  readonly toggleLike = output<string>();
  readonly toggleBookmark = output<string>();
  readonly votePoll = output<{ postId: string; optionId: string }>();

  readonly tabs: readonly TabOption[] = [
    { id: 'for-you', label: 'Para ti' },
    { id: 'following', label: 'Siguiendo' },
    { id: 'alerts', label: 'Alertas Locales', hasIndicator: true },
  ];
}
