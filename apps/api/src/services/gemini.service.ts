import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const prompt = `
  You are an expert AI assistant specialized in extracting structured data from invoices.
  I will provide you with a PDF file.
  Your task is to extract the key information and return it as a single, valid JSON object.

  Do not include any text, explanation, or markdown formatting (like \`\`\`json) before or after the JSON object.

  The JSON object must follow this exact structure:
  {
    "vendor": { "name": "string", "address": "string", "taxId": "string" },
    "invoice": {
      "number": "string",
      "date": "string",
      "currency": "string",
      "subtotal": "number",
      "taxPercent": "number",
      "total": "number",
      "poNumber": "string",
      "poDate": "string",
      "lineItems": [{ "description": "string", "unitPrice": "number", "quantity": "number", "total": "number" }]
    }
  }

  If a field is not present in the invoice, you may omit it or set its value to null. Ensure all numbers are in number format, not strings.
`;

export const extractWithGemini = async (pdfBuffer: Buffer) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const pdfPart = {
      inlineData: {
        data: pdfBuffer.toString('base64'),
        mimeType: 'application/pdf',
      },
    };

    const result = await model.generateContent([prompt, pdfPart]);
    const response = result.response;
    const text = response.text();
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Error extracting data from Gemini:', error);
    throw new Error('Failed to extract data using the Gemini model.');
  }
};