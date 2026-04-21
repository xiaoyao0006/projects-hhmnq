import { NextRequest, NextResponse } from 'next/server';
import { getLeaderboard } from '@/lib/game-record-db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const leaderboard = await getLeaderboard(Math.min(limit, 50));

    return NextResponse.json({
      leaderboard,
      total: leaderboard.length,
    });
  } catch (error) {
    console.error('获取排行榜失败:', error);
    return NextResponse.json(
      { error: '获取排行榜失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
