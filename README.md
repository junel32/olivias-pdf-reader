# Olivia's PDF Reader

A web app to analyze and read PDFs out loud with Gemini voices, pitch and speed controls, and a Gen Z pink theme.

## Getting Started

First, set up AWS credentials for Amazon Polly. Create a `.env.local` file with:

```
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
```

Then, install dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- PDF upload and analysis
- Text-to-speech with Amazon Polly voices
- Pitch and speed controls
- Secure backend
- Pink theme

## Backend Security

The backend is built with security in mind, including authentication, file upload security, and API endpoints for PDF processing using Amazon Polly for TTS.