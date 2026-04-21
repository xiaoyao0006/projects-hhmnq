import { NextRequest, NextResponse } from 'next/server';
import { createGameRecord, getUserGameRecords, getUserGameStats } from '@/lib/game-record-db';

// 保存游戏记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, scenario, finalScore, result } = body;

    if (!userId || !scenario || finalScore === undefined || !result) {
      return NextResponse.json(
        { error: '缺少必要参数: userId, scenario, finalScore, result' },
        { status: 400 }
      );
    }

    const record = await createGameRecord({
      userId,
      scenario,
      finalScore,
      result,
    });

    return NextResponse.json({
      message: '游戏记录保存成功',
      record,
    });
  } catch (error) {
    console.error('保存游戏记录失败:', error);
    return NextResponse.json(
      { error: '保存游戏记录失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

// 获取游戏记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: '缺少 userId 参数' },
        { status: 400 }
      );
    }

    const id = parseInt(userId, 10);

    // 获取记录列表和统计数据
    const [records, stats] = await Promise.all([
      getUserGameRecords(id),
      getUserGameStats(id),
    ]);

    return NextResponse.json({
      records,
      stats,
    });
  } catch (error) {
    console.error('获取游戏记录失败:', error);
    return NextResponse.json(
      { error: '获取游戏记录失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
