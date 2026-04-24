import { NextRequest, NextResponse } from 'next/server';

const { PollyClient, SynthesizeSpeechCommand } = require('@aws-sdk/client-polly');

const client = new PollyClient({ region: process.env.AWS_REGION || 'us-east-1' });

export async function POST(request: NextRequest) {

  try {

    const { text, voice = 'Joanna', pitch = 0, speed = 1 } = await request.json();

    if (!text) {

      return NextResponse.json({ error: 'No text provided' }, { status: 400 });

    }

    // Security: Validate input

    if (text.length > 5000) {

      return NextResponse.json({ error: 'Text too long' }, { status: 400 });

    }

    // Prepare SSML for pitch and speed

    let ssmlText = text;

    let textType: 'text' | 'ssml' = 'text';

    if (pitch !== 0 || speed !== 1) {

      const pitchValue = pitch >= 0 ? `+${pitch}%` : `${pitch}%`;

      const rateValue = `${Math.round(speed * 100)}%`;

      ssmlText = `<speak><prosody pitch="${pitchValue}" rate="${rateValue}">${text}</prosody></speak>`;

      textType = 'ssml';

    }

    const command = new SynthesizeSpeechCommand({

      Text: ssmlText,

      VoiceId: voice,

      OutputFormat: 'mp3',

      TextType: textType,

      Engine: 'neural',

    });

    const response = await client.send(command);

    return new Response(response.AudioStream, {

      headers: { 'Content-Type': 'audio/mpeg' },

    });

  } catch (error) {

    console.error('Error synthesizing speech:', error);

    return NextResponse.json({ error: 'Failed to synthesize speech' }, { status: 500 });

  }

}