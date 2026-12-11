import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  CreateSocialPostPayload,
  SocialAuthorityItem,
  SocialFeedTab,
  SocialPost,
} from './data-access/social.model';
import {
  INITIAL_SOCIAL_AUTHORITIES,
  INITIAL_SOCIAL_POSTS,
  INITIAL_SOCIAL_TRENDS,
} from './data-access/social-posts.mock';
import { SocialFeed } from './ui/social-feed/social-feed';
import { TrendsAside } from './ui/trends-aside/trends-aside';

@Component({
  selector: 'app-social',
  imports: [SocialFeed, TrendsAside],
  templateUrl: './social.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './social.css',
})
export class Social {
  readonly mostrarFiltros = signal(false);
  readonly activeTab = signal<SocialFeedTab>('for-you');
  readonly searchQuery = signal('');
  readonly posts = signal<SocialPost[]>(INITIAL_SOCIAL_POSTS);
  readonly authorities = signal<SocialAuthorityItem[]>(INITIAL_SOCIAL_AUTHORITIES);
  readonly trends = INITIAL_SOCIAL_TRENDS;

  readonly activeFiltersCount = computed(() => {
    let count = 0;
    if (this.activeTab() !== 'for-you') count++;
    if (this.searchQuery().trim().length > 0) count++;
    return count;
  });

  clearFilters(): void {
    this.activeTab.set('for-you');
    this.searchQuery.set('');
  }

  readonly filteredPosts = computed(() => {
    const tab = this.activeTab();
    const query = this.searchQuery().trim().toLowerCase();

    return this.posts().filter((post) => {
      if (tab === 'following' && !post.isFollowingAuthor) {
        return false;
      }
      if (tab === 'alerts' && !post.isCriticalAlert) {
        return false;
      }
      if (!query) {
        return true;
      }

      const searchable = [
        post.authorName,
        post.handle,
        post.content,
        post.category,
        post.badge ?? '',
        post.alertAttachment?.title ?? '',
        post.alertAttachment?.subtitle ?? '',
        post.poll?.question ?? '',
        post.campaignBanner?.title ?? '',
        post.campaignBanner?.subtitle ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(query);
    });
  });

  onPublish(payload: CreateSocialPostPayload): void {
    const newPost: SocialPost = {
      id: `post-${Date.now()}`,
      authorName: 'Dr. Usuario Trout',
      handle: '@salud_chiquinquira',
      timestamp: 'Ahora',
      verified: true,
      avatarInitials: 'DR',
      badge: payload.isCritical ? 'Alerta Crítica' : payload.category,
      badgeClass: payload.isCritical
        ? 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-secondary-container text-on-secondary-container shrink-0'
        : undefined,
      criticalBorder: payload.isCritical,
      category: payload.category,
      isFollowingAuthor: true,
      isCriticalAlert: payload.isCritical,
      content: payload.content,
      commentsCount: 0,
      repostsCount: 0,
      likesCount: 0,
      viewsLabel: '1',
      liked: false,
      bookmarked: false,
    };

    this.posts.update((current) => [newPost, ...current]);
  }

  onToggleLike(postId: string): void {
    this.posts.update((current) =>
      current.map((post) => {
        if (post.id !== postId) {
          return post;
        }
        const liked = !post.liked;
        return {
          ...post,
          liked,
          likesCount: post.likesCount + (liked ? 1 : -1),
        };
      }),
    );
  }

  onToggleBookmark(postId: string): void {
    this.posts.update((current) =>
      current.map((post) =>
        post.id === postId ? { ...post, bookmarked: !post.bookmarked } : post,
      ),
    );
  }

  onVotePoll(event: { postId: string; optionId: string }): void {
    this.posts.update((current) =>
      current.map((post) => {
        if (post.id !== event.postId || !post.poll) {
          return post;
        }

        const previousOptionId = post.poll.selectedOptionId;
        if (previousOptionId === event.optionId) {
          return post;
        }

        return {
          ...post,
          poll: {
            ...post.poll,
            selectedOptionId: event.optionId,
            options: post.poll.options.map((option) => {
              if (option.id === event.optionId) {
                return { ...option, votes: option.votes + 1 };
              }
              if (option.id === previousOptionId) {
                return { ...option, votes: Math.max(0, option.votes - 1) };
              }
              return option;
            }),
          },
        };
      }),
    );
  }

  onSelectTrend(tag: string): void {
    const next = this.searchQuery().toLowerCase() === tag.toLowerCase() ? '' : tag;
    this.searchQuery.set(next);
  }

  onToggleFollow(authorityId: string): void {
    this.authorities.update((current) =>
      current.map((authority) =>
        authority.id === authorityId
          ? { ...authority, following: !authority.following }
          : authority,
      ),
    );
  }
}
