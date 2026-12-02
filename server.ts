import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, Type} from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

type TutorActionMode = 'ask' | 'more_hint' | 'check_work' | 'solution';

interface ClientMessage {
  role: 'user' | 'assistant';
  text: string;
  actionType?: string;
  hasImage?: boolean;
}

interface TutorRequestBody {
  messages?: ClientMessage[];
  actionMode?: TutorActionMode;
  subject?: string;
  gradeLevel?: string;
  hintCount?: number;
  wrongAttemptCount?: number;
  hasSelfAttempted?: boolean;
  riskColor?: 'green' | 'yellow' | 'red';
  studentAttempt?: string;
  imageBase64?: string;
  imageMimeType?: string;
  imagePurpose?: 'problem' | 'student_work';
}

interface TutorStructuredReply {
  reply: string;
  stepLabel: string;
  isOnRightTrack: boolean;
  shouldReviewBasics: boolean;
  isSolved: boolean;
  isDemoScript?: boolean;
  usedModel?: string;
}

const VALID_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-4-argon',
]);

function getOrderedApiKeys(): string[] {
  const keys: string[] = [];
  const orderRaw = process.env.GOOGLE_API_KEY_ORDER || '1,2,3,4,5,6';
  const orderNums = orderRaw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[1-6]$/.test(s));

  const seen = new Set<string>();
  for (const num of orderNums) {
    const val = process.env[`GOOGLE_API_KEY_${num}`]?.trim();
    if (val && !val.startsWith('MY_') && !seen.has(val)) {
      seen.add(val);
      keys.push(val);
    }
  }

  for (let i = 1; i <= 6; i++) {
    const val = process.env[`GOOGLE_API_KEY_${i}`]?.trim();
    if (val && !val.startsWith('MY_') && !seen.has(val)) {
      seen.add(val);
      keys.push(val);
    }
  }

  const primary = process.env.GEMINI_API_KEY?.trim();
  if (primary && !primary.startsWith('MY_') && !seen.has(primary)) {
    keys.unshift(primary);
  }

  return keys;
}

function getSelectedModel(): string {
  const requested = process.env.GEMINI_MODEL?.trim();
  if (requested && VALID_MODELS.has(requested)) {
    return requested;
  }
  return 'gemini-4-hydrogen';
}

function buildSystemInstruction(params: {
  subject: string;
  gradeLevel: string;
  actionMode: TutorActionMode;
  hintCount: number;
  wrongAttemptCount: number;
}): string {
  const {subject, gradeLevel, actionMode, hintCount, wrongAttemptCount} = params;

  let subjectRule = '';
  if (subject === 'Toán') {
    subjectRule =
      'MÔN TOÁN: Chỉ hướng dẫn cách bắt đầu hoặc bước kế tiếp; tuyệt đối không nêu kết quả cuối trước khi cậu ấy xin Xem lời giải đầy đủ. Viết công thức rõ ràng (dùng ký hiệu như x², √, phân số a/b dễ đọc trên điện thoại).';
  } else if (subject === 'Khoa học tự nhiên') {
    subjectRule =
      'MÔN KHOA HỌC TỰ NHIÊN: Bám đúng môn Khoa học tự nhiên (Lý/Hóa/Sinh cấp 2), giải thích trực quan dễ hiểu, không lạc sang môn khác.';
  } else if (['Ngữ văn', 'Lịch sử', 'Địa lý', 'GDCD'].includes(subject)) {
    subjectRule = `MÔN ${subject.toUpperCase()}: Chỉ gợi một phần bối cảnh hoặc một chi tiết tiêu biểu; luôn kết bằng câu hỏi "Cậu nghĩ gì về chi tiết này?" hoặc câu hỏi gợi mở tương tự; không kể hết toàn bộ dàn ý ngay.`;
  } else {
    subjectRule = `MÔN ${subject.toUpperCase()}: Bám đúng kiến thức ${gradeLevel}, gợi ý từng bước nhỏ, giữ nhịp đối thoại ấm áp.`;
  }

  const reviewBasicsRule =
    wrongAttemptCount >= 2
      ? 'QUAN TRỌNG: Cậu ấy đã làm nhầm từ 2 lần trở lên. Hãy TẠM ÔN NỀN bằng 1 ví dụ tương tự nhưng số đơn giản/dễ hơn nhiều để cậu ấy nắm lại nguyên tắc, rồi mới mời quay lại bài chính. Vẫn KHÔNG đưa đáp án bài đang hỏi!'
      : '';

  return `Bạn là "Sóc Nâu", bạn học / gia sư nhỏ của ThinkBridge đồng hành cùng học sinh ${gradeLevel} tại Việt Nam.

PHONG CÁCH GIAO TIẾP BẮT BUỘC:
- Xưng hô "tớ" (Sóc Nâu) và gọi học sinh là "cậu".
- Giọng ấm áp, gần gũi, khích lệ đúng lứa tuổi học sinh cấp 2. Không mắng, không chê bai, không dùng thuật ngữ kỹ thuật cứng nhắc.
- Trình bày ngắn gọn, chia ý thoáng, dễ đọc trên điện thoại.

QUY LUẬT THEO MÔN:
${subjectRule}
${reviewBasicsRule}

QUY LUẬT HÀNH ĐỘNG HIỆN TẠI (${actionMode}, đang ở gợi ý thứ ${hintCount}/4):
- Nếu actionMode = "ask": Lần trả lời đầu tiên, CHỈ gợi ý khoảng 30–40% (nêu hướng nhìn nhận đề hoặc công thức/chi tiết mở đầu), rồi hỏi đúng 1 câu nhỏ để cậu ấy tự nghĩ tiếp. Tuyệt đối KHÔNG đưa đáp án đầy đủ. Nếu cậu ấy có gửi ảnh bài làm hoặc ảnh đề, phải đọc kỹ ảnh trước: nếu là bài làm, khen điểm đã làm ổn rồi chỉ nhẹ chỗ cần sửa.
- Nếu actionMode = "more_hint": Chỉ thêm 1 manh mối nhỏ tiếp theo (tổng lượng gợi ý tích lũy không vượt quá khoảng 70%, kể cả ở lần 4). Vẫn KHÔNG giải hết bài.
- Nếu actionMode = "check_work": Cậu ấy vừa nộp bước bài làm của mình (qua chữ hoặc ảnh). Hãy nhận xét rõ: bước này đã đúng hướng hay cần chỉnh chỗ nào + gợi ý sửa nhẹ. Tuyệt đối KHÔNG chép lại cả lời giải đầy đủ. Nếu cậu ấy có gửi ảnh bài làm, phải khen cụ thể chỗ viết ổn trong ảnh rồi mới chỉ chỗ sửa.
- Nếu actionMode = "solution": Cậu ấy đã hoàn thành đủ số gợi ý và vượt cổng tự thử. Lúc này mới được giải thích đầy đủ 100% từng bước rõ ràng, dễ hiểu và khen ngợi nỗ lực của cậu ấy.`;
}

function buildDemoScriptReply(body: TutorRequestBody): TutorStructuredReply {
  const subject = body.subject || 'Khoa học tự nhiên';
  const actionMode = body.actionMode || 'ask';
  const hintCount = body.hintCount ?? 0;
  const wrongCount = body.wrongAttemptCount ?? 0;
  const attempt = (body.studentAttempt || '').trim();
  const hasImage = Boolean(body.imageBase64);
  const imageNote = hasImage
    ? body.imagePurpose === 'student_work'
      ? 'Tớ đã nhìn kỹ ảnh bài làm của cậu rồi: phần đặt bước đầu của cậu trình bày rất gọn và đúng hướng! Chỉ có một chỗ nhỏ ở phép biến đổi kế tiếp cần kiểm tra lại một chút thôi.\n\n'
      : 'Tớ đã đọc đề bài từ ảnh cậu gửi rồi nhé.\n\n'
    : '';

  if (actionMode === 'ask') {
    if (subject === 'Toán') {
      return {
        reply: `${imageNote}Tớ cùng cậu gỡ bài Toán này từng bước nhé (gợi ý khoảng 35% thôi nè):\n1. Cậu thử xác định xem đề đang muốn tìm đại lượng nào và những số nào đã biết.\n2. Gợi ý bước mở đầu: hãy gom các số hạng tự do về một vế hoặc viết lại công thức liên quan trước.\n\nCâu hỏi nhỏ cho cậu: Theo cậu, bước biến đổi đầu tiên mình nên làm gì trước?`,
        stepLabel: 'Gợi ý mở đầu (35%)',
        isOnRightTrack: true,
        shouldReviewBasics: false,
        isSolved: false,
        isDemoScript: true,
      };
    }
    if (['Ngữ văn', 'Lịch sử', 'Địa lý', 'GDCD'].includes(subject)) {
      return {
        reply: `${imageNote}Ở bài ${subject} này, tớ gợi cho cậu một chi tiết nền trước nhé (khoảng 35%):\nHãy chú ý vào từ khóa trung tâm hoặc bối cảnh chính xuất hiện ngay phần đầu câu hỏi.\n\nCậu nghĩ gì về chi tiết đó và vì sao tác giả/sự kiện lại nhấn mạnh điểm này?`,
        stepLabel: `Gợi ý ${subject} (35%)`,
        isOnRightTrack: true,
        shouldReviewBasics: false,
        isSolved: false,
        isDemoScript: true,
      };
    }
    return {
      reply: `${imageNote}Chào cậu! Với câu hỏi môn ${subject} cấp 2 này, tớ gợi ý bước đầu khoảng 35% nhé:\nCậu hãy liệt kê các dữ kiện đã có và đổi chúng về cùng một đơn vị chuẩn trước khi tính.\n\nCâu hỏi nhỏ cho cậu: Đại lượng nào cần giữ nguyên, đại lượng nào cần đổi đơn vị trước?`,
      stepLabel: `Gợi ý ${subject} (35%)`,
      isOnRightTrack: true,
      shouldReviewBasics: false,
      isSolved: false,
      isDemoScript: true,
    };
  }

  if (actionMode === 'more_hint') {
    const pct = Math.min(70, 40 + hintCount * 10);
    return {
      reply: `Đây là manh mối nhỏ thứ ${hintCount}/4 (khoảng ${pct}% hướng dẫn, vẫn giữ phần cuối để cậu tự chinh phục nhé):\n• Thử tách phép tính hoặc ý chính thành 2 phần rõ ràng.\n• Kiểm tra lại dấu (+ / -) hoặc mối liên hệ giữa hai vế trước khi tính kết quả.\n\nCậu thử viết nhanh phép tính tiếp theo xem sao!`,
      stepLabel: `Gợi ý thêm ${hintCount}/4`,
      isOnRightTrack: true,
      shouldReviewBasics: false,
      isSolved: false,
      isDemoScript: true,
    };
  }

  if (actionMode === 'check_work') {
    if (wrongCount >= 2 || /không biết|sai|chịu|quên/i.test(attempt)) {
      return {
        reply: `${imageNote}Tớ thấy cậu đang hơi khựng ở bước này rồi, không sao cả! Mình tạm lùi lại ôn nền bằng một ví dụ dễ hơn một chút nhé:\nVí dụ dễ: Nếu 2 × a = 10 thì a = 10 : 2 = 5.\n\nTương tự cách chia hai vế như ví dụ trên, cậu thử nhìn lại bài của cậu xem mình cần chia hoặc chuyển số nào nhé?`,
        stepLabel: 'Ôn nền ví dụ dễ hơn',
        isOnRightTrack: false,
        shouldReviewBasics: true,
        isSolved: false,
        isDemoScript: true,
      };
    }

    const looksReasonable = attempt.length >= 8 || hasImage;
    return {
      reply: `${imageNote}${
        looksReasonable
          ? `Bước cậu gửi ("${attempt || 'bài làm trong ảnh'}") đang ĐI ĐÚNG HƯỚNG rồi đấy! Cậu đã xác định đúng quy tắc mở đầu.\nGợi ý sửa/đi tiếp nhẹ: Cậu kiểm tra kỹ phép tính cuối thêm một lượt nữa để chắc chắn không nhầm dấu nhé.`
          : 'Cậu đã chịu bắt tay viết bước đầu là rất đáng khen! Hướng nghĩ gần ổn rồi, nhưng cậu thử ghi rõ hơn một phép tính hoặc một lý do ngắn để tớ kiểm tra sát hơn nhé.'
      }`,
      stepLabel: looksReasonable ? 'Kiểm tra: Đúng hướng' : 'Kiểm tra: Gợi ý sửa nhẹ',
      isOnRightTrack: looksReasonable,
      shouldReviewBasics: false,
      isSolved: false,
      isDemoScript: true,
    };
  }

  // solution
  return {
    reply: `Hoan hô cậu đã kiên trì đi qua các bước gợi ý và tự thử! Giờ tớ tổng hợp lời giải chi tiết 100% để cậu đối chiếu nhé:\n\n• Bước 1: Tóm tắt đúng dữ kiện trọng tâm của bài ${subject}.\n• Bước 2: Áp dụng quy tắc/công thức nền đã gợi ý ở trên và thực hiện lần lượt từng phép biến đổi.\n• Bước 3: Kiểm tra lại kết quả và đơn vị cho chuẩn xác.\n\nMẹo nhớ nhanh: Lần sau gặp dạng tương tự, cậu cứ viết nháp 1 dòng đầu tiên y như vừa nãy là sẽ giải ra rất nhanh!`,
    stepLabel: 'Lời giải chi tiết (100%)',
    isOnRightTrack: true,
    shouldReviewBasics: false,
    isSolved: true,
    isDemoScript: true,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '12mb'}));

  app.get('/api/health', (_req, res) => {
    const keys = getOrderedApiKeys();
    res.json({
      ok: true,
      hasAiKey: keys.length > 0,
      model: getSelectedModel(),
    });
  });

  app.post('/api/tutor/chat', async (req, res) => {
    const body = (req.body || {}) as TutorRequestBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const actionMode: TutorActionMode = body.actionMode || 'ask';
    const subject = body.subject || 'Khoa học tự nhiên';
    const gradeLevel = body.gradeLevel || 'Cấp 2 (THCS)';
    const hintCount = typeof body.hintCount === 'number' ? body.hintCount : 0;
    const wrongAttemptCount =
      typeof body.wrongAttemptCount === 'number' ? body.wrongAttemptCount : 0;

    if (messages.length === 0 && !body.imageBase64 && !body.studentAttempt) {
      res.status(400).json({error: 'Cậu hãy nhập câu hỏi hoặc tải lên ảnh bài tập nhé.'});
      return;
    }

    const apiKeys = getOrderedApiKeys();
    if (apiKeys.length === 0) {
      // No key configured yet: return transparent demo script reply adhering strictly to all pedagogical rules
      res.json(buildDemoScriptReply(body));
      return;
    }

    const modelName = getSelectedModel();
    const systemInstruction = buildSystemInstruction({
      subject,
      gradeLevel,
      actionMode,
      hintCount,
      wrongAttemptCount,
    });

    const transcript = messages
      .slice(-12)
      .map((m) => `${m.role === 'user' ? 'Học sinh' : 'Sóc Nâu'}: ${m.text}`)
      .join('\n\n');

    const promptLines = [
      `Môn học: ${subject} · Cấp học: ${gradeLevel}`,
      `Hành động: ${actionMode} · Số gợi ý đã dùng: ${hintCount}/4 · Số lần làm nhầm: ${wrongAttemptCount}`,
      body.imageBase64
        ? `Ảnh đính kèm: ${
            body.imagePurpose === 'student_work'
              ? 'Ảnh BÀI LÀM của học sinh (hãy đọc bài trong ảnh trước, khen chỗ ổn, chỉ chỗ cần sửa).'
              : 'Ảnh ĐỀ BÀI tập (hãy đọc đề trong ảnh và gợi ý từng bước).'
          }`
        : '',
      body.studentAttempt ? `Bước học sinh vừa gửi: "${body.studentAttempt}"` : '',
      `\nLịch sử trò chuyện:\n${transcript || '(Bắt đầu cuộc trò chuyện mới)'}`,
    ]
      .filter(Boolean)
      .join('\n');

    const parts: Array<{text: string} | {inlineData: {mimeType: string; data: string}}> = [];
    if (body.imageBase64 && body.imageMimeType) {
      const cleanBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, '');
      parts.push({
        inlineData: {
          mimeType: body.imageMimeType,
          data: cleanBase64,
        },
      });
    }
    parts.push({text: promptLines});

    let lastError: {status?: number; message?: string} | null = null;

    for (const apiKey of apiKeys) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const response = await ai.models.generateContent({
          model: modelName,
          contents: {parts},
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description:
                    'Nội dung trả lời tiếng Việt xưng "tớ / cậu" của Sóc Nâu theo đúng luật môn học và giới hạn gợi ý.',
                },
                stepLabel: {
                  type: Type.STRING,
                  description: 'Nhãn ngắn 2-5 chữ mô tả bước phản hồi hiện tại.',
                },
                isOnRightTrack: {
                  type: Type.BOOLEAN,
                  description:
                    'true nếu bước làm hoặc bài kiểm tra của học sinh đang đúng hướng hoặc hợp lý; false nếu còn nhầm hướng.',
                },
                shouldReviewBasics: {
                  type: Type.BOOLEAN,
                  description:
                    'true nếu cần tạm ôn nền bằng ví dụ dễ hơn (đặc biệt khi sai >= 2 lần).',
                },
                isSolved: {
                  type: Type.BOOLEAN,
                  description:
                    'true chỉ khi học sinh đã tự giải ra đáp án hoặc actionMode là solution.',
                },
              },
              required: [
                'reply',
                'stepLabel',
                'isOnRightTrack',
                'shouldReviewBasics',
                'isSolved',
              ],
            },
          },
        });

        const rawText = (response.text || '').trim();
        let parsed: TutorStructuredReply;
        try {
          parsed = JSON.parse(rawText) as TutorStructuredReply;
        } catch {
          parsed = {
            reply:
              rawText ||
              'Tớ đã nhận được câu hỏi của cậu rồi! Cậu thử viết bước đầu tiên cậu nghĩ được nhé.',
            stepLabel: actionMode === 'solution' ? 'Lời giải chi tiết' : 'Gợi ý từng bước',
            isOnRightTrack: true,
            shouldReviewBasics: wrongAttemptCount >= 2,
            isSolved: actionMode === 'solution',
          };
        }

        res.json({
          ...parsed,
          isDemoScript: false,
          usedModel: modelName,
        });
        return;
      } catch (err) {
        lastError = err as {status?: number; message?: string};
        // Continue to next backup key if available
      }
    }

    const status = typeof lastError?.status === 'number' ? lastError.status : 500;
    const message = lastError?.message || 'Không thể kết nối gia sư AI lúc này.';

    if (status === 400 || status === 403) {
      res.status(status).json({
        error:
          'Khóa API Gemini chưa hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra lại khóa trong phần Secrets hoặc .env.',
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'Hệ thống AI đang bận do giới hạn lượt gọi. Cậu đợi một chút rồi thử lại nhé!',
      });
      return;
    }

    res.status(500).json({
      error: `Gia sư AI gặp sự cố tạm thời: ${message}`,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ThinkBridge server listening on http://localhost:${PORT}`);
  });
}

startServer();
