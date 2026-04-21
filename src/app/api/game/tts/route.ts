import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config } from 'coze-coding-dev-sdk';
import axios from 'axios';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, speaker, uid } = body;

    if (!text) {
      return NextResponse.json({ error: '文本内容不能为空' }, { status: 400 });
    }

    const config = new Config();
    const client = new TTSClient(config);

    const response = await client.synthesize({
      uid: uid || `game-${Date.now()}`,
      text: text.slice(0, 500), // 限制文本长度
      speaker: speaker || 'zh_female_xiaohe_uranus_bigtts',
      audioFormat: 'mp3',
    });

    // 下载音频并转为base64
    const audioResponse = await axios.get(response.audioUri, {
      responseType: 'arraybuffer',
    });
    const base64 = Buffer.from(audioResponse.data).toString('base64');
    const audioDataUrl = `data:audio/mp3;base64,${base64}`;

    return NextResponse.json({
      audioUri: audioDataUrl,
      audioSize: response.audioSize,
    });
  } catch (error) {
    console.error('TTS API Error:', error);
    return NextResponse.json(
      { error: '语音合成失败，请重试' },
      { status: 500 }
    );
  }
}
