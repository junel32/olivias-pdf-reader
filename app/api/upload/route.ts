import { NextRequest, NextResponse } from 'next/server';

const pdfParse = require('pdf-parse');

export async function POST(request: NextRequest) {

  try {

    const formData = await request.formData();

    const file = formData.get('file') as File;

    if (!file) {

      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });

    }

    // Security: Validate file type

    if (file.type !== 'application/pdf') {

      return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 });

    }

    // Security: Check file size (10MB limit)

    if (file.size > 10 * 1024 * 1024) {

      return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 });

    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Process PDF to extract text

    const data = await pdfParse(buffer);

    const text = data.text;

    return NextResponse.json({ message: 'PDF processed successfully', text, pages: data.numpages });

  } catch (error) {

    console.error('Error processing PDF:', error);

    return NextResponse.json({ error: 'Failed to process PDF' }, { status: 500 });

  }

}