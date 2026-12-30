export interface PublicCompletion {
  rank: number;
  shareCode: string;
  nickname: string;
  durationMs: number;
  createdAt: string;
}

export interface HomeStats {
  totalPlayers: number;
  recent: PublicCompletion[];
}

export interface ClaimCompletionResult extends PublicCompletion {
  editToken: string;
  totalPlayers: number;
}

export interface CompletionRow {
  id: number;
  share_code: string;
  nickname: string;
  edit_token_hash?: string;
  duration_ms: number;
  created_at: string;
}
