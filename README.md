# Tale Teller | Your short story partner

Get into the habit of reading with Mahnoor’s AI chatbot.

Live demo: Replace this line with the production URL after deploying.

## Features

* A storytelling system prompt asks Gemini for original short fiction, usually 180 to 300 words, in the reader's language.
* Pick a fantasy, mystery or romance starter, or enter your own idea.
* Continue the story or ask for a change. MongoDB stores the conversation. The app sends the 20 most recent exchanges with each new prompt, even when switching models.
* Choose Gemini 3.5 Flash Lite or Gemini 3.8 Flash. Model availability depends on the Google account.
* New story clears the browser's story cookie. It does not delete records in MongoDB. The cookie expires after 30 days.

## Technology

Node.js, Express, EJS, Mongoose, MongoDB Atlas, Vercel AI SDK, Google Gemini and Vercel. Adapted from the [course starter](https://github.com/saqibbedar/WAD-324-TA/tree/main/Session-4/ai-app).

## Environment variables

* MONGO_URI
* GOOGLE_GENERATIVE_AI_API_KEY

## Local setup

1. Install Node.js 24. Open the folder containing package.json in VS Code.
2. Run `npm ci` and then `npm test`. Tests simulate Gemini and MongoDB.
3. Copy .env.example to .env. Fill in both values privately. Use a separate MongoDB database for Tale Teller and allow the computer's IP in Atlas.
4. Run `npm start` and open http://localhost:3000. Stop any other app using port 3000 first.
5. Ask for a story about a cat called Pip. Switch models and ask “What happens when the cat finds the key?” Check that Pip is still the same character. Refresh to check storage.

## Deployment

Create an empty chat-app repository under Mahnoor's GitHub account. In the extracted project folder, run each command separately. Replace YOUR_USERNAME with her real GitHub username.

```sh
git init
git add .
git status
```

Check that .env and node_modules are absent from the staged files. The blank .env.example is safe to commit.

```sh
git commit -m "Build Tale Teller story chatbot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chat-app.git
git push -u origin main
```

Import that repository as a new Express project on Vercel. Set both environment variables privately in Vercel, configure Atlas network access and deploy. Test the production URL in a private browser window. Add that URL above, save and run:

```sh
git add README.md
git commit -m "Add live Tale Teller link"
git push
```

Submit the production URL in the assignment sheet. This classroom demo has no login or usage limits. Avoid private story details and monitor API usage.
