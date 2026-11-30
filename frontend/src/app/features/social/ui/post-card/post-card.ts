import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SocialPost } from '../../data-access/social.model';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink],
  templateUrl: './post-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class PostCard {
  readonly post = input.required<SocialPost>();

  readonly toggleLike = output<string>();
  readonly toggleBookmark = output<string>();
  readonly votePoll = output<{ postId: string; optionId: string }>();

  readonly totalPollVotes = computed(() => {
    const poll = this.post().poll;
    if (!poll) {
      return 0;
    }
    return poll.options.reduce((sum, option) => sum + option.votes, 0);
  });

  getOptionPercent(votes: number): number {
    const total = this.totalPollVotes();
    if (total === 0) {
      return 0;
    }
    return Math.round((votes / total) * 100);
  }
}
