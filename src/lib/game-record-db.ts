import { getSupabaseClient } from '@/storage/database/supabase-client';

// 游戏记录类型
export interface GameRecord {
  id: number;
  user_id: number;
  scenario: string;
  final_score: number;
  result: 'win' | 'lose';
  played_at: string;
}

/**
 * 创建游戏记录
 */
export async function createGameRecord(record: {
  userId: number;
  scenario: string;
  finalScore: number;
  result: 'win' | 'lose';
}): Promise<GameRecord> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('game_records')
    .insert({
      user_id: record.userId,
      scenario: record.scenario,
      final_score: record.finalScore,
      result: record.result,
    })
    .select()
    .single();

  if (error) throw new Error(`创建游戏记录失败: ${error.message}`);
  return data as GameRecord;
}

/**
 * 获取用户的所有游戏记录
 */
export async function getUserGameRecords(userId: number): Promise<GameRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('game_records')
    .select('*')
    .eq('user_id', userId)
    .order('played_at', { ascending: false });

  if (error) throw new Error(`获取游戏记录失败: ${error.message}`);
  return (data || []) as GameRecord[];
}

/**
 * 获取用户的游戏记录统计
 */
export async function getUserGameStats(userId: number): Promise<{
  totalGames: number;
  wins: number;
  losses: number;
  avgScore: number;
  bestScore: number;
}> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('game_records')
    .select('result, final_score')
    .eq('user_id', userId);

  if (error) throw new Error(`获取游戏统计失败: ${error.message}`);

  const records = (data || []) as { result: string; final_score: number }[];
  
  if (records.length === 0) {
    return {
      totalGames: 0,
      wins: 0,
      losses: 0,
      avgScore: 0,
      bestScore: 0,
    };
  }

  const wins = records.filter((r) => r.result === 'win').length;
  const losses = records.filter((r) => r.result === 'lose').length;
  const scores = records.map((r) => r.final_score);
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const bestScore = Math.max(...scores);

  return {
    totalGames: records.length,
    wins,
    losses,
    avgScore,
    bestScore,
  };
}

// 排行榜条目类型
export interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  bestScore: number;
  achievedAt: string;
}

/**
 * 获取排行榜（按最高分数排名，显示前20名）
 */
export async function getLeaderboard(limit: number = 20): Promise<LeaderboardEntry[]> {
  const client = getSupabaseClient();
  
  // 先获取每个用户的最高分记录
  const { data, error } = await client
    .from('game_records')
    .select('user_id, final_score, played_at')
    .order('final_score', { ascending: false });

  if (error) throw new Error(`获取排行榜失败: ${error.message}`);

  // 按用户去重，只保留每个用户的最高分记录
  const userBestScores = new Map<number, { bestScore: number; achievedAt: string }>();
  
  for (const record of (data || [])) {
    const userId = record.user_id;
    const existing = userBestScores.get(userId);
    
    if (!existing || record.final_score > existing.bestScore) {
      userBestScores.set(userId, {
        bestScore: record.final_score,
        achievedAt: record.played_at,
      });
    }
  }

  // 获取用户信息
  const userIds = Array.from(userBestScores.keys());
  if (userIds.length === 0) return [];

  const { data: usersData, error: usersError } = await client
    .from('users')
    .select('id, username')
    .in('id', userIds);

  if (usersError) throw new Error(`获取用户信息失败: ${usersError.message}`);

  // 创建用户映射
  const userMap = new Map<number, string>();
  for (const user of (usersData || [])) {
    userMap.set(user.id, user.username);
  }

  // 排序并添加排名
  const sortedEntries: LeaderboardEntry[] = [];
  
  // 按分数排序
  const sortedUsers = userIds.sort((a, b) => 
    userBestScores.get(b)!.bestScore - userBestScores.get(a)!.bestScore
  );

  for (let i = 0; i < Math.min(sortedUsers.length, limit); i++) {
    const userId = sortedUsers[i];
    const best = userBestScores.get(userId)!;
    sortedEntries.push({
      rank: i + 1,
      userId,
      username: userMap.get(userId) || '匿名用户',
      bestScore: best.bestScore,
      achievedAt: best.achievedAt,
    });
  }

  return sortedEntries;
}
