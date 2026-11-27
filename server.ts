import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post('/api/generate-post', async (req, res) => {
  try {
    const { topic, platform, tone, goal, length, targetAudience, extraPrompt } = req.body;
    
    const prompt = `你是一位專業的社群媒體行銷專家與文案大師。請幫我創作一篇高品質的社群貼文。
目標平台: ${platform || 'Instagram / Facebook'}
貼文主題: ${topic}
核心目標: ${goal || '提升互動與觸及'}
語氣風格: ${tone || '親切專業'}
貼文長度: ${length || '適中'}
目標受眾: ${targetAudience || '大眾'}
額外要求: ${extraPrompt || '無'}

請以 JSON 格式回傳以下欄位（不要包含 markdown code block 以外的雜訊，確保格式為純 JSON）：
{
  "hook": "吸引眼球的第一句開場白 (Hook)",
  "body": "貼文主體內容，結構清晰，有段落與適當 Emoji",
  "cta": "明確的行動呼籲 (Call-to-Action)",
  "hashtags": ["標籤1", "標籤2", "標籤3", "標籤4", "標籤5"],
  "imagePrompt": "適合這篇貼文的 AI 圖片生成提示詞（英文描述，用於視覺設計）"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text || '{}';
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = {
        hook: "✨ 掌握最新趨勢，點亮你的社群影響力！",
        body: text,
        cta: "趕快留言告訴我們你的想法吧👇",
        hashtags: ["#社群行銷", "#AI小幫手", "#內容創作"],
        imagePrompt: "Modern minimalist social media graphic illustration"
      };
    }

    res.json(data);
  } catch (error: any) {
    console.error('Error generating post:', error);
    res.status(500).json({ error: error.message || 'Failed to generate post' });
  }
});

app.post('/api/rewrite-post', async (req, res) => {
  try {
    const { content, targetTone, targetPlatform } = req.body;
    const prompt = `請將以下社群貼文內容重新改寫，調整為「${targetTone}」的語氣，並針對「${targetPlatform}」平台優化排版與吸睛度：

原內容：
${content}

請回傳修改後的完整貼文（包含文案與適當 Hashtag）。`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
    });

    res.json({ result: response.text || '' });
  } catch (error: any) {
    console.error('Error rewriting post:', error);
    res.status(500).json({ error: error.message || 'Failed to rewrite post' });
  }
});

app.post('/api/generate-hooks', async (req, res) => {
  try {
    const { topic } = req.body;
    const prompt = `針對主題「${topic}」，請提供 5 個不同風格的高點閱、高吸引力開場白 (Hook) 建議（例如：好奇心型、痛點型、反常識型、數字清單型、故事型），並以 JSON 陣列格式回傳：
[
  {"type": "好奇心型", "hook": "..."},
  {"type": "痛點型", "hook": "..."},
  {"type": "反常識型", "hook": "..."},
  {"type": "數字清單型", "hook": "..."},
  {"type": "故事型", "hook": "..."}
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    let data;
    try {
      data = JSON.parse(response.text || '[]');
    } catch (e) {
      data = [{ type: "通用型", hook: response.text || topic }];
    }

    res.json({ hooks: data });
  } catch (error: any) {
    console.error('Error generating hooks:', error);
    res.status(500).json({ error: error.message || 'Failed to generate hooks' });
  }
});

// Setup Vite middleware in dev
async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
