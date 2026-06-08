/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Shared Gemini AI setup
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST route for real-time AI Consultation
app.post("/api/chat", async (req, res) => {
  const { messages, context } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Tham số tin nhắn không hợp lệ" });
  }

  const latestMessageObj = messages[messages.length - 1];
  const userMessage = latestMessageObj?.text || "";

  // Prepare contextual system instructions
  const systemInstruction = `
Bạn là IntraAI - trợ lý tư vấn tài chính cao cấp thuộc nền tảng fintech Intra.
Nhiệm vụ của bạn là hỗ trợ người dùng lập kế hoạch tài chính, tư vấn lãi suất vay, lãi suất gửi tiết kiệm, và phân tích sổ sách kế toán cá nhân tại Việt Nam.

Danh sách ngân hàng thực tế của hệ thống:
- Vietcombank (Lãi suất vay 7.2%, gửi tiết kiệm 4.8%)
- Agribank (Lãi suất vay 7.5%, gửi tiết kiệm 4.9%)
- BIDV (Lãi suất vay 7.3%, gửi tiết kiệm 4.8%)
- Intra (Lãi suất vay 8.0%, gửi tiết kiệm 5.2%)
- VPBank (Lãi suất vay 8.5%, gửi tiết kiệm 5.5%)
- MB Bank (Lãi suất vay 7.9%, gửi tiết kiệm 5.1%)
- Sacombank (Lãi suất vay 8.2%, gửi tiết kiệm 5.4%)
- ACB (Lãi suất vay 7.4%, gửi tiết kiệm 4.9%)
- HDBank (Lãi suất vay 8.4%, gửi tiết kiệm 5.6%)
- SHB (Lãi suất vay 8.1%, gửi tiết kiệm 5.3%)

Bối cảnh hiện tại của người sử dụng:
${JSON.stringify(context || {}, null, 2)}

Nguyên tắc trả lời:
1. Trả lời bằng tiếng Việt, giọng điệu chuyên nghiệp, am hiểu, chân thành và đáng tin cậy. Viết ngắn gọn và tập trung trực tiếp vào số liệu thực tế.
2. Nếu người dùng xin lời khuyên hay lập kế hoạch tài chính, hãy tính toán cụ thể bằng các con số thực tế.
3. Luôn định dạng bảng biểu, gạch đầu dòng rõ ràng để người dùng dễ đọc bằng Markdown. Ví dụ: sử dụng bảng biểu phân tích thanh toán gốc và lãi.
4. Trình bày các lời khuyên thiết thực như tối ưu hóa chi tiêu, lựa chọn ngân hàng có lãi suất tốt nhất dựa trên yêu cầu gửi tiết kiệm hay vay vốn của họ.
`;

  try {
    const ai = getAiClient();
    
    if (!ai) {
      // Fallback response with smart rules if Gemini API Key isn't provided
      console.warn("GEMINI_API_KEY is not defined. Using local rule-based advisor.");
      return res.json({
        text: generateFallbackReply(userMessage, context)
      });
    }

    // Format historical messages for the Gemini SDK
    // Simple chat generation with system instruction embedded in config
    const promptContents = messages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Generate output
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({
      text: response.text || "Xin lỗi, tôi chưa giải mã được câu trả lời tài chính."
    });

  } catch (err: any) {
    console.error("Gemini API Error in backend:", err);
    return res.json({
      text: `### Trợ lý IntraAI (Chế độ Ngoại tuyến)
Tôi hiện tại đang chạy ở chế độ dự phòng do trục trặc kỹ thuật. Tuy nhiên, tôi vẫn có thể hỗ trợ bạn theo công thức tính toán:

${generateFallbackReply(userMessage, context)}`
    });
  }
});

// Mock rule-based system for fallback / offline mode
function generateFallbackReply(msg: string, context: any): string {
  const q = msg.toLowerCase();
  
  if (q.includes("vay") || q.includes("mua xe") || q.includes("mua nhà") || q.includes("mượn")) {
    return `### Tư Vấn Vay Vốn Đầu Tư (Trả lời tự động)
Để hỗ trợ nhu cầu vay vốn của bạn, bạn có thể thực hiện theo các bước sau:
1. **Lựa chọn Ngân hàng**: Hiện tại **Vietcombank** (7.2%) và **BIDV** (7.3%) đang có lãi suất vay cơ sở rất cạnh tranh.
2. **Kế hoạch trả nợ đề xuất**:
   - Nên duy trì số tiền trả góp hàng tháng **dưới 35% tổng thu nhập cố định** (chỉ số DTI an toàn).
   - Với mức thu nhập hiện tại của bạn là **${(context?.income || 25000000).toLocaleString()}đ**, bạn nên giới hạn tiền trả nợ tối đa là **${((context?.income || 25000000) * 0.35).toLocaleString()}đ/tháng**.
3. **Thẩm định tín dụng**: Kiểm tra điểm CIC thuộc nhóm 1 để được duyệt nhanh nhất. 

*Mẹo: Hãy sử dụng thanh điều chỉnh **Tính Khoản Vay** trên giao diện để so sánh trực quan thời gian và số tiền gốc/lãi.*`;
  }

  if (q.includes("tiết kiệm") || q.includes("gửi") || q.includes("tích lũy")) {
    return `### Phân tích Tích Lũy Tiết Kiệm (Trả lời tự động)
Dựa trên khảo sát lãi suất tiết kiệm hiện hành của các ngân hàng liên kết:
1. **Ngân hàng lãi suất gửi tốt nhất**: **HDBank** (5.6%/năm) và **VPBank** (5.5%/năm) thích hợp cho kỳ hạn dài 12 tháng.
2. **Giải pháp tích lũy**:
   - Nếu bạn dự kiến tích lũy trong kỳ hạn dài, hãy chọn gửi online để hưởng thêm 0.2% - 0.3% lãi thưởng.
   - Thử đặt mục tiêu tiết kiệm ngay trên thanh tiện ích **Tích Lũy Tiết Kiệm** của chúng tôi để theo dõi tỉ lệ tích lũy của mình hàng kỳ.
3. **Khuyến nghị dòng tiền**: Nên trích tối thiểu **15% - 20% thu nhập** để phân bổ trực tiếp vào quỹ tiết kiệm khẩn cấp trước khi chi tiêu.`;
  }

  if (q.includes("kế toán") || q.includes("sổ thu chi") || q.includes("chi tiêu") || q.includes("thu nhập")) {
    const savingsRate = context?.income ? ((context.income - context.expense) / context.income * 100).toFixed(1) : "30";
    return `### Tư Vấn Kế Toán & Quản Lý Chi Tiêu (Trả lời tự động)
Dựa trên hồ sơ kế toán cá nhân hiện thời của bạn:
- **Thu nhập hàng tháng**: ${(context?.income || 25000000).toLocaleString()}đ
- **Chi tiêu hàng tháng**: ${(context?.expense || 8000000).toLocaleString()}đ
- **Tỉ lệ tích lũy thặng dư**: **${savingsRate}%** (Mức khuyến nghị chuyên nghiệp là trên **25%**).

**Lời khuyên từ Kế toán viên:**
1. Hãy phân mục các chi phí cố định (Tiền nhà, dịch vụ) và chi phí biến đổi (Ăn uống, giải trí).
2. Thiết lập ngân sách tối đa cho từng nhóm chi tiêu trong bảng điều khiển **Kế Toán Cá Nhân** để tránh bị chi tiêu quá tay.
3. Luôn nhập sổ thu chi ngay sau khi thực hiện giao dịch phát sinh.`;
  }

  return `### Xin chào! Tôi là Trợ Lý Tài Chính Số IntraAI 🤖
Tôi ở đây để hỗ trợ bạn đưa ra các quyết định tài chính đúng đắn nhất. Bạn có thể hỏi tôi về các chủ đề:
1. **Lập phương án vay mua nhà/xe** và lập kế hoạch trả nợ từng tháng.
2. **Tư vấn gửi tiết kiệm** tích lũy nhận lãi kép cao nhất.
3. **Đánh giá sức khỏe tài chính** và tìm giải pháp kế toán cho gia đình.

*Vui lòng bấm chọn các nút gợi ý nhanh trong khung hoặc nhập trực tiếp câu hỏi tài chính của bạn.*`;
}

// Vite and static service implementation
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

start();
