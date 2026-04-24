import { NextResponse } from 'next/server';

const { PollyClient, DescribeVoicesCommand } = require('@aws-sdk/client-polly');

const client = new PollyClient({ region: process.env.AWS_REGION || 'us-east-1' });

export async function GET() {

  try {

    const command = new DescribeVoicesCommand({});

    const response = await client.send(command);

    const voices = response.Voices.map((voice: any) => ({

      id: voice.Id,

      name: voice.Name,

      gender: voice.Gender,

      languageCode: voice.LanguageCode,

      languageName: voice.LanguageName,

    }));

    return NextResponse.json({ voices });

  } catch (error) {

    console.error('Error listing voices:', error);

    return NextResponse.json({ error: 'Failed to list voices' }, { status: 500 });

  }

}